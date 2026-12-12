import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page, context }) => {
  await context.grantPermissions(['notifications']);
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole('button', { name: 'Set up later' }).click();
  await expect(page.getByRole('region', { name: 'Your next step' })).toBeVisible();
});

test('watch companion: face, wrist alerts, watch mode and true time after sleep', async ({ page }) => {
  await page.evaluate(() => window.go('Watch'));
  await expect(page.getByRole('heading', { name: 'Watch companion' })).toBeVisible();
  const alerts = page.getByRole('switch', { name: 'Wrist alerts' });
  await expect(alerts).toHaveAttribute('aria-checked', 'false');
  await alerts.click();
  await expect(page.getByRole('switch', { name: 'Wrist alerts' })).toHaveAttribute('aria-checked', 'true');

  await page.evaluate(() => window.setTimer(15));
  await page.getByRole('button', { name: 'Start focus' }).click();
  await expect(page.getByText('FOCUSING')).toBeVisible();
  await page.waitForFunction(() => window.mWallSecs !== null); // first tick anchored the clock
  // The phone sleeps for 4 minutes: the timer jumps to the true time instead of drifting.
  const shown = await page.evaluate(() => {
    window.mWallEnd -= 240000;
    window.tick();
    return document.getElementById('mWatchTime').textContent;
  });
  expect(shown).toMatch(/^1[01]:\d\d$/);
  await page.getByRole('button', { name: 'Add five minutes' }).click();
  await expect(page.locator('#mWatchTime')).toHaveText(/^1[56]:\d\d$/);
  await page.getByRole('button', { name: 'Pause focus' }).click();

  await page.getByRole('button', { name: 'Open watch mode' }).click();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeHidden();
  await page.getByRole('button', { name: 'Exit watch mode' }).click();
  await expect(page.getByRole('region', { name: 'Your next step' })).toBeVisible();
});
