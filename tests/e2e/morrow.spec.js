import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const v1Fixture = {
  tasks: [{ id: 'legacy-task', name: 'Legacy study task', meta: 'Saved before Lockin', tag: 'Study' }],
  done: [],
  meds: [],
  projects: ['Exam prep'],
  sessions: [],
  morrow: { profile: { setup: true, role: 'USMLE / professional exams' }, courseDone: [] },
};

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
  'Games',
  'Doctors',
  'Prep',
  'Energy',
  'TimeCheck',
  'Reset',
  'Helper',
  'Together',
  'Lessons',
];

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

async function seedReadyWorkspace(page, theme = 'dark') {
  await page.goto('/');
  await page.evaluate(
    ({ fixture, theme: selectedTheme }) => {
      localStorage.clear();
      localStorage.setItem('morrow:v2:schema', '2');
      localStorage.setItem('morrow:v2:tasks', JSON.stringify({ tasks: fixture.tasks, done: fixture.done }));
      localStorage.setItem('morrow:v2:projects', JSON.stringify({ projects: fixture.projects }));
      localStorage.setItem('morrow:v2:sessions', JSON.stringify({ sessions: fixture.sessions }));
      localStorage.setItem('morrow:v2:medication', JSON.stringify({ meds: fixture.meds }));
      localStorage.setItem('morrow:v2:preferences', JSON.stringify({ prefs: { theme: selectedTheme } }));
      localStorage.setItem('morrow:v2:profile', JSON.stringify({ morrow: fixture.morrow }));
      localStorage.setItem('morrow:v2:plan', JSON.stringify({ tier: 'pro', source: 'preview' }));
    },
    { fixture: v1Fixture, theme },
  );
  await page.reload();
  await expect(page.getByRole('heading', { name: /Good (morning|afternoon|evening)/, level: 1 })).toBeVisible();
}

test('four-step onboarding saves a personalized workspace', async ({ page }) => {
  await finishSetup(page, 'light');
  await expect(page.locator('body')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.getByRole('heading', { name: /Good (morning|afternoon|evening)/, level: 1 })).toBeVisible();
  await page.evaluate(() => window.go('Focus'));
  await expect(page.locator('#mFocusCoachCue')).toContainText(/make room for good work and rest/i);
});

test('capture, task completion, and focus theme and sound work together', async ({ page }) => {
  await finishSetup(page);
  await page.evaluate(() => window.go('Quick Capture'));
  await page.getByRole('button', { name: 'Type' }).click();
  await page.getByLabel('Thought, task, or idea').fill('Prepare the project outline');
  await page.getByRole('button', { name: 'Save capture' }).click();
  await page.evaluate(() => window.go('Tasks'));
  await expect(page.getByText('Prepare the project outline')).toBeVisible();
  await page.getByRole('button', { name: 'Mark done: Prepare the project outline' }).click();
  await page.evaluate(() => window.go('Focus'));
  await page.locator('#mTechnique').selectOption({ label: 'Quick start · 5 / 2' });
  await page.getByRole('button', { name: 'Rain room' }).click();
  await page.locator('.soundchip').filter({ hasText: 'Brown noise' }).click();
  await page.getByRole('button', { name: 'Start focus' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-weather', 'rain');
  await expect(page.locator('.soundchip').filter({ hasText: 'Brown noise' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Pause focus' }).click();
});

test('local planner, course, and tomorrow flow save progress', async ({ page }) => {
  await finishSetup(page);
  await page.evaluate(() => window.go('AI Assistant'));
  await page.getByPlaceholder('e.g. Review renal physiology for my exam').fill('Review renal physiology for USMLE');
  await page.getByRole('button', { name: /Build my next steps/i }).click();
  await expect(page.getByText('YOUR NEXT THREE MOVES')).toBeVisible();
  await page.getByRole('button', { name: 'Save all 3 steps to Tasks' }).click();
  await expect(page.getByText('Three clear steps added to the top of your task list')).toBeVisible();
  await page.evaluate(() => window.go('Course'));
  await page.getByRole('button', { name: 'Try this today' }).click();
  await expect(page.getByText('1 of 30 experiments explored')).toBeVisible();
  await page.evaluate(() => window.go('Tomorrow'));
  await page.getByLabel(/Priority 1/i).fill('Review flashcards');
  await page.getByRole('button', { name: /Save tomorrow’s outline/i }).click();
  await expect(page.getByText(/Tomorrow’s outline is saved/i)).toBeVisible();
});

test('daily lift has 14 short lessons, topic filters, and a saved shelf', async ({ page }) => {
  await finishSetup(page);
  await page.evaluate(() => window.go('Videos'));
  await expect(page.locator('.lesson-pick')).toHaveCount(14);
  await page.getByRole('button', { name: 'Study', exact: true }).click();
  await expect(page.locator('.lesson-pick:visible').first()).toHaveAttribute('data-topic', 'Study');
  await page.getByRole('button', { name: /Save to my shelf/i }).click();
  await page.getByRole('button', { name: /My shelf ·/ }).click();
  await expect(page.getByRole('heading', { name: 'My mini-reel shelf' })).toBeVisible();
});

test('passcode protection locks sensitive data and can unlock it', async ({ page }) => {
  await finishSetup(page);
  await page.evaluate(() => window.go('Settings'));
  await page.getByLabel('Passcode · at least 8 characters').fill('local-passphrase-947');
  await page.getByLabel('Confirm passcode').fill('local-passphrase-947');
  await page.getByRole('button', { name: 'Turn on private protection' }).click();
  await expect(page.getByText('Your passcode is active')).toBeVisible();
  await page.getByRole('button', { name: 'Lock private details now' }).click();
  await expect(page.getByText('PRIVATE DETAILS ARE LOCKED')).toBeVisible();
  await page.getByLabel('Passcode').fill('local-passphrase-947');
  await page.getByRole('button', { name: 'Unlock private details' }).click();
  await expect(page.getByText('Your passcode is active')).toBeVisible();
});

test('legacy Zarvora fixture migrates without dropping tasks or preferences', async ({ page }) => {
  await page.goto('/');
  await page.evaluate((fixture) => {
    localStorage.clear();
    localStorage.setItem('zarvora-v1', JSON.stringify(fixture));
  }, v1Fixture);
  await page.reload();
  await expect(page.getByText('Legacy study task').first()).toBeVisible();
  const data = await page.evaluate(() => ({
    legacy: localStorage.getItem('zarvora-v1'),
    backup: JSON.parse(localStorage.getItem('morrow:v2:backup:before-migration') || '{}'),
    migrated: JSON.parse(localStorage.getItem('morrow:v2:tasks') || '{}'),
  }));
  expect(data.legacy).toBeNull();
  expect(data.backup.entries).toHaveLength(1);
  expect(data.migrated.tasks[0].name).toBe('Legacy study task');
});

test('user text stays text, CSP is clean, and the app makes no external requests', async ({ page }) => {
  const errors = [];
  const external = [];
  const payload = '<img src=x onerror=alert(1)>';
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (new URL(request.url()).origin !== 'http://127.0.0.1:4173') external.push(request.url());
  });
  await finishSetup(page);
  await page.evaluate(() => window.go('Quick Capture'));
  await page.getByRole('button', { name: 'Type' }).click();
  await page.getByLabel('Thought, task, or idea').fill(payload);
  await page.getByRole('button', { name: 'Save capture' }).click();
  await page.evaluate(() => window.go('Tasks'));
  await expect(page.getByText(payload, { exact: true })).toBeVisible();
  await page.evaluate(() => window.go('Profile'));
  await page.locator('#mProfileName').fill(payload);
  await page.locator('#mProfileMotivation').fill(payload);
  await page.getByRole('button', { name: 'Save my profile' }).click();
  await page.evaluate(() => window.go('Medication'));
  await page.locator('#medName').fill(payload);
  await page.locator('#medTime').fill('08:30');
  await page.getByRole('button', { name: /Add reminder/i }).click();
  await expect(page.getByText(payload, { exact: true }).first()).toBeVisible();
  await page.evaluate(() => window.go('Care'));
  await page.locator('#mEmergencyName').fill(payload);
  await page.locator('#mEmergencyPhone').fill('+15550123');
  await page.locator('#mClinician').fill(payload);
  await page.locator('#mClinicianPhone').fill('+15550124');
  await page.getByRole('button', { name: 'Save my care contacts' }).click();
  await page.evaluate(() => window.go('Circle'));
  await page.locator('#mCircleName').fill(payload);
  await page.getByRole('button', { name: 'Save my circle' }).click();
  await page.evaluate(() => window.go('Projects'));
  page.once('dialog', (dialog) => dialog.accept(payload));
  await page.getByRole('button', { name: /New project/i }).click();
  await expect(page.getByText(payload, { exact: true }).first()).toBeVisible();
  await page.evaluate(() => window.go('Connections'));
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#backupInput').setInputFiles({
    name: 'morrow-xss-check.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ tasks: [{ id: 'import-xss', name: payload }] })),
  });
  await expect(page.getByText('Lockin backup restored on this device')).toBeVisible();
  await page.evaluate(() => window.go('Tasks'));
  await expect(page.getByText(payload, { exact: true })).toBeVisible();
  await expect(page.locator('img[src="x"]')).toHaveCount(0);
  await expect(page.locator('iframe, object')).toHaveCount(0);
  await expect(page.locator('[onclick], [onchange], [oninput]')).toHaveCount(0);
  await expect(page.locator('[data-morrow-action-click]').first()).toBeAttached();
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute(
    'content',
    /default-src 'self'/,
  );
  expect(external).toEqual([]);
  expect(errors.filter((error) => /content security policy|refused to load/i.test(error))).toEqual([]);
});

test('export and validated import round trip preserves workspace data', async ({ page }) => {
  await finishSetup(page);
  await page.evaluate(() => window.go('Connections'));
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download a backup/i }).click();
  const download = await downloadPromise;
  const file = await download.createReadStream();
  let content = '';
  for await (const chunk of file) content += chunk.toString();
  const backup = JSON.parse(content);
  expect(backup.morrow.profile.name).toBe('Alex');
  expect(backup.version).toBe(2);
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#backupInput').setInputFiles({
    name: 'morrow-round-trip.json',
    mimeType: 'application/json',
    buffer: Buffer.from(content),
  });
  await expect(page.getByText('Lockin backup restored on this device')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('morrow:v2:profile')).morrow.profile.name)).toBe(
    'Alex',
  );
});

test('axe reports no serious or critical issues across every main screen and visual theme', async ({
  page,
  browserName,
  isMobile,
}) => {
  test.skip(browserName !== 'chromium' || isMobile, 'Full route audit runs once in Chromium desktop.');
  test.setTimeout(180_000);
  const serious = [];
  await seedReadyWorkspace(page, 'dark');
  for (const theme of ['dark', 'light', 'low']) {
    await page.evaluate((selectedTheme) => window.setTheme(selectedTheme), theme);
    for (const screen of screens) {
      await page.evaluate((route) => window.go(route), screen);
      await expect(page.locator('#content')).not.toBeEmpty();
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      for (const violation of results.violations.filter((item) => ['serious', 'critical'].includes(item.impact))) {
        serious.push({
          theme,
          screen,
          id: violation.id,
          impact: violation.impact,
          nodes: violation.nodes.map((node) => node.target),
        });
      }
    }
  }
  expect(serious).toEqual([]);
});

test('offline shell reloads after first visit', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Service worker offline behavior is verified in Chromium.');
  await seedReadyWorkspace(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker?.ready;
    if (navigator.serviceWorker?.controller) return;
    await new Promise((resolve) => {
      navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true });
      setTimeout(resolve, 3000);
    });
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker?.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: /Good (morning|afternoon|evening)/, level: 1 })).toBeVisible();
});

test.describe('free plan', () => {
  test.use({ timezoneId: 'Asia/Karachi' });

  test('keeps safety free, caps tasks gently, and routes Pro screens to the upgrade sheet', async ({ page }) => {
    await finishSetup(page, 'dark', { pro: false });
    const sheet = page.locator('#proModal');
    await page.evaluate(() => window.go('Videos'));
    await expect(sheet).toHaveClass(/show/);
    await expect(sheet).toContainText('Daily Lift mini-reels is part of Lockin Pro.');
    await expect(sheet).toContainText('Rs 230 / month');
    await page.keyboard.press('Escape');
    await expect(sheet).not.toHaveClass(/show/);

    for (const screen of ['Care', 'Medication', 'Settings']) {
      await page.evaluate((route) => window.go(route), screen);
      await expect(sheet).not.toHaveClass(/show/);
      // The legacy runtime keeps `page` as a script-level binding, so read it by expression.
      expect(await page.evaluate('page')).toBe(screen);
    }

    await page.evaluate(() => window.go('Tasks'));
    for (let index = 0; index < 6; index += 1) {
      await page.evaluate(() => window.openModal());
      await page.getByLabel('Thought, task, or idea').fill('Free task ' + index);
      await page.getByRole('button', { name: 'Save capture' }).click();
    }
    await expect(sheet).toContainText('Free holds 5 open tasks');
    await expect(page.getByLabel('Thought, task, or idea')).toHaveValue('Free task 5');
    expect(await page.evaluate('tasks.filter((task) => !done.has(task.id) && !task.example).length')).toBe(5);
  });

  test('shows the local price and saves a referral code for sign-up', async ({ page }) => {
    await finishSetup(page, 'dark', { pro: false });
    await page.evaluate(() => window.go('Membership'));
    await expect(page.locator('.m-pro-big')).toContainText('Rs 230');
    await page.getByLabel('Referral code').fill('not a code');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.locator('#toast')).toContainText('does not look right');
    await page.getByLabel('Referral code').fill('lockin-7kq2xd');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.locator('.m-referral-saved')).toContainText('LOCKIN-7KQ2XD');
    // No account server behind this preview: sign-in stays off and says so, the code waits for sign-up.
    await page.evaluate(() => window.go('Account'));
    await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeDisabled();
    await expect(page.locator('#mAccountReferral')).toHaveValue('LOCKIN-7KQ2XD');
    await expect(page.locator('.m-account')).toContainText('Sign-in is not available right now');
  });
});

test.describe('outside Pakistan', () => {
  test.use({ timezoneId: 'America/New_York', locale: 'en-US' });
  test('Pro shows $1 a month', async ({ page }) => {
    await finishSetup(page, 'dark', { pro: false });
    await page.evaluate(() => window.go('Membership'));
    await expect(page.locator('.m-pro-big')).toContainText('$1');
  });
});
