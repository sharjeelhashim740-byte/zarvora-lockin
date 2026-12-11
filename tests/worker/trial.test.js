import { describe, expect, it } from 'vitest';
import { createHarness } from './harness.js';

describe('free Pro week', () => {
  it('needs an account, gives 7 days of Pro once, and says so in the profile', async () => {
    const h = await createHarness();
    const b = h.browser();
    expect((await b.request('/api/trial', { method: 'POST', json: {} })).status).toBe(401);
    await b.signIn('trial@example.com', { sub: 'g-trial' });
    expect(await b.me()).toMatchObject({ trialAvailable: true, trialDays: 7, plan: { tier: 'free' } });
    const started = await b.request('/api/trial', { method: 'POST', json: {} });
    expect(started.status).toBe(201);
    const me = await b.me();
    expect(me).toMatchObject({ trialAvailable: false, plan: { tier: 'pro', source: 'manual' } });
    expect(Date.parse(me.plan.expiresAt) - h.clock.now).toBe(7 * 86_400_000);
    expect((await b.request('/api/trial', { method: 'POST', json: {} })).status).toBe(409);
    h.clock.now += 8 * 86_400_000;
    expect((await b.me()).plan.tier).toBe('free');
  });

  it('cannot be claimed again by deleting and re-creating the account', async () => {
    const h = await createHarness();
    const b = h.browser();
    await b.signIn('again@example.com', { sub: 'g-again' });
    await b.request('/api/trial', { method: 'POST', json: {} });
    expect((await b.request('/api/account', { method: 'DELETE' })).status).toBe(200);
    const fresh = h.browser();
    await fresh.signIn('again@example.com', { sub: 'g-again' });
    expect((await fresh.me()).trialAvailable).toBe(false);
    expect((await fresh.request('/api/trial', { method: 'POST', json: {} })).status).toBe(409);
    expect((await fresh.me()).plan.tier).toBe('free');
  });

  it('rejects requests from other websites', async () => {
    const h = await createHarness();
    const b = h.browser();
    await b.signIn();
    const res = await b.request('/api/trial', { method: 'POST', json: {}, origin: 'https://evil.example' });
    expect(res.status).toBe(403);
    expect((await b.me()).plan.tier).toBe('free');
  });
});
