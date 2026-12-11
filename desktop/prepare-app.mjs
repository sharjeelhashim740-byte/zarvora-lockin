// Copies the built web app (../dist) into ./app so the desktop app carries its own offline copy.
import { cp, rm, stat } from 'node:fs/promises';
const from = new URL('../dist/', import.meta.url);
const to = new URL('./app/', import.meta.url);
await stat(new URL('index.html', from)).catch(() => {
  throw new Error('Build the web app first: run `pnpm build` in the project folder.');
});
await rm(to, { recursive: true, force: true });
await cp(from, to, { recursive: true });
console.log('Copied the web app into desktop/app');
