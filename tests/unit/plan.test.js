import { describe, expect, it } from 'vitest';
import {
  canAddMedication,
  canAddTask,
  canUseFocusMethod,
  detectCountry,
  FREE_LIMITS,
  isPro,
  isProScreen,
  normalizePlan,
  normalizeReferralCode,
  previewAllowed,
  priceLine,
  resolvePlan,
  planFromServer,
} from '../../src/core/plan.js';

const free = normalizePlan({});
const pro = normalizePlan({ tier: 'pro', source: 'purchase', expiresAt: '2999-01-01T00:00:00Z' });

describe('pricing', () => {
  it('charges Rs 230 a month in Pakistan and $1 elsewhere', () => {
    expect(priceLine(detectCountry({ timeZone: 'Asia/Karachi' }))).toBe('Rs 230 / month');
    expect(priceLine(detectCountry({ timeZone: 'Europe/London', languages: ['ur-PK'] }))).toBe('Rs 230 / month');
    expect(priceLine(detectCountry({ timeZone: 'America/New_York', languages: ['en-US'] }))).toBe('$1 / month');
    expect(priceLine(detectCountry())).toBe('$1 / month');
  });
});

describe('plan state', () => {
  it('defaults to free and refuses unverifiable Pro', () => {
    expect(isPro(free)).toBe(false);
    expect(isPro(null)).toBe(false);
    expect(isPro({ tier: 'pro' })).toBe(false);
    expect(isPro({ tier: 'pro', source: 'made-up' })).toBe(false);
    expect(isPro(pro)).toBe(true);
  });

  it('only allows local Pro previews on development hosts', () => {
    expect(previewAllowed('localhost')).toBe(true);
    expect(previewAllowed('127.0.0.1')).toBe(true);
    expect(previewAllowed('morrow.test')).toBe(true);
    expect(previewAllowed('morrow.app')).toBe(false);
    expect(previewAllowed('localhost.evil.com')).toBe(false);
  });

  it('ignores a stored preview on a public host', () => {
    const stored = { tier: 'pro', source: 'preview', referralCode: 'LOCKIN-7KQ2XD' };
    expect(isPro(resolvePlan(stored, 'localhost'))).toBe(true);
    expect(isPro(resolvePlan(stored, 'morrow.app'))).toBe(false);
    expect(resolvePlan(stored, 'morrow.app').referralCode).toBe('LOCKIN-7KQ2XD');
    const paid = { tier: 'pro', source: 'purchase', expiresAt: '2026-12-31T00:00:00Z' };
    expect(isPro(resolvePlan(paid, 'morrow.app', Date.parse('2026-12-20T00:00:00Z')))).toBe(true);
    expect(isPro(resolvePlan(paid, 'morrow.app', Date.parse('2027-01-02T00:00:00Z')))).toBe(false);
    expect(isPro(resolvePlan({ tier: 'pro', source: 'purchase' }, 'morrow.app'))).toBe(false);
  });

  it('takes Pro status from the server but keeps a dev preview and the saved referral code', () => {
    const saved = { referralCode: 'LOCKIN-7KQ2XD' };
    const paid = planFromServer(saved, { tier: 'pro', source: 'google_play', expiresAt: '2027-01-11T00:00:00Z' });
    expect(paid).toMatchObject({ tier: 'pro', source: 'purchase', referralCode: 'LOCKIN-7KQ2XD' });
    expect(planFromServer(paid, { tier: 'free' }).tier).toBe('free');
    expect(planFromServer({ tier: 'pro', source: 'preview' }, { tier: 'free' }).source).toBe('preview');
  });
});

describe('free limits', () => {
  it('caps open tasks, medication reminders and focus rhythms on Free only', () => {
    expect(canAddTask(free, FREE_LIMITS.openTasks - 1)).toBe(true);
    expect(canAddTask(free, FREE_LIMITS.openTasks)).toBe(false);
    expect(canAddTask(pro, 500)).toBe(true);
    expect(canAddMedication(free, 0)).toBe(true);
    expect(canAddMedication(free, 1)).toBe(false);
    expect(canAddMedication(pro, 9)).toBe(true);
    expect(canUseFocusMethod(free, 'Gentle · 15 / 3')).toBe(true);
    expect(canUseFocusMethod(free, 'Pomodoro · 25 / 5')).toBe(false);
    expect(canUseFocusMethod(pro, 'Pomodoro · 25 / 5')).toBe(true);
  });

  it('never paywalls safety, data, settings or the plan screens', () => {
    for (const page of ['Care', 'Medication', 'Settings', 'Home', 'Tasks', 'Focus', 'Membership', 'Account', 'Setup']) {
      expect(isProScreen(page)).toBe(false);
    }
    for (const page of ['Course', 'Videos', 'Projects', 'Tomorrow', 'Sleep', 'Circle', 'History', 'AI Assistant']) {
      expect(isProScreen(page)).toBe(true);
    }
    expect(isProScreen('Unknown')).toBe(false);
  });
});

describe('referral codes', () => {
  it('accepts tidy codes in any common shape', () => {
    expect(normalizeReferralCode('lockin-7kq2xd')).toEqual({ ok: true, code: 'LOCKIN-7KQ2XD', reason: '' });
    expect(normalizeReferralCode(' 7KQ2XD ').code).toBe('LOCKIN-7KQ2XD');
    expect(normalizeReferralCode('LOCKIN7KQ2XD').code).toBe('LOCKIN-7KQ2XD');
  });

  it('rejects empty, look-alike characters and unsafe input', () => {
    expect(normalizeReferralCode('').reason).toBe('empty');
    expect(normalizeReferralCode('LOCKIN-0O1IL2').ok).toBe(false);
    expect(normalizeReferralCode('<script>').ok).toBe(false);
    expect(normalizeReferralCode('LOCKIN-ABC').ok).toBe(false);
  });

  it('drops a malformed stored code', () => {
    expect(normalizePlan({ referralCode: 'bad<code>' }).referralCode).toBe('');
    expect(normalizePlan({ referralCode: 'lockin-7kq2xd', referralSavedAt: '2026-12-11' }).referralCode).toBe(
      'LOCKIN-7KQ2XD',
    );
  });
});

describe('prepaid web plans', async () => {
  const { PREPAID_PLANS, quotePrepaid, formatPkr } = await import('../../src/core/plan.js');
  it('sells 1, 3 and 12 months in rupees, cheaper per month for longer plans', () => {
    expect(PREPAID_PLANS.map((plan) => [plan.id, plan.amount])).toEqual([
      ['m1', 230],
      ['m3', 650],
      ['m12', 2300],
    ]);
    expect(650 / 3).toBeLessThan(230);
    expect(2300 / 12).toBeLessThan(650 / 3);
  });
  it('takes half a month off the first order with a referral, and rejects unknown plans', () => {
    expect(quotePrepaid('m1', { referralDiscount: true })).toMatchObject({ total: 115, discount: 115 });
    expect(quotePrepaid('m12', { referralDiscount: true }).total).toBe(2185);
    expect(quotePrepaid('m3').total).toBe(650);
    expect(quotePrepaid('lifetime')).toBeNull();
    expect(formatPkr(2300)).toBe('Rs 2,300');
  });
});
