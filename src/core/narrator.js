// Lockin's narrator: picks the most natural voice the device offers and reads text one line at a
// time, so captions can follow the voice and long lessons never hit the browser's cut-off on long
// utterances. Speech runs entirely on the device; no audio or text leaves it.

const NOVELTY =
  /bad news|bahh|bells|boing|bubbles|cellos|good news|grandma|grandpa|organ|trinoids|whisper|wobble|zarvox|jester|superstar|albert|fred|junior|ralph|kathy|eddy|flo|reed|rocko|sandy|shelley/i;
const NATURAL = /natural|neural|premium|enhanced|siri|wavenet|online/i;
// Voices known to sound human on common devices (Apple, Google, Microsoft), even without a tag.
const KNOWN_GOOD =
  /\b(ava|zoe|evan|nathan|allison|susan|samantha|serena|daniel|karen|moira|tessa|kate|oliver|aria|jenny|guy|sonia|ryan|libby|neerja|prabhat|google (us|uk) english)\b/i;
const LOW_QUALITY = /compact|espeak|\bmbrola\b/i;

// Natural (server) voices; ids match worker/tts.js TTS_VOICES.
export const NATURAL_VOICES = Object.freeze([
  { id: 'luna', label: 'Luna · calm and warm' },
  { id: 'helena', label: 'Helena · gentle' },
  { id: 'thalia', label: 'Thalia · bright and clear' },
  { id: 'asteria', label: 'Asteria · steady' },
  { id: 'apollo', label: 'Apollo · relaxed' },
  { id: 'arcas', label: 'Arcas · deep and calm' },
  { id: 'orion', label: 'Orion · friendly' },
  { id: 'zeus', label: 'Zeus · grounded' },
]);

export const RATE_MIN = 0.75;
export const RATE_MAX = 1.3;
export const DEFAULT_RATE = 0.95;

export function clampRate(rate) {
  const n = Number(rate);
  if (!Number.isFinite(n)) return DEFAULT_RATE;
  return Math.min(RATE_MAX, Math.max(RATE_MIN, Math.round(n * 100) / 100));
}

/** Higher is better. Prefers the person's language, then natural-sounding voices, then local ones. */
export function scoreVoice(voice, lang = 'en-US') {
  if (!voice || NOVELTY.test(voice.name || '')) return -1;
  const want = String(lang || 'en-US').toLowerCase();
  const base = want.split('-')[0];
  const have = String(voice.lang || '')
    .toLowerCase()
    .replace('_', '-');
  let score = 0;
  if (have === want) score += 40;
  else if (have.split('-')[0] === base) score += 30;
  else if (have.startsWith('en')) score += 10; // English still beats an unrelated language
  if (NATURAL.test(voice.name || '')) score += 20;
  if (/premium/i.test(voice.name || '')) score += 6; // Apple's best tier beats "enhanced"
  if (KNOWN_GOOD.test(voice.name || '')) score += 8;
  if (LOW_QUALITY.test(voice.name || '') || LOW_QUALITY.test(voice.voiceURI || '')) score -= 15;
  if (/google|microsoft/i.test(voice.name || '')) score += 6;
  if (voice.localService) score += 3; // works offline
  if (voice.default) score += 2;
  return score;
}

export function rankVoices(voices, lang) {
  return [...(voices || [])]
    .map((voice) => ({ voice, score: scoreVoice(voice, lang) }))
    .filter((x) => x.score >= 0)
    .sort((a, b) => b.score - a.score || String(a.voice.name).localeCompare(String(b.voice.name)))
    .map((x) => x.voice);
}

export function isNaturalVoice(voice) {
  return NATURAL.test(voice?.name || '');
}

/** The saved voice if it is still installed, otherwise the best one for this language. */
export function pickVoice(voices, { lang, preferredURI } = {}) {
  const list = voices || [];
  if (preferredURI) {
    const chosen = list.find((v) => v.voiceURI === preferredURI);
    if (chosen) return chosen;
  }
  return rankVoices(list, lang)[0] || null;
}

/** Splits text into short spoken lines (sentences), keeping each under ~180 characters. */
export function splitIntoLines(text) {
  const clean = String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return [];
  const sentences = clean.match(/[^.!?;:]+[.!?;:]*\s*/g) || [clean];
  const lines = [];
  for (const raw of sentences) {
    const s = raw.trim();
    if (!s) continue;
    if (s.length <= 180) {
      lines.push(s);
      continue;
    }
    let rest = s;
    while (rest.length > 180) {
      const cut = rest.lastIndexOf(',', 180) > 60 ? rest.lastIndexOf(',', 180) + 1 : rest.lastIndexOf(' ', 180);
      lines.push(rest.slice(0, cut > 0 ? cut : 180).trim());
      rest = rest.slice(cut > 0 ? cut : 180).trim();
    }
    if (rest) lines.push(rest);
  }
  return lines;
}

/**
 * Plays a list of lines one after another. Pause stops speech and remembers the line, because
 * pause/resume is unreliable on Android and some desktop voices.
 */
export function createNarrator({
  synth,
  Utterance,
  getVoice = () => null,
  getRate = () => DEFAULT_RATE,
  // Optional natural voice: (text) => Promise<{ play(rate): Promise, stop() } | null>. When it gives
  // nothing (offline, limit reached, not Pro) the line is read by the device voice instead.
  getAudio = null,
} = {}) {
  let lines = [];
  let index = 0;
  let playing = false;
  let session = 0;
  let handlers = {};

  const available = () => !!(synth && Utterance) || !!getAudio;
  let current = null; // the natural-voice clip now playing
  const pending = new Map(); // line index -> Promise of a clip (prefetched one line ahead)

  function clipFor(i) {
    if (!getAudio || i >= lines.length) return Promise.resolve(null);
    if (!pending.has(i))
      pending.set(
        i,
        Promise.resolve(getAudio(lines[i])).catch(() => null),
      );
    return pending.get(i);
  }
  function hush() {
    current?.stop();
    current = null;
    if (synth && Utterance) synth.cancel();
  }
  function next(i, mine) {
    if (mine === session && playing) setTimeout(() => speakFrom(i + 1, mine), 220); // a breath between lines
  }

  function speakFrom(i, mine) {
    if (mine !== session) return;
    if (i >= lines.length) {
      playing = false;
      index = 0;
      handlers.onEnd?.();
      return;
    }
    index = i;
    handlers.onLine?.(i, lines[i]);
    if (getAudio) {
      clipFor(i).then((clip) => {
        if (mine !== session) return;
        clipFor(i + 1); // fetch the next line while this one plays
        if (!clip) return speakDevice(i, mine);
        current = clip;
        clip.play(clampRate(getRate())).then(
          () => next(i, mine),
          () => mine === session && speakDevice(i, mine),
        );
      });
      return;
    }
    speakDevice(i, mine);
  }

  function speakDevice(i, mine) {
    if (!(synth && Utterance)) {
      playing = false;
      handlers.onError?.({ error: 'no-voice' });
      return;
    }
    const u = new Utterance(lines[i]);
    const voice = getVoice();
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    }
    u.rate = clampRate(getRate());
    u.pitch = 1;
    u.onend = () => next(i, mine);
    u.onerror = (e) => {
      if (mine !== session) return;
      if (e && (e.error === 'interrupted' || e.error === 'canceled')) return;
      playing = false;
      handlers.onError?.(e);
    };
    synth.speak(u);
  }

  return {
    available,
    get playing() {
      return playing;
    },
    get index() {
      return index;
    },
    get length() {
      return lines.length;
    },
    play(newLines, on = {}, from = 0) {
      if (!available()) return false;
      session += 1;
      hush();
      lines = (newLines || []).filter(Boolean);
      pending.clear();
      handlers = on;
      playing = lines.length > 0;
      if (playing) speakFrom(Math.max(0, Math.min(from, lines.length - 1)), session);
      return playing;
    },
    pause() {
      if (!playing) return;
      playing = false;
      session += 1;
      hush();
      handlers.onPause?.(index);
    },
    resume() {
      if (playing || !lines.length || !available()) return false;
      playing = true;
      session += 1;
      hush();
      speakFrom(index, session);
      return true;
    },
    stop() {
      playing = false;
      session += 1;
      index = 0;
      hush();
    },
  };
}
