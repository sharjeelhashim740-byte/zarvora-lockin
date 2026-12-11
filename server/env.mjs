// Loads private settings (payment keys) from .env.local next to package.json.
// The file is gitignored and should be readable only by you: chmod 600 .env.local
// Values already set in the real environment win over the file.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

export function parseEnvFile(text) {
  const values = {};
  for (const rawLine of String(text).split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const match = /^([A-Z][A-Z0-9_]*)\s*=\s*(.*)$/.exec(line);
    if (!match) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    values[match[1]] = value;
  }
  return values;
}

export function loadEnvFile(path = resolve(process.cwd(), '.env.local'), env = process.env) {
  if (!existsSync(path)) return [];
  if ((statSync(path).mode & 0o077) !== 0) {
    console.warn(`Warning: ${path} can be read by other users on this computer. Run: chmod 600 .env.local`);
  }
  const values = parseEnvFile(readFileSync(path, 'utf8'));
  const loaded = [];
  for (const [key, value] of Object.entries(values)) {
    if (env[key] === undefined) {
      env[key] = value;
      loaded.push(key);
    }
  }
  return loaded;
}
