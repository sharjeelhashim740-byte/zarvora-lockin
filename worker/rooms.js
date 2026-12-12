// Body-doubling rooms. The open focus hall shows only a first name and a preset activity (no free
// text between strangers); private rooms, joined by invite code, may show a short task.
export const ACTIVE_MS = 75_000;
export const ACTIVITIES = Object.freeze([
  'Studying',
  'Working',
  'Writing',
  'Reading',
  'Admin and email',
  'Cleaning up',
  'Creating',
  'Coding',
]);
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function cleanName(value) {
  return (
    String(value ?? '')
      .normalize('NFKC')
      .replace(/[^\p{L}\p{M} '.-]/gu, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 20) || 'Friend'
  );
}

export function cleanActivity(value, kind) {
  const text = String(value ?? '')
    .replace(/[\u0000-\u001f<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (kind === 'public') return ACTIVITIES.includes(text) ? text : 'Working';
  return text.slice(0, 60) || 'Working';
}

export function newRoomCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return [...bytes].map((b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');
}

export function normalizeRoomCode(value) {
  const code = String(value ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  return /^(HALL|[A-HJ-NP-Z2-9]{6})$/.test(code) ? code : '';
}

export function createRooms(db, { now }) {
  const iso = (ms = now()) => new Date(ms).toISOString();

  async function find(code) {
    return db.prepare('SELECT id, code, name, kind FROM rooms WHERE code = ?').bind(code).first();
  }

  async function members(room, me) {
    const { results } = await db
      .prepare(
        'SELECT user_id, display_name, activity, status, since FROM room_presence WHERE room_id = ? AND last_seen > ? ORDER BY since',
      )
      .bind(room.id, iso(now() - ACTIVE_MS))
      .all();
    return results.map((m) => ({
      name: m.display_name,
      activity: m.activity,
      status: m.status,
      minutes: Math.max(0, Math.floor((now() - Date.parse(m.since)) / 60_000)),
      me: m.user_id === me,
    }));
  }

  return {
    find,
    async create(user, name) {
      for (let tries = 0; tries < 5; tries++) {
        const code = newRoomCode();
        if (await find(code)) continue;
        await db
          .prepare('INSERT INTO rooms (code, name, kind, created_by, created_at) VALUES (?, ?, ?, ?, ?)')
          .bind(code, cleanActivity(name, 'private').slice(0, 40) || 'Our focus room', 'private', user.id, iso())
          .run();
        return find(code);
      }
      throw new Error('Could not make a room code');
    },
    async heartbeat(room, user, body) {
      const status = body.status === 'break' ? 'break' : 'focus';
      const existing = await db
        .prepare('SELECT status, since FROM room_presence WHERE room_id = ? AND user_id = ? AND last_seen > ?')
        .bind(room.id, user.id, iso(now() - ACTIVE_MS))
        .first();
      const since = existing && existing.status === status ? existing.since : iso();
      await db
        .prepare(
          `INSERT INTO room_presence (room_id, user_id, display_name, activity, status, since, last_seen)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT (room_id, user_id) DO UPDATE SET display_name = excluded.display_name,
             activity = excluded.activity, status = excluded.status, since = excluded.since, last_seen = excluded.last_seen`,
        )
        .bind(room.id, user.id, cleanName(body.name), cleanActivity(body.activity, room.kind), status, since, iso())
        .run();
      return members(room, user.id);
    },
    members,
    async leave(room, user) {
      await db.prepare('DELETE FROM room_presence WHERE room_id = ? AND user_id = ?').bind(room.id, user.id).run();
    },
    // Stale rows are deleted now and then so the table stays small.
    async sweep() {
      await db
        .prepare('DELETE FROM room_presence WHERE last_seen < ?')
        .bind(iso(now() - 10 * 60_000))
        .run();
    },
  };
}
