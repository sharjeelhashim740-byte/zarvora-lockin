-- Signing in the downloadable apps (Windows, Mac, Android) the way TV apps do: the app shows a code,
-- the person approves it in their normal browser where they are signed in with Google, and the app
-- receives its own session. Codes last 10 minutes and work once.
CREATE TABLE device_links (
  code TEXT PRIMARY KEY,
  secret_hash TEXT NOT NULL UNIQUE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  claimed INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX device_links_created ON device_links(created_at);
