// Natural voice for Lockin (Pro): Cloudflare Workers AI, Deepgram Aura-2. Each line is generated once
// and kept in the edge cache, so repeated lesson lines cost nothing; daily character limits per person
// and for the whole app cap the bill. Off unless the Worker has the AI binding.
import { sha256 } from './lib.js';

export const TTS_MODEL = '@cf/deepgram/aura-2-en';
export const TTS_VOICES = Object.freeze(['luna', 'helena', 'thalia', 'asteria', 'apollo', 'arcas', 'orion', 'zeus']);
export const TTS_MAX_TEXT = 400;

export function cleanSpeech(text) {
  return String(text ?? '')
    .replace(/[\u0000-\u001f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, TTS_MAX_TEXT);
}

export function createTts({ ai, cache = null, on = true }) {
  if (!ai || !on) return null;
  return {
    async speak(text, voice, { cachedOnly = false } = {}) {
      const speaker = TTS_VOICES.includes(voice) ? voice : 'luna';
      const key = `https://tts.lockin.internal/${speaker}/${await sha256(`${TTS_MODEL}|${speaker}|${text}`)}.mp3`;
      const hit = cache ? await cache.match(key) : null;
      if (hit) return { audio: await hit.arrayBuffer(), cached: true };
      if (cachedOnly) return null;
      const stream = await ai.run(TTS_MODEL, { text, speaker, encoding: 'mp3' });
      const audio = await new Response(stream).arrayBuffer();
      if (!audio.byteLength) throw new Error('Empty audio');
      if (cache)
        await cache.put(
          key,
          new Response(audio.slice(0), {
            headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=2592000' },
          }),
        );
      return { audio, cached: false };
    },
  };
}
