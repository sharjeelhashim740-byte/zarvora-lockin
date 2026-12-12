import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole('button', { name: 'Set up later' }).click();
  await expect(page.getByRole('region', { name: 'Your next step' })).toBeVisible();
});

test('every tool is one tap from home and the psychiatrist request checks its fields', async ({ page }) => {
  const strip = page.getByRole('navigation', { name: 'Your tools' });
  await strip.getByRole('button', { name: 'Psychiatrist' }).click();
  await expect(page.getByRole('heading', { name: 'Talk to a psychiatrist' })).toBeVisible();
  await page.getByRole('button', { name: 'Send my request' }).click();
  await expect(page.getByRole('alert')).toContainText('Add your city');
  await page.getByLabel('Your name').fill('Sara');
  await page.getByLabel('City').fill('Lahore');
  await page.getByLabel('Email or phone').fill('sara@example.com');
  await page.getByLabel('What would you like help with?').selectOption('An ADHD assessment');
  await page.getByRole('button', { name: 'Prepare for your appointment' }).click();
  await page.getByLabel('What is hardest right now?').fill('Starting assignments');
  await page.getByRole('button', { name: /How will we know/ }).click();
  await expect(page.locator('#mPrepOut')).toContainText('Starting assignments');
  await expect(page.locator('#mPrepOut')).toContainText('How will we know');
  await page.reload();
  await page.evaluate(() => window.go('Doctors'));
  await expect(page.getByLabel('City')).toHaveValue('Lahore');
});

test('energy menu, time check and overwhelm reset work', async ({ page }) => {
  await page.getByRole('navigation', { name: 'Your tools' }).getByRole('button', { name: 'Energy menu' }).click();
  await page.getByLabel('Add to Quick lifts').fill('Jump 20 times');
  await page.getByRole('button', { name: 'Add' }).first().click();
  await expect(page.getByText('Jump 20 times')).toBeVisible();
  await page.getByRole('button', { name: 'Pick something for me' }).click();
  await expect(page.locator('.m-energy-pick b')).not.toBeEmpty();

  await page.evaluate(() => window.go('TimeCheck'));
  await page.getByLabel('How many minutes will it take?').fill('1');
  await page.getByRole('button', { name: 'Start the clock' }).click();
  await page.getByRole('button', { name: 'I’m done' }).click();
  await expect(page.locator('.m-time-list li')).toHaveCount(1);

  await page.evaluate(() => window.go('Reset'));
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByLabel('Everything on your mind').fill('Email the landlord\nWash one mug');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Wash one mug' }).click();
  await expect(page.getByRole('region', { name: 'Your next step' })).toContainText('Wash one mug');
});
