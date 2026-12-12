import { describe, expect, it } from 'vitest';
import { REVERB, SOUNDS, renderSoundscape, roomImpulse, soundKinds } from '../../src/features/sounds/synth.js';

const SR = 8000; // small rate keeps the test quick; the app renders at the device rate

function stats(ch) {
  let sum = 0,
    peak = 0;
  for (const v of ch) {
    sum += v * v;
    peak = Math.max(peak, Math.abs(v));
  }
  return { rms: Math.sqrt(sum / ch.length), peak };
}

describe('soundscapes', () => {
  it('renders every scene as clean, seamless, stereo loops', () => {
    for (const kind of soundKinds()) {
      const [L, R] = renderSoundscape(kind, SR, 6);
      expect(L).toHaveLength(6 * SR);
      expect(R).toHaveLength(6 * SR);
      const s = stats(L);
      expect(Number.isFinite(s.rms)).toBe(true);
      expect(s.rms).toBeGreaterThan(0.02); // not silent
      expect(s.peak).toBeLessThanOrEqual(0.951); // never clips
      // The loop point: the jump from the last sample to the first is like any other step.
      const seam = Math.abs(L[L.length - 1] - L[0]);
      expect(seam).toBeLessThan(s.peak * 0.9);
      // Left and right differ (real stereo, not mono copied twice).
      let diff = 0;
      for (let i = 0; i < L.length; i += 7) diff += Math.abs(L[i] - R[i]);
      expect(diff).toBeGreaterThan(0);
    }
  });

  it('is repeatable for a seed and different between scenes', () => {
    const a = renderSoundscape('rain', SR, 2, 5)[0];
    const b = renderSoundscape('rain', SR, 2, 5)[0];
    const c = renderSoundscape('window', SR, 2, 5)[0];
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
    expect(() => renderSoundscape('nope', SR, 1)).toThrow();
  });

  it('labels every scene and gives the room a decaying tail', () => {
    for (const kind of soundKinds()) expect(SOUNDS[kind]).toBeTruthy();
    expect(Object.keys(REVERB).every((k) => k in SOUNDS)).toBe(true);
    const [L] = roomImpulse(SR, 1);
    expect(stats(L.subarray(0, 800)).rms).toBeGreaterThan(stats(L.subarray(L.length - 800)).rms * 5);
  });
});
