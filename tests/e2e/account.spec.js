import { expect, test } from '@playwright/test';

// Runs against the real Zarvora Lockin server (see playwright.config.js, port 4174).
const SERVER = 'http://127.0.0.1:4174';
// Full account journeys do several deliberate (slow) password checks.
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
  await expect(page.getByText('ZARVORA LOCKIN')).toBeVisible();
}

test('creates an account with a friend’s referral code, signs out, back in, and deletes it', async ({
  page,
  playwright,
}, testInfo) => {
  const tag = `${testInfo.project.name}-${Date.now()}`;
  const api = await playwright.request.newContext({ baseURL: SERVER, extraHTTPHeaders: { Origin: SERVER } });
  const friend = await (
    await api.post('/api/signup', { data: { email: `friend-${tag}@example.com`, password: 'friend-pass-1' } })
  ).json();
  expect(friend.referralCode).toMatch(/^LOCKIN-/);

  await finishSetup(page);
  await page.evaluate(() => window.go('Account'));
  const email = `alex-${tag}@example.com`;
  await expect(page.locator('#mAccountEmail')).toBeEnabled();
  await page.locator('#mAccountEmail').fill(email);
  await page.locator('#mAccountPassword').fill('calm-focus-42');
  await page.locator('#mAccountReferral').fill(friend.referralCode.toLowerCase());
  await page.getByRole('button', { name: 'Create account' }).click();
  const card = page.locator('.m-account');
  await expect(card).toContainText('SIGNED IN');
  await expect(card).toContainText(email);
  await expect(card).toContainText('Referral applied');
  await expect(page.locator('.m-referral-mine')).toHaveText(/^LOCKIN-[A-Z2-9]{6}$/);
  expect(await page.evaluate(() => document.cookie)).toBe(''); // session cookie is HttpOnly

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.locator('#mAccountEmail')).toBeEnabled();
  await page.locator('#mAccountEmail').fill(email);
  await page.locator('#mAccountPassword').fill('wrong-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toContainText('do not match');
  await expect(page.locator('#mAccountEmail')).toHaveValue(email);
  await page.locator('#mAccountPassword').fill('calm-focus-42');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(card).toContainText('SIGNED IN');

  // A reload keeps the session.
  await page.reload();
  await page.evaluate(() => window.go('Account'));
  await expect(page.locator('.m-account').first()).toContainText(email);

  page.on('dialog', (dialog) => dialog.accept());
  await page.locator('.m-account-danger summary').click();
  await page.locator('#mAccountDeletePassword').fill('calm-focus-42');
  await page.getByRole('button', { name: 'Delete account' }).click();
  await expect(page.locator('#mAccountEmail')).toBeEnabled();
  const gone = await api.post('/api/login', { data: { email, password: 'calm-focus-42' } });
  expect(gone.status()).toBe(401);
  await api.dispose();
});

test.describe('website checkout (test payments)', () => {
  test.use({ timezoneId: 'Asia/Karachi' });

  async function signUp(page, playwright, testInfo, { referral = true } = {}) {
    const tag = `${testInfo.project.name}-${Date.now()}`;
    const api = await playwright.request.newContext({ baseURL: SERVER, extraHTTPHeaders: { Origin: SERVER } });
    const friend = await (
      await api.post('/api/signup', { data: { email: `pal-${tag}@example.com`, password: 'friend-pass-1' } })
    ).json();
    await api.dispose();
    await finishSetup(page);
    await page.evaluate(() => window.go('Account'));
    await page.locator('#mAccountEmail').fill(`buyer-${tag}@example.com`);
    await page.locator('#mAccountPassword').fill('calm-focus-42');
    if (referral) await page.locator('#mAccountReferral').fill(friend.referralCode);
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.locator('.m-account').first()).toContainText('SIGNED IN');
  }

  test('buys 3 months with the referral discount and comes back with Pro on', async ({
    page,
    playwright,
  }, testInfo) => {
    await signUp(page, playwright, testInfo);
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

  test('a cancelled payment changes nothing', async ({ page, playwright }, testInfo) => {
    await signUp(page, playwright, testInfo, { referral: false });
    await page.evaluate(() => window.go('Membership'));
    await page.getByRole('button', { name: /Pay Rs 230/ }).click();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.locator('#toast')).toContainText('Payment was not completed. Nothing was charged.');
    expect(await page.evaluate(() => window.MorrowPlan.isPro())).toBe(false);
  });
});
