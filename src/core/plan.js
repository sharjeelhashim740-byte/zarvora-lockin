// Lockin Free / Pro plan rules. Pure functions only, so every rule is unit-tested.
//
// Payments are not wired up yet: `tier` can only become 'pro' through a verified
// purchase once the payment server exists (or a local-only preview on a dev host).

export const PLAN_STORAGE_KEY = 'morrow:v2:plan';

export const PRICES = Object.freeze({
  PK: Object.freeze({ country: 'PK', currency: 'PKR', amount: 230, label: 'Rs 230' }),
  DEFAULT: Object.freeze({ country: 'DEFAULT', currency: 'USD', amount: 1, label: '$1' }),
});
export const BILLING_PERIOD = 'month';

// Free plan limits (founder decision 2026-12-11: "very tight free").
export const FREE_LIMITS = Object.freeze({
  openTasks: 5,
  medicationReminders: 1,
  focusMethod: 'Gentle · 15 / 3',
  courseDays: 3, // spoken lessons free users can open in full
});

// Screens anyone can open. Safety, your own data, accessibility settings,
// account and plan screens are never paywalled.
const FREE_SCREENS = new Set([
  'Setup',
  'Home',
  'Tasks',
  'Quick Capture',
  'Search',
  'Focus',
  'Care',
  'Medication',
  'Settings',
  'Profile',
  'More',
  'Membership',
  'Account',
  'Watch',
  'Games', // two games free; the rest open the Pro sheet
  'Lessons', // first video lesson free
  'Together', // the focus hall is free; private rooms are Pro
  'Helper', // the AI tools are Pro; on-device "Break it down" stays free
  'Doctors', // psychiatrist care is never paywalled
  'Prep',
  'Energy',
  'TimeCheck',
  'Reset',
  'Course', // free users get the first lessons in full; the rest unlock with Pro
]);

// Pro features, with the plain-language name shown on the upgrade sheet.
export const PRO_FEATURES = Object.freeze({
  Projects: 'Projects',
  Project: 'Projects',
  Course: 'The 30-lesson course',
  aiHelper: 'The AI helper',
  rooms: 'Private focus rooms',
  games: 'All focus games',
  videoLessons: 'All video lessons',
  Videos: 'Daily Lift mini-reels',
  SavedLessons: 'Saved lessons',
  Discover: 'Discover ideas',
  Tomorrow: 'Next-day planner',
  Workday: 'Workday map',
  Sleep: 'Sleep rhythm',
  Circle: 'Accountability circle',
  Routine: 'Routines',
  History: 'Focus history',
  'AI Assistant': 'Make-it-smaller planner',
  Music: 'Focus sounds and music',
  Connections: 'Connections',
  focusMethods: 'All focus rhythms (5, 25, 45 and 50 minutes)',
  focusSounds: 'Focus soundscapes',
  focusVoice: 'Coach voice',
  focusLock: 'Focus Lock',
  atmospheres: 'Visual atmospheres',
  moreTasks: 'Unlimited tasks',
  moreMeds: 'More medication reminders',
});

export function isProScreen(page) {
  if (FREE_SCREENS.has(page)) return false;
  return Object.prototype.hasOwnProperty.call(PRO_FEATURES, page);
}

export function featureLabel(feature) {
  return PRO_FEATURES[feature] || 'Lockin Pro';
}

// Pakistan is detected from the device's own settings only (no network lookup).
// The payment provider decides the final charge from the buyer's billing country.
export function detectCountry({ timeZone = '', languages = [] } = {}) {
  if (timeZone === 'Asia/Karachi') return 'PK';
  if (languages.some((lang) => /-PK$/i.test(String(lang)))) return 'PK';
  return 'DEFAULT';
}

export function priceFor(country) {
  return PRICES[country] || PRICES.DEFAULT;
}

export function priceLine(country) {
  return `${priceFor(country).label} / ${BILLING_PERIOD}`;
}

export function defaultPlan() {
  return { version: 1, tier: 'free', source: 'none', expiresAt: '', referralCode: '', referralSavedAt: '' };
}

export function normalizePlan(value) {
  const base = defaultPlan();
  if (!value || typeof value !== 'object') return base;
  const tier = value.tier === 'pro' ? 'pro' : 'free';
  const source = ['none', 'purchase', 'preview'].includes(value.source) ? value.source : 'none';
  const referral = normalizeReferralCode(value.referralCode);
  return {
    ...base,
    tier: tier === 'pro' && source !== 'none' ? 'pro' : 'free',
    source: tier === 'pro' ? source : 'none',
    expiresAt: tier === 'pro' && typeof value.expiresAt === 'string' ? value.expiresAt : '',
    referralCode: referral.ok ? referral.code : '',
    referralSavedAt: referral.ok && typeof value.referralSavedAt === 'string' ? value.referralSavedAt : '',
  };
}

export function isPro(plan) {
  return normalizePlan(plan).tier === 'pro';
}

// Referral codes look like LOCKIN-7KQ2XD: 6 letters/digits without look-alikes
// (no 0/O, 1/I/L). The server checks a code is real; this only checks the shape.
const REFERRAL_BODY = /^[A-HJ-KM-NP-Z2-9]{6}$/;
export function normalizeReferralCode(input) {
  const raw = String(input ?? '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
  if (!raw) return { ok: false, code: '', reason: 'empty' };
  const body = raw.startsWith('LOCKIN-') ? raw.slice(7) : raw.replace(/^LOCKIN/, '');
  if (!REFERRAL_BODY.test(body)) return { ok: false, code: '', reason: 'format' };
  return { ok: true, code: 'LOCKIN-' + body, reason: '' };
}

export function canAddTask(plan, openTaskCount) {
  return isPro(plan) || openTaskCount < FREE_LIMITS.openTasks;
}

export function canAddMedication(plan, reminderCount) {
  return isPro(plan) || reminderCount < FREE_LIMITS.medicationReminders;
}

export function canUseFocusMethod(plan, method) {
  return isPro(plan) || method === FREE_LIMITS.focusMethod;
}

// Local Pro previews exist only for development and testing, never on a public host.
export function previewAllowed(hostname) {
  return ['localhost', '127.0.0.1', '[::1]'].includes(hostname) || /\.(localhost|test)$/.test(hostname);
}

// What the app actually honours: a stored local preview counts only on a development
// host, so copying a preview flag into a real site's storage does not unlock Pro.
// A server-confirmed purchase counts until its paid period ends (so Pro keeps working offline).
export function resolvePlan(stored, hostname, now = Date.now()) {
  const plan = normalizePlan(stored);
  const free = { ...plan, tier: 'free', source: 'none', expiresAt: '' };
  if (plan.source === 'preview' && !previewAllowed(hostname)) return free;
  if (plan.source === 'purchase' && !(Date.parse(plan.expiresAt) > now)) return free;
  return plan;
}

// Merge what the server says about the account into the locally cached plan.
// The local preview (dev hosts only) is kept; otherwise the server is the source of truth.
export function planFromServer(current, serverPlan) {
  const plan = normalizePlan(current);
  if (plan.source === 'preview') return plan;
  if (serverPlan && serverPlan.tier === 'pro' && typeof serverPlan.expiresAt === 'string') {
    return normalizePlan({ ...plan, tier: 'pro', source: 'purchase', expiresAt: serverPlan.expiresAt });
  }
  return normalizePlan({ ...plan, tier: 'free', source: 'none', expiresAt: '' });
}

// ---- Prepaid plans for the website checkout (Pakistan: JazzCash, Easypaisa, cards) ----
// Wallet payments cannot renew on their own, so the web sells prepaid periods.
// Founder brief: "1 month discount" for referrals -> half off the first month, once per account.
export const PREPAID_PLANS = Object.freeze([
  Object.freeze({ id: 'm1', months: 1, days: 31, currency: 'PKR', amount: 230, label: '1 month', save: '' }),
  Object.freeze({ id: 'm3', months: 3, days: 92, currency: 'PKR', amount: 650, label: '3 months', save: 'Save Rs 40' }),
  Object.freeze({
    id: 'm12',
    months: 12,
    days: 366,
    currency: 'PKR',
    amount: 2300,
    label: '12 months',
    save: 'Save Rs 460',
  }),
]);
export const REFERRAL_DISCOUNT_PKR = 115;

export function prepaidPlan(id) {
  return PREPAID_PLANS.find((plan) => plan.id === id) || null;
}

export function formatPkr(amount) {
  return 'Rs ' + Number(amount).toLocaleString('en-US');
}

// The server uses this same function, so the app and the checkout always agree on the price.
export function quotePrepaid(id, { referralDiscount = false } = {}) {
  const plan = prepaidPlan(id);
  if (!plan) return null;
  const discount = referralDiscount ? Math.min(REFERRAL_DISCOUNT_PKR, plan.amount) : 0;
  return {
    planId: plan.id,
    days: plan.days,
    currency: plan.currency,
    list: plan.amount,
    discount,
    total: plan.amount - discount,
  };
}
