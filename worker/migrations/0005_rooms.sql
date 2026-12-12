-- Body-doubling rooms: people working "together" see each other's first name, what they're doing and
-- whether they're focusing. Presence rows are refreshed every ~20 s and read as active for 75 s.
CREATE TABLE rooms (
  id INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('public', 'private')),
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE room_presence (
  room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  activity TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('focus', 'break')),
  since TEXT NOT NULL,
  last_seen TEXT NOT NULL,
  PRIMARY KEY (room_id, user_id)
);
CREATE INDEX room_presence_seen ON room_presence (room_id, last_seen);
INSERT INTO rooms (code, name, kind, created_at) VALUES ('HALL', 'Lockin focus hall', 'public', '2026-12-12T00:00:00.000Z');
