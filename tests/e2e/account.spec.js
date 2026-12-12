import { expect, test } from '@playwright/test';

// Runs against the Lockin Worker run locally (see playwright.config.js, port 4174), where a stand-in
// page replaces Google's account picker. Only possible on localhost with DEV_LOGIN=1.
const SERVER = 'http://127.0.0.1:4174';
test.describe.configure({ timeout: 60_000 });

async function finishSetup(page) {
  await page.goto(SERVER + '/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByLabel('What should we call you?').fill('Alex');
  await page.getByLabel('What does most of your week look like?').selectOption('Work');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('What would you like help with first?').selectOption('Plan a predictable workday');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('What matters to you about that goal?').fill('Make room for good work and rest');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Start with one small step' }).click();
  await expect(page.getByRole('region', { name: 'Your next step' })).toBeVisible();
}

// Tap "Continue with Google", pick the account on the stand-in page, land back in the app.
async function googleSignIn(page, email, referral = '') {
  await page.evaluate(() => window.go('Account'));
  if (referral) await page.locator('#mAccountReferral').fill(referral);
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  await expect(page.getByRole('heading', { name: 'Pretend Google account' })).toBeVisible();
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('#toast')).toContainText('Signed in');
  await expect(page.locator('.m-account').first()).toContainText('SIGNED IN');
}

async function friendCode(playwright, email) {
  const api = await playwright.request.newContext({ baseURL: SERVER, extraHTTPHeaders: { Origin: SERVER } });
  await api.post('/api/auth/dev-login', { form: { email, return: '/' }, maxRedirects: 0 });
  const code = (await (await api.get('/api/me')).json()).referralCode;
  await api.dispose();
  return code;
}

test('signs in with Google and a friend’s code, signs out and back in, and deletes the account', async ({
  page,
  playwright,
}, testInfo) => {
  const tag = `${testInfo.project.name}-${Date.now()}`;
  const code = await friendCode(playwright, `friend-${tag}@example.com`);
  expect(code).toMatch(/^LOCKIN-/);

  await finishSetup(page);
  const email = `alex-${tag}@example.com`;
  await googleSignIn(page, email, code.toLowerCase());
  const card = page.locator('.m-account').first();
  await expect(card).toContainText(email);
  await expect(card).toContainText('Referral applied');
  await expect(page.locator('.m-referral-mine')).toHaveText(/^LOCKIN-[A-Z2-9]{6}$/);
  expect(page.url()).not.toContain('signin=');
  expect(await page.evaluate(() => document.cookie)).toBe(''); // the session cookie is HttpOnly

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeEnabled();
  await googleSignIn(page, email);

  await page.reload(); // the session survives a reload
  await page.evaluate(() => window.go('Account'));
  await expect(page.locator('.m-account').first()).toContainText(email);

  page.on('dialog', (dialog) => dialog.accept());
  await page.locator('.m-account-danger summary').click();
  await page.getByRole('button', { name: 'Delete account' }).click();
  await expect(page.locator('#toast')).toContainText('Your account was deleted');
  await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeEnabled();
});

test('tells the person when a referral code was not found', async ({ page }, testInfo) => {
  await finishSetup(page);
  await page.evaluate(() => window.go('Account'));
  await page.locator('#mAccountReferral').fill('LOCKIN-ZZZZZZ');
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  await page.getByLabel('Email').fill(`nocode-${testInfo.project.name}-${Date.now()}@example.com`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('#toast')).toContainText('referral code was not found');
});

test.describe('website checkout (test payments)', () => {
  test.use({ timezoneId: 'Asia/Karachi' });

  test('buys 3 months with the referral discount and comes back with Pro on', async ({
    page,
    playwright,
  }, testInfo) => {
    const tag = `${testInfo.project.name}-${Date.now()}`;
    const code = await friendCode(playwright, `pal-${tag}@example.com`);
    await finishSetup(page);
    await googleSignIn(page, `buyer-${tag}@example.com`, code);
    await page.evaluate(() => window.go('Membership'));
    const picker = page.getByRole('radiogroup', { name: 'How long would you like Pro?' });
    await expect(picker.getByRole('radio', { name: /1 month/ })).toHaveAttribute('aria-checked', 'true');
    await picker.getByRole('radio', { name: /1 month/ }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(picker.getByRole('radio', { name: /3 months/ })).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('.m-checkout')).toContainText('Referral discount: −Rs 115');
    await page.getByRole('button', { name: /Pay Rs 535/ }).click();

    await expect(page.getByRole('heading', { name: /Zarvora Lockin Pro · 3 months/ })).toBeVisible();
    await expect(page.locator('body')).toContainText('no real money');
    await page.getByRole('button', { name: /Pay Rs 535/ }).click();

    await expect(page.locator('#toast')).toContainText('Payment received');
    await expect(page.locator('.m-pro-status')).toContainText('Lockin Pro · until');
    expect(page.url()).not.toContain('payment=');
    expect(await page.evaluate(() => window.MorrowPlan.isPro())).toBe(true);
    await expect(page.locator('.m-checkout')).toContainText('ADD MORE TIME');
    await expect(page.locator('.m-checkout')).not.toContainText('Referral discount');
  });

  test('a cancelled payment changes nothing', async ({ page }, testInfo) => {
    await finishSetup(page);
    await googleSignIn(page, `cancel-${testInfo.project.name}-${Date.now()}@example.com`);
    await page.evaluate(() => window.go('Membership'));
    await page.getByRole('button', { name: /Pay Rs 230/ }).click();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.locator('#toast')).toContainText('Payment was not completed. Nothing was charged.');
    expect(await page.evaluate(() => window.MorrowPlan.isPro())).toBe(false);
  });
});

test('free users hear 3 lessons, then start a free Pro week with Google', async ({ page }, testInfo) => {
  await finishSetup(page);
  await page.evaluate(() => window.go('Course'));
  await expect(page.getByRole('button', { name: '▶ Listen to this lesson' })).toBeVisible();
  await expect(page.locator('.m-lecture-lines li').first()).toHaveText('Day 1. Notice your patterns.');
  await page.getByRole('button', { name: /^Day 5:/ }).click();
  const locked = page.locator('.m-course-locked');
  await expect(locked).toContainText('You have heard 3 lessons free. 27 more are ready.');
  await expect(page.getByRole('button', { name: 'Try this today' })).toHaveCount(0);
  await locked.getByRole('button', { name: 'Try Pro free for 7 days' }).click();
  await expect(page.getByRole('heading', { name: 'Pretend Google account' })).toBeVisible();
  await page.getByLabel('Email').fill(`trial-${testInfo.project.name}-${Date.now()}@example.com`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('#toast')).toContainText('Your free Pro week has started');
  await expect.poll(() => page.evaluate(() => window.MorrowPlan.isPro())).toBe(true);
  await expect(page.locator('.m-pro-status')).toContainText('Lockin Pro · until');
  await expect(page.locator('.m-trial')).toHaveCount(0);
  await page.evaluate(() => window.go('Course'));
  await page.getByRole('button', { name: /^Day 5:/ }).click();
  await expect(page.getByRole('button', { name: '▶ Listen to this lesson' })).toBeVisible();
});
