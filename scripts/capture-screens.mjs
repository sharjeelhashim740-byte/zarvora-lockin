import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

const root = process.cwd();
const address = 'http://127.0.0.1:4173';
const output = resolve(root, 'docs/screens');
const themes = ['dark', 'light', 'low'];
const viewports = [
  { name: 'desktop', viewport: { width: 1440, height: 1000 }, isMobile: false, deviceScaleFactor: 1 },
  { name: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
];
const screens = [
  'Setup',
  'Home',
  'Search',
  'Quick Capture',
  'Projects',
  'Project',
  'Tasks',
  'Focus',
  'History',
  'More',
  'Discover',
  'Videos',
  'SavedLessons',
  'Course',
  'Tomorrow',
  'Workday',
  'Sleep',
  'Circle',
  'Care',
  'Medication',
  'Settings',
  'Connections',
  'Profile',
  'Membership',
  'Watch',
  'Routine',
  'Music',
  'AI Assistant',
];
const fixture = {
  tasks: [
    { id: 'sample-study', name: 'Review one topic', meta: 'Today · Exam prep', tag: 'Study' },
    { id: 'sample-work', name: 'Send the short update', meta: 'Today · Work', tag: 'Work' },
    { id: 'sample-home', name: 'Set out what I need', meta: 'Tomorrow', tag: 'Personal' },
  ],
  done: [],
  projects: ['Exam preparation', 'Work project'],
  sessions: [{ date: new Date().toISOString(), minutes: 15 }],
  meds: [{ id: 'sample-reminder', name: 'Personal reminder', time: '08:00', last: '' }],
  preferences: { prefs: { theme: 'dark', simple: false, quiet: false, large: false, dyslexia: false } },
  profile: {
    morrow: {
      profile: {
        setup: true,
        name: 'Taylor',
        role: 'USMLE / professional exams',
        goal: 'Study with a steadier rhythm',
        motivation: 'Make room for rest',
      },
      courseDone: [1, 2, 3],
      courseSelected: 4,
      focusMethod: 'Gentle · 15 / 3',
      weather: 'rain',
      sleep: { bed: '22:00', wake: '07:00', windDown: 30 },
      tomorrow: { start: '09:00', end: '17:00', items: ['Review one topic', 'Take a reset', 'Optional practice'] },
      tierPreview: 'free',
    },
  },
  learning: { savedReels: [0, 7], watchedReels: [0, 1, 2], reelIndex: 0 },
  sound: { soundKind: 'rain', soundVolume: 0.22, musicMood: 'focus instrumental' },
};

const routeSlug = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
async function serverReady() {
  try {
    const response = await fetch(address);
    return response.ok;
  } catch {
    return false;
  }
}

let server;
let ownsServer = false;
let browser;
try {
  if (!(await serverReady())) {
    server = spawn(
      process.execPath,
      [
        resolve(root, 'node_modules/vite/bin/vite.js'),
        'preview',
        '--host',
        '127.0.0.1',
        '--port',
        '4173',
        '--strictPort',
      ],
      { stdio: 'ignore' },
    );
    ownsServer = true;
    for (let attempt = 0; attempt < 60 && !(await serverReady()); attempt += 1) {
      if (server.exitCode !== null) throw new Error('The preview server exited before it became ready.');
      await delay(250);
    }
    if (!(await serverReady())) throw new Error('Timed out waiting for the production preview on port 4173.');
  }

  await mkdir(output, { recursive: true });
  browser = await chromium.launch({ headless: true });
  for (const theme of themes) {
    for (const viewport of viewports) {
      const { name: viewportName, ...contextOptions } = viewport;
      const context = await browser.newContext(contextOptions);
      const page = await context.newPage();
      await page.addInitScript(
        ({ theme: selectedTheme, ...state }) => {
          localStorage.clear();
          localStorage.setItem('morrow:v2:schema', '2');
          for (const [key, value] of Object.entries(state))
            localStorage.setItem('morrow:v2:' + key, JSON.stringify(value));
          const prefs = JSON.parse(localStorage.getItem('morrow:v2:preferences'));
          prefs.prefs.theme = selectedTheme;
          localStorage.setItem('morrow:v2:preferences', JSON.stringify(prefs));
        },
        { ...fixture, theme },
      );
      await page.goto(address);
      await page.locator('#content').waitFor({ state: 'visible' });
      for (const screen of screens) {
        if (screen === 'Project') {
          await page.evaluate(() => {
            window.go('Projects');
            window.openProjectIndex(0);
          });
        } else {
          await page.evaluate((route) => window.go(route), screen);
        }
        await page.waitForTimeout(60);
        const directory = resolve(output, theme, viewportName);
        await mkdir(directory, { recursive: true });
        await page.screenshot({
          path: resolve(directory, `${routeSlug(screen)}.jpg`),
          type: 'jpeg',
          quality: 78,
          fullPage: true,
          animations: 'disabled',
        });
      }

      await page.evaluate(() => window.go('Quick Capture'));
      await page.getByRole('button', { name: 'Type' }).click();
      await page.screenshot({
        path: resolve(output, theme, viewportName, 'quick-capture-sheet.jpg'),
        type: 'jpeg',
        quality: 78,
        fullPage: true,
        animations: 'disabled',
      });
      await context.close();
    }
  }
  await writeFile(
    resolve(output, 'README.md'),
    [
      '# Morrow screen review',
      '',
      'Screens are generated from the production build using generic demo data. They are organized by theme and viewport.',
      'The supplied reference image is kept as `reference-before.jpeg`; it is not used by the application.',
      '',
      'Capture command: `pnpm screenshots` (which builds first).',
    ].join('\n') + '\n',
  );
  console.log(
    `Captured ${themes.length * viewports.length * (screens.length + 1)} production screen states under docs/screens/.`,
  );
} finally {
  if (browser) await browser.close();
  if (ownsServer && server && server.exitCode === null) server.kill('SIGTERM');
}
