import { spawn } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

const root = process.cwd();
const address = 'http://127.0.0.1:4174';
const report = resolve(root, 'work/lighthouse-mobile.json');
const server = spawn(
  process.execPath,
  [resolve(root, 'node_modules/vite/bin/vite.js'), 'preview', '--host', '127.0.0.1', '--port', '4174', '--strictPort'],
  { stdio: 'ignore' },
);

async function ready() {
  try {
    return (await fetch(address)).ok;
  } catch {
    return false;
  }
}

try {
  await mkdir(resolve(root, 'work'), { recursive: true });
  let listening = false;
  for (let attempt = 0; attempt < 60 && !listening; attempt += 1) {
    if (server.exitCode !== null) throw new Error('Preview server exited before Lighthouse could start.');
    listening = await ready();
    if (!listening) await delay(250);
  }
  if (!listening) throw new Error('Timed out waiting for the production preview.');

  const lighthouseCli = resolve(root, 'node_modules/lighthouse/cli/index.js');
  const chromePath = chromium.executablePath();
  const child = spawn(
    process.execPath,
    [
      lighthouseCli,
      address,
      '--chrome-flags=--headless --no-sandbox',
      '--only-categories=performance,accessibility,best-practices,seo',
      '--output=json',
      `--output-path=${report}`,
      '--quiet',
    ],
    { env: { ...process.env, CHROME_PATH: chromePath }, stdio: 'inherit' },
  );
  const exitCode = await new Promise((resolveExit) => child.once('exit', resolveExit));
  if (exitCode !== 0) throw new Error(`Lighthouse CLI exited with status ${exitCode}.`);

  const result = JSON.parse(await readFile(report, 'utf8'));
  const categories = result.categories;
  const scores = Object.fromEntries(
    ['performance', 'accessibility', 'best-practices', 'seo'].map((key) => [
      key,
      Math.round(categories[key].score * 100),
    ]),
  );
  const lcp = Math.round(result.audits['largest-contentful-paint'].numericValue);
  console.log('Lighthouse mobile:', JSON.stringify({ ...scores, lcpMs: lcp }));

  const misses = Object.entries(scores)
    .filter(([key, score]) => score < (key === 'performance' ? 95 : 100))
    .map(([key, score]) => `${key} ${score}`);
  if (lcp >= 1800) misses.push(`LCP ${lcp} ms`);
  if (misses.length) throw new Error(`Lighthouse targets not met: ${misses.join(', ')}`);
} finally {
  if (server.exitCode === null) server.kill('SIGTERM');
}
