import { describe, expect, it } from 'vitest';
import { cleanActivity, cleanName, normalizeRoomCode } from '../../worker/rooms.js';
import { createHarness } from './harness.js';

const beat = (b, code, body) => b.request(`/api/rooms/${code}/presence`, { method: 'POST', json: body });

describe('body-doubling rooms', () => {
  it('cleans names and limits strangers to preset activities', () => {
    expect(cleanName('  Sara <b>!!</b> 😀 ')).toBe('Sara bb');
    expect(cleanName('')).toBe('Friend');
    expect(cleanActivity('Studying', 'public')).toBe('Studying');
    expect(cleanActivity('visit my site evil.example', 'public')).toBe('Working');
    expect(cleanActivity('Chapter 3 <script>', 'private')).toBe('Chapter 3 script');
    expect(normalizeRoomCode('hall')).toBe('HALL');
    expect(normalizeRoomCode('ab-cd-23')).toBe('ABCD23');
    expect(normalizeRoomCode('../x')).toBe('');
  });

  it('shows who is focusing in the hall and drops people who went quiet', async () => {
    const h = await createHarness();
    expect((await h.browser().request('/api/rooms/HALL')).status).toBe(401);
    const a = h.browser();
    await a.signIn('a@example.com', { sub: 'g-a' });
    const b = h.browser();
    await b.signIn('b@example.com', { sub: 'g-b' });
    await beat(a, 'HALL', { name: 'Sara', activity: 'Studying', status: 'focus' });
    for (let i = 0; i < 15; i++) {
      h.clock.now += 20_000; // the app checks in every 20 seconds
      await beat(a, 'HALL', { name: 'Sara', activity: 'Studying', status: 'focus' });
    }
    const res = await (await beat(b, 'HALL', { name: 'Ali', activity: 'my secret link', status: 'break' })).json();
    expect(res.members).toEqual([
      { name: 'Sara', activity: 'Studying', status: 'focus', minutes: 5, me: false },
      { name: 'Ali', activity: 'Working', status: 'break', minutes: 0, me: true },
    ]);
    h.clock.now += 80_000;
    await beat(b, 'HALL', { name: 'Ali', activity: 'Working', status: 'break' });
    const later = await (await b.request('/api/rooms/HALL')).json();
    expect(later.members.map((m) => m.name)).toEqual(['Ali']);
    await b.request('/api/rooms/HALL/leave', { method: 'POST', json: {} });
    expect((await (await a.request('/api/rooms/HALL')).json()).members).toEqual([]);
  });

  it('lets Pro members make private rooms that friends join by code', async () => {
    const h = await createHarness();
    const free = h.browser();
    await free.signIn('free@example.com', { sub: 'g-free' });
    expect((await free.request('/api/rooms', { method: 'POST', json: { name: 'Study' } })).status).toBe(402);
    const pro = h.browser();
    await pro.signIn('pro@example.com', { sub: 'g-pro' });
    await pro.request('/api/trial', { method: 'POST', json: {} });
    const made = await pro.request('/api/rooms', { method: 'POST', json: { name: 'Thesis crew' } });
    expect(made.status).toBe(201);
    const { room } = await made.json();
    expect(room).toMatchObject({ name: 'Thesis crew', kind: 'private' });
    expect(room.code).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
    await beat(free, room.code, { name: 'Ali', activity: 'Chapter 3 edits', status: 'focus' });
    const view = await (await pro.request(`/api/rooms/${room.code}`)).json();
    expect(view.members[0]).toMatchObject({ name: 'Ali', activity: 'Chapter 3 edits' });
    expect((await pro.request('/api/rooms/ZZZZZZ')).status).toBe(404);
    const evil = await pro.request(`/api/rooms/${room.code}/presence`, {
      method: 'POST',
      json: { name: 'x' },
      origin: 'https://evil.example',
    });
    expect(evil.status).toBe(403);
  });
});
