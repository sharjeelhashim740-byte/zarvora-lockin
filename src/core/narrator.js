// Lockin's narrator: picks the most natural voice the device offers and reads text one line at a
// time, so captions can follow the voice and long lessons never hit the browser's cut-off on long
// utterances. Speech runs entirely on the device; no audio or text leaves it.

const NOVELTY =
  /bad news|bahh|bells|boing|bubbles|cellos|good news|grandma|grandpa|organ|trinoids|whisper|wobble|zarvox|jester|superstar|albert|fred|junior|ralph|kathy|eddy|flo|reed|rocko|sandy|shelley/i;
const NATURAL = /natural|neural|premium|enhanced|siri|wavenet|online/i;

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
export function createNarrator({ synth, Utterance, getVoice = () => null, getRate = () => DEFAULT_RATE } = {}) {
  let lines = [];
  let index = 0;
  let playing = false;
  let session = 0;
  let handlers = {};

  const available = () => !!(synth && Utterance);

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
    const u = new Utterance(lines[i]);
    const voice = getVoice();
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    }
    u.rate = clampRate(getRate());
    u.pitch = 1;
    u.onend = () => {
      if (mine === session && playing) setTimeout(() => speakFrom(i + 1, mine), 220); // a breath between lines
    };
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
      synth.cancel();
      lines = (newLines || []).filter(Boolean);
      handlers = on;
      playing = lines.length > 0;
      if (playing) speakFrom(Math.max(0, Math.min(from, lines.length - 1)), session);
      return playing;
    },
    pause() {
      if (!playing) return;
      playing = false;
      session += 1;
      synth.cancel();
      handlers.onPause?.(index);
    },
    resume() {
      if (playing || !lines.length || !available()) return false;
      playing = true;
      session += 1;
      synth.cancel();
      speakFrom(index, session);
      return true;
    },
    stop() {
      playing = false;
      session += 1;
      index = 0;
      if (available()) synth.cancel();
    },
  };
}
