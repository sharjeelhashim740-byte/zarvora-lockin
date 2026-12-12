import { describe, expect, it } from 'vitest';
import { TTS_MODEL, cleanSpeech, createTts } from '../../worker/tts.js';
import { createHarness } from './harness.js';

function fakeAi() {
  const calls = [];
  return {
    calls,
    async run(model, input) {
      calls.push({ model, input });
      return new Blob([new Uint8Array([1, 2, 3, 4])]).stream();
    },
  };
}
function memoryCache() {
  const store = new Map();
  return {
    store,
    async match(key) {
      const hit = store.get(key);
      return hit ? new Response(hit) : undefined;
    },
    async put(key, response) {
      store.set(key, await response.arrayBuffer());
    },
  };
}

describe('natural voice', () => {
  it('is off without the binding or switch, cleans text and only allows listed voices', async () => {
    expect(createTts({ ai: null })).toBeNull();
    expect(createTts({ ai: fakeAi(), on: false })).toBeNull();
    expect(cleanSpeech(' a\u0007  b ')).toBe('a b');
    expect(cleanSpeech('x'.repeat(900))).toHaveLength(400);
    const ai = fakeAi();
    const cache = memoryCache();
    const tts = createTts({ ai, cache });
    const first = await tts.speak('Hello there.', 'not-a-voice');
    expect(first.cached).toBe(false);
    expect(ai.calls[0]).toEqual({
      model: TTS_MODEL,
      input: { text: 'Hello there.', speaker: 'luna', encoding: 'mp3' },
    });
    const again = await tts.speak('Hello there.', 'luna');
    expect(again.cached).toBe(true); // second time comes from the cache, no new model call
    expect(ai.calls).toHaveLength(1);
    expect(await tts.speak('New line', 'luna', { cachedOnly: true })).toBeNull();
  });

  it('needs sign-in and Pro, returns audio and enforces the daily character limit', async () => {
    const ai = fakeAi();
    const h = await createHarness({ tts: createTts({ ai, cache: memoryCache() }), env: { TTS_DAILY_CHARS: '100' } });
    const anon = h.browser();
    expect((await anon.request('/api/health').then((r) => r.json())).tts).toBe(true);
    expect((await anon.request('/api/tts', { method: 'POST', json: { text: 'Hi' } })).status).toBe(401);
    const b = h.browser();
    await b.signIn('voice@example.com', { sub: 'g-voice' });
    expect((await b.request('/api/tts', { method: 'POST', json: { text: 'Hi' } })).status).toBe(402);
    await b.request('/api/trial', { method: 'POST', json: {} });
    expect((await b.request('/api/tts', { method: 'POST', json: { text: '   ' } })).status).toBe(400);
    const ok = await b.request('/api/tts', { method: 'POST', json: { text: 'x'.repeat(60), voice: 'orion' } });
    expect(ok.status).toBe(200);
    expect(ok.headers.get('Content-Type')).toBe('audio/mpeg');
    expect((await ok.arrayBuffer()).byteLength).toBe(4);
    // A cached line is free even past the limit; a new one is refused.
    expect(
      (await b.request('/api/tts', { method: 'POST', json: { text: 'x'.repeat(60), voice: 'orion' } })).status,
    ).toBe(200);
    expect((await b.request('/api/tts', { method: 'POST', json: { text: 'y'.repeat(60) } })).status).toBe(429);
    expect(ai.calls).toHaveLength(1);
    const used = await h.db.prepare('SELECT user_id, chars FROM tts_usage ORDER BY user_id').all();
    expect(used.results.map((r) => r.chars)).toEqual([60, 60]); // the app total and this person
  });
});
