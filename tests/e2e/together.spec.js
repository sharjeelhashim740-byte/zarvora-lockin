import { expect, test } from '@playwright/test';

// Two people in the focus hall on the local server (stand-in Google sign-in, see playwright.config.js).
const SERVER = 'http://127.0.0.1:4174';
test.describe.configure({ timeout: 90_000 });

async function person(browser, name, testInfo) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(SERVER + '/');
  await page.getByRole('button', { name: 'Set up later' }).click();
  await page.evaluate(() => window.go('Account'));
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  await page.getByLabel('Email').fill(`${name}-${testInfo.project.name}-${Date.now()}@example.com`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('#toast')).toContainText('Signed in');
  await page.evaluate(() => window.go('Together'));
  return { context, page };
}

test('two people see each other working in the focus hall', async ({ browser }, testInfo) => {
  const a = await person(browser, 'sara', testInfo);
  await a.page.getByRole('button', { name: 'Join the focus hall' }).click();
  await a.page.getByLabel('Name others see').fill('Sara');
  await a.page.getByLabel('Name others see').press('Tab');
  await expect(a.page.getByRole('heading', { name: 'Lockin focus hall' })).toBeVisible();

  const b = await person(browser, 'ali', testInfo);
  await expect(b.page.locator('.m-live')).toContainText('focusing now');
  await b.page.getByRole('button', { name: 'Join the focus hall' }).click();
  await expect(b.page.locator('.m-people')).toContainText('Sara');
  await b.page.getByRole('button', { name: 'On a break' }).click();
  await expect(b.page.getByRole('button', { name: 'On a break' })).toHaveAttribute('aria-pressed', 'true');
  await b.page.getByRole('button', { name: 'Leave room' }).click();
  await expect(b.page.getByRole('button', { name: 'Join the focus hall' })).toBeVisible();
  await a.context.close();
  await b.context.close();
});
