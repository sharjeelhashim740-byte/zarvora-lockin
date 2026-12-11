// Builds the public website: site/ at the root, the Morrow app (dist/) under /app/.
// Run with `pnpm build:site` (it builds the app first). Output: site-dist/
import { cp, mkdir, readdir, rm, stat } from 'node:fs/promises';

const out = 'site-dist';
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

await cp('site', out, { recursive: true });
await mkdir(`${out}/fonts`, { recursive: true });
for (const font of ['manrope-latin.woff2', 'dm-sans-latin.woff2', 'Manrope-OFL.txt', 'DM-Sans-OFL.txt']) {
  await cp(`public/fonts/${font}`, `${out}/fonts/${font}`);
}
for (const file of ['icon.svg', 'apple-touch-icon.png']) await cp(`public/${file}`, `${out}/${file}`);
await cp('dist', `${out}/app`, { recursive: true });

async function size(path) {
  const info = await stat(path);
  if (!info.isDirectory()) return info.size;
  const entries = await readdir(path);
  let total = 0;
  for (const entry of entries) total += await size(`${path}/${entry}`);
  return total;
}
const kb = (bytes) => `${Math.round(bytes / 1024)} KB`;
console.log(
  `Website built in ${out}/ (site ${kb((await size(out)) - (await size(`${out}/app`)))}, app ${kb(await size(`${out}/app`))}).`,
);
