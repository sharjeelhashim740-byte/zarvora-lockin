// Lockin soundscapes: rendered once on the device into long, seamless stereo loops. Layered and
// randomised (seeded) so there is no audible repeat: rain beds with individual drops, a storm with
// distant rolls, ocean swells, a stream, a fireplace, and smooth noise colours. No audio files.

export const SOUNDS = Object.freeze({
  rain: 'Soft rain',
  window: 'Rain on a window',
  storm: 'Distant storm',
  ocean: 'Ocean waves',
  stream: 'Forest stream',
  fire: 'Fireplace',
  brown: 'Brown noise',
  pink: 'Pink noise',
  tone: 'Warm drone',
  off: 'Silent',
});

// Room warmth per scene (0 = dry).
export const REVERB = Object.freeze({
  rain: 0.22,
  window: 0.3,
  storm: 0.25,
  stream: 0.18,
  fire: 0.2,
  ocean: 0.12,
  tone: 0.35,
});

export function seededRandom(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- building blocks -------------------------------------------------------------------------
function white(n, rnd) {
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = rnd() * 2 - 1;
  return out;
}
function pink(n, rnd) {
  // Paul Kellet's refined pink filter.
  const out = new Float32Array(n);
  let b0 = 0,
    b1 = 0,
    b2 = 0,
    b3 = 0,
    b4 = 0,
    b5 = 0,
    b6 = 0;
  for (let i = 0; i < n; i++) {
    const w = rnd() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856;
    b4 = 0.55 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.016898;
    out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
    b6 = w * 0.115926;
  }
  return out;
}
function brown(n, rnd) {
  const out = new Float32Array(n);
  let last = 0;
  for (let i = 0; i < n; i++) {
    last = (last + 0.02 * (rnd() * 2 - 1)) / 1.02;
    out[i] = last * 3.5;
  }
  return out;
}
// RBJ biquad, in place.
function biquad(x, sr, type, freq, q = 0.707) {
  const w = (2 * Math.PI * Math.min(freq, sr * 0.45)) / sr;
  const cos = Math.cos(w);
  const alpha = Math.sin(w) / (2 * q);
  let b0, b1, b2;
  if (type === 'lowpass') [b0, b1, b2] = [(1 - cos) / 2, 1 - cos, (1 - cos) / 2];
  else if (type === 'highpass') [b0, b1, b2] = [(1 + cos) / 2, -(1 + cos), (1 + cos) / 2];
  else [b0, b1, b2] = [alpha, 0, -alpha]; // bandpass
  const a0 = 1 + alpha;
  const a1 = -2 * cos;
  const a2 = 1 - alpha;
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const y = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1;
    x1 = x[i];
    y2 = y1;
    y1 = y;
    x[i] = y;
  }
  return x;
}
// A slowly wandering 0..1 curve (smoothed random walk) for natural movement.
function drift(n, sr, rnd, speed = 0.15) {
  const out = new Float32Array(n);
  let v = 0.5,
    target = rnd();
  const step = speed / sr;
  for (let i = 0; i < n; i++) {
    if (Math.abs(v - target) < 0.01) target = rnd();
    v += (target - v) * step * 4;
    out[i] = v;
  }
  return out;
}
// Individual drops / taps / crackles: short decaying tones and noise ticks, randomly panned.
function events(L, R, sr, rnd, { rate, freq: [fLo, fHi], decay: [dLo, dHi], amp: [aLo, aHi], noise = 0.5 }) {
  const n = L.length;
  let t = 0;
  while (true) {
    t += (-Math.log(1 - rnd()) / rate) * sr; // Poisson arrivals
    const start = Math.floor(t);
    if (start >= n) break;
    const f = fLo * Math.pow(fHi / fLo, rnd());
    const tau = (dLo + (dHi - dLo) * rnd()) * sr;
    const a = aLo + (aHi - aLo) * rnd() * rnd();
    const pan = rnd();
    const gl = Math.cos((pan * Math.PI) / 2);
    const gr = Math.sin((pan * Math.PI) / 2);
    const len = Math.min(Math.floor(tau * 6), n - start);
    const phase = rnd() * Math.PI * 2;
    for (let k = 0; k < len; k++) {
      const env = Math.exp(-k / tau) * (k < 24 ? k / 24 : 1);
      const s = (Math.sin(phase + (2 * Math.PI * f * k) / sr) * (1 - noise) + (rnd() * 2 - 1) * noise) * env * a;
      L[start + k] += s * gl;
      R[start + k] += s * gr;
    }
  }
}
// Fold the extra tail back over the start so the loop has no seam.
function seamless(ch, n, fade) {
  const out = new Float32Array(n);
  out.set(ch.subarray(0, n));
  for (let i = 0; i < fade; i++) {
    const t = i / fade;
    out[i] = ch[i] * Math.sqrt(t) + ch[n + i] * Math.sqrt(1 - t);
  }
  return out;
}
function normalize(L, R, target) {
  let sum = 0,
    peak = 0;
  for (let i = 0; i < L.length; i++) {
    sum += L[i] * L[i] + R[i] * R[i];
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  }
  const rms = Math.sqrt(sum / (2 * L.length)) || 1;
  const gain = Math.min(target / rms, 0.95 / (peak || 1));
  for (let i = 0; i < L.length; i++) {
    L[i] *= gain;
    R[i] *= gain;
  }
}

// ---- scenes ------------------------------------------------------------------------------------
function rainBed(n, sr, rnd, { bright = 6500, body = 0.6 } = {}) {
  const L = biquad(biquad(pink(n, rnd), sr, 'lowpass', bright), sr, 'highpass', 250);
  const R = biquad(biquad(pink(n, rnd), sr, 'lowpass', bright), sr, 'highpass', 250);
  const hissL = biquad(white(n, rnd), sr, 'bandpass', 3200, 0.6);
  const hissR = biquad(white(n, rnd), sr, 'bandpass', 3400, 0.6);
  const swell = drift(n, sr, rnd, 0.05);
  for (let i = 0; i < n; i++) {
    const g = body * (0.75 + 0.35 * swell[i]);
    L[i] = L[i] * g + hissL[i] * 0.12;
    R[i] = R[i] * g + hissR[i] * 0.12;
  }
  return [L, R];
}

const SCENES = {
  rain(n, sr, rnd) {
    const [L, R] = rainBed(n, sr, rnd);
    events(L, R, sr, rnd, { rate: 140, freq: [1800, 6500], decay: [0.002, 0.008], amp: [0.05, 0.35], noise: 0.55 });
    return [L, R, 0.11];
  },
  window(n, sr, rnd) {
    const [L, R] = rainBed(n, sr, rnd, { bright: 4200, body: 0.35 });
    // Drops hitting glass: lower, rounder taps, plus a few heavier ones from the frame.
    events(L, R, sr, rnd, { rate: 26, freq: [700, 2600], decay: [0.006, 0.02], amp: [0.15, 0.8], noise: 0.25 });
    events(L, R, sr, rnd, { rate: 3, freq: [300, 700], decay: [0.015, 0.04], amp: [0.3, 0.9], noise: 0.2 });
    return [L, R, 0.1];
  },
  storm(n, sr, rnd) {
    const [L, R] = rainBed(n, sr, rnd, { bright: 5200, body: 0.8 });
    events(L, R, sr, rnd, { rate: 180, freq: [1500, 6000], decay: [0.002, 0.007], amp: [0.05, 0.3], noise: 0.6 });
    // Distant rolls of thunder: low rumbles that swell and fade every 8-20 seconds.
    const rumble = biquad(biquad(brown(n, rnd), sr, 'lowpass', 140), sr, 'highpass', 25);
    let t = sr * (2 + rnd() * 4);
    const env = new Float32Array(n);
    while (t < n) {
      const len = Math.floor(sr * (3 + rnd() * 4));
      const peak = 0.6 + rnd() * 0.8;
      for (let k = 0; k < len && t + k < n; k++) {
        const x = k / len;
        env[Math.floor(t) + k] += peak * Math.pow(Math.sin(Math.PI * Math.pow(x, 0.6)), 2);
      }
      t += sr * (8 + rnd() * 12);
    }
    for (let i = 0; i < n; i++) {
      const r = rumble[i] * (0.25 + env[i] * 2.2);
      L[i] += r;
      R[i] += r * 0.9;
    }
    return [L, R, 0.13];
  },
  ocean(n, sr, rnd) {
    const L = pink(n, rnd);
    const R = pink(n, rnd);
    const fL = new Float32Array(n);
    const fR = new Float32Array(n);
    // Waves: each swell rises over ~4 s and washes out over ~5 s; filter opens as it breaks.
    let t = 0;
    const env = new Float32Array(n);
    while (t < n) {
      const len = Math.floor(sr * (7 + rnd() * 5));
      const peak = 0.6 + rnd() * 0.4;
      for (let k = 0; k < len && t + k < n; k++) {
        const x = k / len;
        env[t + k] = Math.max(env[t + k], peak * (x < 0.4 ? Math.pow(x / 0.4, 2) : Math.pow(1 - (x - 0.4) / 0.6, 1.6)));
      }
      t += Math.floor(len * (0.75 + rnd() * 0.2));
    }
    // A time-varying one-pole lowpass following the swell.
    let yl = 0,
      yr = 0;
    for (let i = 0; i < n; i++) {
      const e = env[i];
      const cut = 300 + 3200 * e;
      const a = Math.exp((-2 * Math.PI * cut) / sr);
      yl = (1 - a) * L[i] + a * yl;
      yr = (1 - a) * R[Math.max(0, i - 300)] + a * yr; // slight delay: wide stereo
      fL[i] = yl * (0.2 + e);
      fR[i] = yr * (0.2 + e);
    }
    return [fL, fR, 0.12];
  },
  stream(n, sr, rnd) {
    const L = biquad(biquad(white(n, rnd), sr, 'bandpass', 1400, 0.5), sr, 'lowpass', 5000);
    const R = biquad(biquad(white(n, rnd), sr, 'bandpass', 1600, 0.5), sr, 'lowpass', 5000);
    const flow = drift(n, sr, rnd, 1.2);
    for (let i = 0; i < n; i++) {
      L[i] *= 0.5 + flow[i] * 0.6;
      R[i] *= 0.5 + (1 - flow[i]) * 0.6;
    }
    // Bubbles and trickles: quick rising blips.
    events(L, R, sr, rnd, { rate: 45, freq: [350, 1400], decay: [0.004, 0.015], amp: [0.1, 0.5], noise: 0.1 });
    return [L, R, 0.1];
  },
  fire(n, sr, rnd) {
    const L = biquad(brown(n, rnd), sr, 'lowpass', 400);
    const R = biquad(brown(n, rnd), sr, 'lowpass', 420);
    const breath = drift(n, sr, rnd, 0.3);
    for (let i = 0; i < n; i++) {
      L[i] *= 0.5 + breath[i] * 0.4;
      R[i] *= 0.5 + breath[i] * 0.4;
    }
    // Crackles (small, frequent) and pops (rare, sharp).
    events(L, R, sr, rnd, { rate: 22, freq: [2000, 7000], decay: [0.0006, 0.002], amp: [0.2, 0.9], noise: 0.9 });
    events(L, R, sr, rnd, { rate: 1.2, freq: [800, 2500], decay: [0.002, 0.006], amp: [0.6, 1.2], noise: 0.8 });
    return [L, R, 0.1];
  },
  brown(n, sr, rnd) {
    return [biquad(brown(n, rnd), sr, 'lowpass', 900), biquad(brown(n, rnd), sr, 'lowpass', 900), 0.14];
  },
  pink(n, sr, rnd) {
    return [biquad(pink(n, rnd), sr, 'lowpass', 9000), biquad(pink(n, rnd), sr, 'lowpass', 9000), 0.09];
  },
  tone(n, sr, rnd) {
    // A warm, slowly breathing chord (A2 E3 A3 C#4) with gentle chorus: calm, not a "beep".
    const L = new Float32Array(n);
    const R = new Float32Array(n);
    const notes = [110, 164.81, 220, 277.18];
    const breath = drift(n, sr, rnd, 0.08);
    notes.forEach((f, j) => {
      const det = 0.6 + j * 0.25;
      const p = [rnd() * 6.28, rnd() * 6.28];
      const gain = [0.5, 0.32, 0.26, 0.14][j];
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        const wob = 0.5 + 0.5 * Math.sin(2 * Math.PI * (0.05 + j * 0.013) * t + p[0]);
        L[i] +=
          gain * (Math.sin(2 * Math.PI * (f - det * 0.5) * t + p[0]) * (0.6 + 0.4 * wob)) * (0.7 + 0.3 * breath[i]);
        R[i] += gain * (Math.sin(2 * Math.PI * (f + det * 0.5) * t + p[1]) * (1 - 0.4 * wob)) * (0.7 + 0.3 * breath[i]);
      }
    });
    return [biquad(L, sr, 'lowpass', 1800), biquad(R, sr, 'lowpass', 1800), 0.12];
  },
};

export function soundKinds() {
  return Object.keys(SOUNDS).filter((k) => k !== 'off');
}

// Returns [left, right] Float32Arrays of exactly seconds * sampleRate samples that loop without a seam.
export function renderSoundscape(kind, sampleRate, seconds = 24, seed = 7) {
  const scene = SCENES[kind];
  if (!scene) throw new Error(`Unknown sound "${kind}"`);
  const n = Math.floor(sampleRate * seconds);
  const fade = Math.floor(sampleRate * 1.5);
  const rnd = seededRandom(seed);
  const [L, R, loudness] = scene(n + fade, sampleRate, rnd);
  const outL = seamless(L, n, fade);
  const outR = seamless(R, n, fade);
  normalize(outL, outR, loudness);
  return [outL, outR];
}

// A soft synthetic room (decaying stereo noise) for the reverb.
export function roomImpulse(sampleRate, seconds = 2.2, seed = 3) {
  const n = Math.floor(sampleRate * seconds);
  const rnd = seededRandom(seed);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const env = Math.pow(1 - i / n, 3.2);
    L[i] = (rnd() * 2 - 1) * env;
    R[i] = (rnd() * 2 - 1) * env;
  }
  biquad(L, sampleRate, 'lowpass', 5000);
  biquad(R, sampleRate, 'lowpass', 5000);
  return [L, R];
}
