import { describe, expect, it } from 'vitest';
import { AI_MODEL, AI_TASKS, cleanAiInput, createAiService } from '../../worker/ai.js';
import { createHarness } from './harness.js';

// A stand-in for the Anthropic client: records each request and returns a scripted answer.
function fakeClient(
  answer = { steps: [{ step: 'Open the doc', minutes: 2 }], firstNudge: 'Just open it.', care: false },
) {
  const calls = [];
  return {
    calls,
    messages: {
      async parse(request) {
        calls.push(request);
        if (typeof answer === 'function') return answer(request);
        return { stop_reason: 'end_turn', parsed_output: answer, content: [] };
      },
    },
  };
}

async function proUser(h) {
  const b = h.browser();
  await b.signIn('ai@example.com', { sub: 'g-ai' });
  await b.request('/api/trial', { method: 'POST', json: {} });
  return b;
}

describe('AI helper service', () => {
  it('is off without a key and sends only the cleaned task text to Claude Haiku 5.5', async () => {
    expect(createAiService({ env: {} })).toBeNull();
    const client = fakeClient();
    const ai = createAiService({ env: {}, client });
    const out = await ai.run('breakdown', '  Write\u0007 my essay  ');
    expect(out.steps[0].step).toBe('Open the doc');
    const req = client.calls[0];
    expect(req.model).toBe(AI_MODEL);
    expect(req.output_config.effort).toBe('low');
    expect(req.messages[0].content).toContain('Write  my essay');
    expect(req.system).toMatch(/Never give medical/);
    await expect(ai.run('nope', 'x y')).rejects.toMatchObject({ status: 404 });
    await expect(ai.run('sort', ' ')).rejects.toMatchObject({ status: 400 });
  });

  it('turns refusals and incomplete answers into friendly errors', async () => {
    const refused = createAiService({ client: fakeClient(() => ({ stop_reason: 'refusal', parsed_output: null })) });
    await expect(refused.run('next', 'my list')).rejects.toMatchObject({ status: 422 });
    const cut = createAiService({ client: fakeClient(() => ({ stop_reason: 'max_tokens', parsed_output: null })) });
    await expect(cut.run('plan', 'my day')).rejects.toMatchObject({ status: 502 });
  });

  it('has a strict schema for every tool and caps input length', () => {
    for (const task of Object.values(AI_TASKS)) {
      expect(task.schema.additionalProperties).toBe(false);
      expect(task.schema.required).toContain('care');
    }
    expect(cleanAiInput('x'.repeat(5000))).toHaveLength(2000);
  });
});

describe('AI helper route', () => {
  it('says when it is not set up', async () => {
    const h = await createHarness();
    const b = await proUser(h);
    expect((await b.request('/api/ai/breakdown', { method: 'POST', json: { text: 'essay' } })).status).toBe(503);
    expect((await (await b.request('/api/health')).json()).ai).toBe(false);
  });

  it('needs sign-in and Pro, then works within a daily limit', async () => {
    const client = fakeClient();
    const h = await createHarness({ ai: createAiService({ client }), env: { AI_DAILY_LIMIT: '2' } });
    const anon = h.browser();
    expect((await anon.request('/api/ai/breakdown', { method: 'POST', json: { text: 'essay' } })).status).toBe(401);
    const free = h.browser();
    await free.signIn('free@example.com', { sub: 'g-free' });
    expect((await free.request('/api/ai/breakdown', { method: 'POST', json: { text: 'essay' } })).status).toBe(402);

    const b = await proUser(h);
    const first = await b.request('/api/ai/breakdown', { method: 'POST', json: { text: 'essay' } });
    expect(first.status).toBe(200);
    expect(await first.json()).toMatchObject({ task: 'breakdown', remaining: 1 });
    expect((await b.request('/api/ai/breakdown', { method: 'POST', json: { text: 'essay' } })).status).toBe(200);
    const third = await b.request('/api/ai/breakdown', { method: 'POST', json: { text: 'essay' } });
    expect(third.status).toBe(429);
    expect(client.calls).toHaveLength(2);
    h.clock.now += 86_400_000;
    expect((await b.request('/api/ai/breakdown', { method: 'POST', json: { text: 'essay' } })).status).toBe(200);
  });

  it('rejects other websites and does not count failed answers', async () => {
    const client = fakeClient(() => ({ stop_reason: 'refusal', parsed_output: null }));
    const h = await createHarness({ ai: createAiService({ client }), env: { AI_DAILY_LIMIT: '1' } });
    const b = await proUser(h);
    const evil = await b.request('/api/ai/sort', {
      method: 'POST',
      json: { text: 'x y' },
      origin: 'https://evil.example',
    });
    expect(evil.status).toBe(403);
    expect((await b.request('/api/ai/sort', { method: 'POST', json: { text: 'x y' } })).status).toBe(422);
    expect((await b.request('/api/ai/sort', { method: 'POST', json: { text: 'x y' } })).status).toBe(422);
  });
});
