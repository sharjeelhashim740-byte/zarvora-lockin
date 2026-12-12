import { expect, test } from '@playwright/test';

// The AI helper against the local server with pretend AI answers (AI_FAKE=1, see playwright.config.js).
const SERVER = 'http://127.0.0.1:4174';
test.describe.configure({ timeout: 60_000 });

async function start(page, base = '') {
  await page.goto(base + '/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole('button', { name: 'Set up later' }).click();
  await expect(page.getByRole('region', { name: 'Your next step' })).toBeVisible();
}

test('without the AI, “Break it down” still works on the device', async ({ page }) => {
  await start(page);
  await page.getByRole('button', { name: /Make it smaller/ }).click();
  await expect(page.getByRole('heading', { name: 'AI helper' })).toBeVisible();
  await page.getByLabel('Break it down').fill('Study for my anatomy exam');
  await page.getByRole('button', { name: 'Break it down', exact: false }).last().click();
  await expect(page.getByText('MADE ON YOUR DEVICE')).toBeVisible();
  await page.getByRole('button', { name: 'Make flashcards' }).click();
  await page.getByLabel('Make flashcards').fill('ATP is energy');
  await page.getByRole('button', { name: 'Make flashcards' }).last().click();
  await expect(page.getByRole('alert')).toContainText('coming very soon');
});

test('a Pro member gets AI steps and saves them as tasks', async ({ page }, testInfo) => {
  await start(page, SERVER);
  await page.evaluate(() => window.go('Account'));
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  await page.getByLabel('Email').fill(`ai-${testInfo.project.name}-${Date.now()}@example.com`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('#toast')).toContainText('Signed in');
  await page.evaluate(() =>
    fetch('/api/trial', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }),
  );
  await page.evaluate(() => window.MorrowAccount.refresh());
  await expect.poll(() => page.evaluate(() => window.MorrowPlan.isPro())).toBe(true);

  await page.evaluate(() => window.go('Helper'));
  await page.getByLabel('Break it down').fill('Write my thesis intro');
  await page.getByRole('button', { name: 'Break it down' }).last().click();
  await expect(page.locator('.m-helper-steps li')).toHaveCount(3);
  await expect(page.locator('.m-helper-steps')).toContainText('Write my thesis intro');
  await expect(page.getByText('MADE ON YOUR DEVICE')).toHaveCount(0);
  await page.getByRole('button', { name: 'Add these steps to my tasks' }).click();
  await expect(page.getByRole('region', { name: 'Your next step' })).toContainText('Open what you need');

  await page.evaluate(() => window.go('Helper'));
  await page.getByRole('button', { name: 'Sort my brain dump' }).click();
  await page.getByLabel('Sort my brain dump').fill('landlord\ntrip\nphotos');
  await page.getByRole('button', { name: 'Sort my brain dump' }).last().click();
  await expect(page.locator('.m-helper-drop')).toContainText('Reorganise old photos');
});
