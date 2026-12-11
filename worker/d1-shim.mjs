// A tiny stand-in for Cloudflare D1 on top of Node's built-in SQLite, for tests and local runs.
// Implements the parts Lockin uses: prepare().bind().first()/all()/run(), batch() and exec().
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

class Statement {
  constructor(db, sql, args = []) {
    this.db = db;
    this.sql = sql;
    this.args = args;
  }
  bind(...args) {
    return new Statement(this.db, this.sql, args);
  }
  async first(column) {
    const row = this.db.prepare(this.sql).get(...this.args);
    if (!row) return null;
    return column ? row[column] : { ...row };
  }
  async all() {
    return {
      results: this.db
        .prepare(this.sql)
        .all(...this.args)
        .map((row) => ({ ...row })),
      success: true,
    };
  }
  async run() {
    return this.runSync();
  }
  runSync() {
    const info = this.db.prepare(this.sql).run(...this.args);
    return { success: true, meta: { changes: Number(info.changes), last_row_id: Number(info.lastInsertRowid) } };
  }
}

export function createD1(path = ':memory:', migrationsDir = new URL('./migrations/', import.meta.url).pathname) {
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON;'); // D1 enforces foreign keys too
  db.exec('CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY)');
  for (const name of readdirSync(migrationsDir)
    .filter((file) => file.endsWith('.sql'))
    .sort()) {
    if (db.prepare('SELECT 1 FROM _migrations WHERE name = ?').get(name)) continue;
    db.exec(readFileSync(join(migrationsDir, name), 'utf8'));
    db.prepare('INSERT INTO _migrations (name) VALUES (?)').run(name);
  }
  return {
    raw: db,
    prepare: (sql) => new Statement(db, sql),
    async batch(statements) {
      db.exec('BEGIN');
      try {
        const results = statements.map((statement) => statement.runSync());
        db.exec('COMMIT');
        return results;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    async exec(sql) {
      db.exec(sql);
    },
  };
}
