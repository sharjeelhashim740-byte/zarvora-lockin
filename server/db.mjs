// Zarvora Lockin account database (Node's built-in SQLite, no extra packages).
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const MIGRATIONS = [
  `CREATE TABLE users (
     id INTEGER PRIMARY KEY,
     email TEXT NOT NULL UNIQUE,
     pass_hash TEXT NOT NULL,
     referral_code TEXT NOT NULL UNIQUE,
     referred_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
     referral_discount_used INTEGER NOT NULL DEFAULT 0,
     created_at TEXT NOT NULL
   );
   CREATE TABLE sessions (
     token_hash TEXT PRIMARY KEY,
     user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     created_at TEXT NOT NULL,
     expires_at TEXT NOT NULL
   );
   CREATE INDEX sessions_user ON sessions(user_id);
   -- One row per paid period or store subscription, from any payment route.
   CREATE TABLE entitlements (
     id INTEGER PRIMARY KEY,
     user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     source TEXT NOT NULL CHECK (source IN ('google_play', 'apple', 'paddle', 'local_gateway', 'manual')),
     external_id TEXT NOT NULL,
     starts_at TEXT NOT NULL,
     expires_at TEXT NOT NULL,
     created_at TEXT NOT NULL,
     UNIQUE (source, external_id)
   );
   CREATE INDEX entitlements_user ON entitlements(user_id, expires_at);`,
  // Website checkout orders (prepaid periods). The price is fixed on the server when the order is made.
  `CREATE TABLE orders (
     id TEXT PRIMARY KEY,
     user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     plan_id TEXT NOT NULL,
     days INTEGER NOT NULL,
     currency TEXT NOT NULL,
     list_amount INTEGER NOT NULL,
     discount INTEGER NOT NULL,
     amount INTEGER NOT NULL,
     provider TEXT NOT NULL,
     return_path TEXT NOT NULL,
     status TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'failed')),
     provider_ref TEXT NOT NULL DEFAULT '',
     created_at TEXT NOT NULL,
     paid_at TEXT NOT NULL DEFAULT ''
   );
   CREATE INDEX orders_user ON orders(user_id, created_at);`,
];

export function openDatabase(path = ':memory:') {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 3000;');
  const version = db.prepare('PRAGMA user_version').get().user_version;
  for (let index = version; index < MIGRATIONS.length; index += 1) {
    db.exec('BEGIN');
    try {
      db.exec(MIGRATIONS[index]);
      db.exec(`PRAGMA user_version = ${index + 1}`);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
  return db;
}
