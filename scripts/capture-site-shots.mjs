// Captures the phone screenshots used on the website (site/img/).
// Usage: serve dist/ (e.g. `pnpm preview`), then
//   node scripts/capture-site-shots.mjs [app-url]   (default http://127.0.0.1:4173/)
// Uses the installed Google Chrome; sample data lives only in a throwaway browser profile.
import { chromium } from '@playwright/test';

const appUrl = process.argv[2] || 'http://127.0.0.1:4173/';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  reducedMotion: 'reduce',
  timezoneId: 'Asia/Karachi',
});
const page = await context.newPage();
await page.goto(appUrl);
await page.waitForFunction(() => typeof window.render === 'function' && !!window.MorrowPlan);

await page.evaluate(() => {
  /* global tasks, done, rid, persist, mProfile, mWrite */
  tasks.length = 0;
  done.clear();
  [
    ['Read chapter 4: renal physiology', 'Today · Biology', 'Study'],
    ['Send project update to Sara', 'Today · 2:00 PM', 'Work'],
    ['Book the dentist', 'Whenever', 'Life'],
  ].forEach(([name, meta, tag]) => tasks.push({ id: rid(), name, meta, tag }));
  persist();
  window.mProfile = Object.assign(mProfile, {
    name: 'Sam',
    role: 'University / college',
    goal: 'Study with a steadier rhythm',
    setup: true,
  });
  mWrite();
});

async function shot(name, screen, pro) {
  await page.evaluate(
    ([target, on]) => {
      window.MorrowPlan.setPreview(on);
      window.go(target);
      document.querySelector('.content').scrollTop = 0;
    },
    [screen, pro],
  );
  await page.waitForTimeout(700);
  await page.screenshot({ path: `site/img/${name}.jpg`, type: 'jpeg', quality: 82 });
  console.log('saved site/img/' + name + '.jpg');
}

await shot('home', 'Home', true);
await shot('focus', 'Focus', true);
await shot('course', 'Course', true);
await shot('pro', 'Membership', false);
await browser.close();
