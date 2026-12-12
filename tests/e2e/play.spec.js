// Focus games and video lessons, driven like a person would.
import { expect, test } from '@playwright/test';

async function finishSetup(page, theme = 'dark', { pro = true } = {}) {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByRole('heading', { name: 'A workspace shaped around you' })).toBeVisible();
  await page.getByLabel('What should we call you?').fill('Alex');
  await page.getByLabel('What does most of your week look like?').selectOption('Work');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('What would you like help with first?').selectOption('Plan a predictable workday');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('What matters to you about that goal?').fill('Make room for good work and rest');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Choose your screen atmosphere').selectOption(theme);
  await page.getByLabel('Sound when a focus session starts').selectOption('brown');
  await page.getByRole('button', { name: 'Start with one small step' }).click();
  await expect(page.getByRole('region', { name: 'Your next step' })).toBeVisible();
  // Feature tests run with the local Pro preview (allowed on 127.0.0.1 only).
  if (pro) await page.evaluate(() => window.MorrowPlan.setPreview(true));
}

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}

test('free users play Number Path to the end and see Pro games behind the sheet', async ({ page }) => {
  const errors = watchErrors(page);
  await finishSetup(page, 'dark', { pro: false });
  await page.evaluate(() => window.go('Games'));
  await expect(page.getByRole('heading', { name: 'Focus games' })).toBeVisible();
  await expect(page.getByText('What the research says')).toBeVisible();

  await page.locator('.m-game-card', { hasText: 'Number Path' }).getByRole('button', { name: 'Play' }).click();
  await page.getByRole('button', { name: 'Start' }).click();
  await page.getByRole('button', { name: '5', exact: true }).click(); // wrong first tap is ignored
  await expect(page.locator('#mGameStatus')).toHaveText('Find 1');
  for (let n = 1; n <= 16; n += 1) await page.getByRole('button', { name: String(n), exact: true }).click();
  await expect(page.locator('.m-game-score')).toContainText(' s');
  await expect(page.locator('.m-game-new')).toHaveText('New personal best');
  await page.getByRole('button', { name: '‹ All games' }).click();
  await expect(page.locator('.m-game-card', { hasText: 'Number Path' })).toContainText('Best: ');
  await expect(page.locator('.m-game-card', { hasText: 'Number Path' })).not.toContainText('Best: —');

  await page.locator('.m-game-card', { hasText: 'Spot the Odd One' }).getByRole('button', { name: 'Pro' }).click();
  await expect(page.locator('#proModal')).toHaveClass(/show/);
  await expect(page.locator('#proModal')).toContainText('All focus games is part of Lockin Pro.');
  expect(errors).toEqual([]);
});

test('Pro users can start every game, and finish a round of Spot the Odd One', async ({ page }) => {
  const errors = watchErrors(page);
  await finishSetup(page);
  await page.evaluate(() => window.go('Games'));
  for (const title of ['Spot the Odd One', 'Wait for Green', 'Echo Pattern', 'Steady Breath']) {
    await page.locator('.m-game-card', { hasText: title }).getByRole('button', { name: 'Play' }).click();
    await page.getByRole('button', { name: 'Start' }).click();
    await expect(page.locator('#mGameBoard')).not.toContainText('Start');
    if (title === 'Spot the Odd One') {
      const odd = await page.evaluate(() => {
        const cells = [...document.querySelectorAll('.m-cell')].map((c) => c.textContent);
        return cells.findIndex((c) => cells.filter((x) => x === c).length === 1);
      });
      await page.locator('.m-cell').nth(odd).click();
      await expect(page.locator('#mGameStatus')).toHaveText(/· [1-9]\d* pts/);
    }
    if (title === 'Wait for Green') {
      await expect(page.locator('.m-wait-dot.is-go, .m-wait-dot.is-stop')).toBeVisible({ timeout: 4000 });
    }
    if (title === 'Echo Pattern')
      await expect(page.locator('#mGameStatus')).toContainText('your turn', { timeout: 6000 });
    if (title === 'Steady Breath') await expect(page.locator('#mBreathWord')).toBeVisible();
    await page.getByRole('button', { name: '‹ All games' }).click();
  }
  // Leaving the screen stops running games.
  await page.locator('.m-game-card', { hasText: 'Steady Breath' }).getByRole('button', { name: 'Play' }).click();
  await page.getByRole('button', { name: 'Start' }).click();
  await page.evaluate(() => window.go('Home'));
  await page.waitForTimeout(400);
  await expect(page.locator('#mGameStatus')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('video lessons play with captions, move through scenes, and lock for free users', async ({ page }) => {
  const errors = watchErrors(page);
  await page.addInitScript(() => {
    // No device voice here: captions advance on their own timer, sped up for the test.
    delete Window.prototype.speechSynthesis;
    delete window.speechSynthesis;
  });
  await finishSetup(page, 'dark', { pro: false });
  await page.evaluate(() => {
    window.MorrowVideos.lineSeconds = () => 0.2;
    window.go('Lessons');
  });
  await expect(page.getByRole('heading', { name: 'Video lessons' })).toBeVisible();
  await expect(page.locator('.m-video-card')).toHaveCount(5);
  await page.getByRole('button', { name: /1\. Why starting feels so hard/ }).click();
  await expect(page.locator('#mVideoHeading')).toHaveText('The wall before the first step');
  await page.getByRole('button', { name: '▶ Play lesson' }).click();
  await expect(page.locator('#mVideoHeading')).toHaveText('Make the first step tiny', { timeout: 5000 });
  await expect(page.locator('#mVideoCaption')).not.toBeEmpty();
  await expect(page.getByRole('button', { name: '↻ Watch again' })).toBeVisible({ timeout: 8000 });
  await page.getByText('Read the full lesson').click();
  await expect(page.locator('.m-video-transcript')).toContainText('two minutes');
  await page.getByRole('button', { name: '‹ All lessons' }).click();
  await expect(page.locator('.m-video-card').first()).toContainText('watched');
  await page.getByRole('button', { name: /2\. Time blindness/ }).click();
  await expect(page.locator('#proModal')).toHaveClass(/show/);
  await expect(page.locator('#proModal')).toContainText('All video lessons is part of Lockin Pro.');
  expect(errors).toEqual([]);
});
