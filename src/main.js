import {
  migrateLegacyStorage,
  readLegacyRoot,
  syncLegacyRoot,
  clearMorrowStorage,
  enablePrivateVault,
  unlockPrivateVault,
  lockPrivateVault,
  disablePrivateVault,
  isPrivateVaultEnabled,
  isPrivateVaultUnlocked,
  exportPrivateVault,
  restorePrivateVault,
} from './core/storage.js';
import { escapeHtml, parseBackup } from './core/security.js';
import { BRAND } from './core/brand.js';
import { formatSeconds } from './features/focus/timer.js';
import { planSteps } from './features/planner/logic.js';
import { timeCheckFor } from './features/focus/time-checks.js';
import { LECTURES, lectureLines } from './features/course/lectures.js';
import {
  GAMES,
  gameById,
  numberGrid,
  spotRound,
  goNoGoTrials,
  scoreGoNoGo,
  echoSequence,
  breathPhase,
  breathCycleSeconds,
  recordScore,
  formatScore,
} from './features/games/logic.js';
import * as MorrowTools from './features/tools/logic.js';
import { SOUNDS, REVERB, renderSoundscape, roomImpulse } from './features/sounds/synth.js';
import { VIDEOS, videoById, videoScript, lineSeconds } from './features/course/videos.js';
import {
  createNarrator,
  rankVoices,
  pickVoice,
  isNaturalVoice,
  NATURAL_VOICES,
  splitIntoLines,
  clampRate,
  DEFAULT_RATE,
  RATE_MIN,
  RATE_MAX,
} from './core/narrator.js';
import { icon, iconNames } from './ui/icons.js';
import { renderHtml, insertHtml, installLegacyRenderBridge, sanitizeExistingTree } from './ui/render.js';
import { installActions } from './ui/actions.js';
import {
  PLAN_STORAGE_KEY,
  FREE_LIMITS,
  BILLING_PERIOD,
  canAddMedication,
  canAddTask,
  canUseFocusMethod,
  detectCountry,
  featureLabel,
  isPro,
  isProScreen,
  normalizePlan,
  normalizeReferralCode,
  previewAllowed,
  priceFor,
  resolvePlan,
  priceLine,
  planFromServer,
  PREPAID_PLANS,
  quotePrepaid,
  formatPkr,
} from './core/plan.js';

window.MorrowSecurity = { escapeHtml, parseBackup };
window.MorrowBrand = BRAND;
document.title = BRAND.name + ' — ' + BRAND.descriptor;
window.MorrowStorage = {
  migrateLegacyStorage,
  readLegacyRoot,
  syncLegacyRoot,
  clearMorrowStorage,
  enablePrivateVault,
  unlockPrivateVault,
  lockPrivateVault,
  disablePrivateVault,
  isPrivateVaultEnabled,
  isPrivateVaultUnlocked,
  exportPrivateVault,
  restorePrivateVault,
};
window.MorrowTimer = { formatSeconds };
window.MorrowPlanner = { planSteps };
window.MorrowTimeChecks = { timeCheckFor };
window.MorrowGames = {
  GAMES,
  gameById,
  numberGrid,
  spotRound,
  goNoGoTrials,
  scoreGoNoGo,
  echoSequence,
  breathPhase,
  breathCycleSeconds,
  recordScore,
  formatScore,
};
window.MorrowTools = MorrowTools;
// Soundscapes render in a background worker (no stutter); falls back to the main thread if needed.
/* global Worker */
let soundWorker = null;
let soundJob = 0;
const soundWaiting = new Map();
function renderSoundscapeAsync(kind, rate, seconds) {
  try {
    if (!soundWorker && typeof Worker === 'function') {
      soundWorker = new Worker(new URL('./features/sounds/worker.js', import.meta.url), { type: 'module' });
      soundWorker.onmessage = ({ data }) => {
        const job = soundWaiting.get(data.id);
        soundWaiting.delete(data.id);
        if (!job) return;
        if (data.error) job.reject(new Error(data.error));
        else job.resolve([data.left, data.right]);
      };
      soundWorker.onerror = () => {
        soundWaiting.forEach((job) => job.resolve(renderSoundscape(job.kind, job.rate, job.seconds)));
        soundWaiting.clear();
        soundWorker = null;
      };
    }
  } catch {
    soundWorker = null;
  }
  if (!soundWorker) return Promise.resolve(renderSoundscape(kind, rate, seconds));
  const id = ++soundJob;
  return new Promise((resolve, reject) => {
    soundWaiting.set(id, { resolve, reject, kind, rate, seconds });
    soundWorker.postMessage({ id, kind, rate, seconds });
  });
}
window.MorrowSounds = Object.freeze({ SOUNDS, REVERB, renderSoundscape, renderSoundscapeAsync, roomImpulse });
window.MorrowVideos = { VIDEOS, videoById, videoScript, lineSeconds };
window.MorrowLectures = { LECTURES, lectureLines };
window.MorrowVoice = Object.freeze({
  createNarrator,
  rankVoices,
  pickVoice,
  isNaturalVoice,
  NATURAL_VOICES,
  splitIntoLines,
  clampRate,
  DEFAULT_RATE,
  RATE_MIN,
  RATE_MAX,
});
window.MorrowIcons = { icon, iconNames };
window.MorrowRender = { renderHtml, insertHtml, installLegacyRenderBridge, sanitizeExistingTree };

function readPlan() {
  try {
    return resolvePlan(JSON.parse(localStorage.getItem(PLAN_STORAGE_KEY) || 'null'), location.hostname);
  } catch {
    return resolvePlan(null, location.hostname);
  }
}
function writePlan(plan) {
  const clean = normalizePlan(plan);
  try {
    localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    window.dispatchEvent(
      new CustomEvent('morrow:storage-warning', { detail: { message: 'Lockin could not save your plan choice.' } }),
    );
  }
  return clean;
}
const country = detectCountry({
  timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
  languages: navigator.languages || [navigator.language || ''],
});
// The client only *reads* Pro: it comes from the account server (cached until the paid
// period ends, so it works offline) or, on development hosts only, a local preview.
window.MorrowPlan = Object.freeze({
  FREE_LIMITS,
  BILLING_PERIOD,
  country,
  price: priceFor(country),
  priceLine: priceLine(country),
  read: readPlan,
  isPro: () => isPro(readPlan()),
  isProScreen,
  featureLabel,
  canAddTask: (openCount) => canAddTask(readPlan(), openCount),
  canAddMedication: (count) => canAddMedication(readPlan(), count),
  canUseFocusMethod: (method) => canUseFocusMethod(readPlan(), method),
  normalizeReferralCode,
  PREPAID_PLANS,
  quotePrepaid,
  formatPkr,
  saveReferralCode(input) {
    const result = normalizeReferralCode(input);
    if (result.ok) writePlan({ ...readPlan(), referralCode: result.code, referralSavedAt: new Date().toISOString() });
    return result;
  },
  clearReferralCode: () => writePlan({ ...readPlan(), referralCode: '', referralSavedAt: '' }),
  previewAllowed: previewAllowed(location.hostname),
  setPreview(on) {
    if (!previewAllowed(location.hostname)) return readPlan();
    return writePlan({ ...readPlan(), tier: on ? 'pro' : 'free', source: on ? 'preview' : 'none' });
  },
});

// ---- Account (sign-in, referral code, Pro status from the server) ------------------
// Same-origin JSON API with an HttpOnly session cookie; the app never sees the token.
const accountState = { status: 'checking', profile: null, payments: null, signIn: false, ai: false, tts: false };
function announceAccount() {
  window.dispatchEvent(new CustomEvent('morrow:account', { detail: { status: accountState.status } }));
}
function applyProfile(profile) {
  accountState.profile = profile;
  accountState.status = profile ? 'signed-in' : 'signed-out';
  writePlan(planFromServer(readPlan(), profile ? profile.plan : null));
  announceAccount();
}
async function apiCall(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    return { ok: false, offline: true, error: 'You seem to be offline. Try again when you are connected.' };
  }
  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }
  return { ok: response.ok, status: response.status, data, error: data.error || 'Something went wrong.' };
}
// The downloadable apps (Windows, Mac, Android) expose a small bridge; it is absent on the web.
const nativeApp = window.lockinNative && typeof window.lockinNative.signIn === 'function' ? window.lockinNative : null;
if (nativeApp?.onSignedIn) {
  nativeApp.onSignedIn(async () => {
    await refreshAccount();
    window.dispatchEvent(new CustomEvent('lockin:app-signed-in'));
  });
}

async function refreshAccount() {
  const health = await apiCall('/api/health');
  // A static host may answer any path with the app page, so insist on the real JSON reply.
  accountState.payments = health.ok && health.data.payments ? health.data.payments : null;
  accountState.signIn = health.ok && health.data.signIn === true;
  accountState.ai = health.ok && health.data.ai === true;
  accountState.tts = health.ok && health.data.tts === true;
  if (!health.ok || health.data.ok !== true) {
    // Offline or a copy of the app without the account server: keep the cached plan.
    accountState.status = health.offline ? 'offline' : 'unavailable';
    announceAccount();
    return accountState;
  }
  const me = await apiCall('/api/me');
  if (me.ok && me.data.signedIn === true && typeof me.data.email === 'string') applyProfile(me.data);
  else if (me.ok && me.data.signedIn === false) applyProfile(null);
  else {
    accountState.status = 'unavailable';
    announceAccount();
  }
  return accountState;
}
window.MorrowAccount = Object.freeze({
  state: () => ({
    status: accountState.status,
    profile: accountState.profile,
    payments: accountState.payments,
    signIn: accountState.signIn,
    ai: accountState.ai,
    tts: accountState.tts,
  }),
  // AI helper (Pro): sends only the typed text; the server checks sign-in, plan and the daily limit.
  // Body-doubling rooms: presence is sent every ~20 s while someone is in a room.
  rooms: {
    get: (code) => apiCall(`/api/rooms/${encodeURIComponent(code)}`),
    beat: (code, body) => apiCall(`/api/rooms/${encodeURIComponent(code)}/presence`, { method: 'POST', body }),
    leave: (code) => apiCall(`/api/rooms/${encodeURIComponent(code)}/leave`, { method: 'POST', body: {} }),
    create: (name) => apiCall('/api/rooms', { method: 'POST', body: { name } }),
  },
  // Natural voice (Pro): one spoken line as an audio Blob, or null so the device voice reads it.
  async tts(text, voice) {
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice }),
      });
      if (!response.ok) return null;
      const blob = await response.blob();
      return blob.size ? blob : null;
    } catch {
      return null;
    }
  },
  ai: (task, text) => apiCall(`/api/ai/${encodeURIComponent(task)}`, { method: 'POST', body: { text } }),
  refresh: refreshAccount,
  // In the downloadable apps Google sign-in happens in the person's normal browser (see beginSignIn).
  isNativeApp: !!nativeApp,
  // Starts sign-in. Web: a full-page trip to Google. Apps: resolves with the code to approve in the browser.
  beginSignIn(referralCode) {
    if (nativeApp) return nativeApp.signIn();
    location.assign(this.signInUrl(referralCode));
    return null;
  },
  // Approves a code shown by a downloadable app, from a browser that is signed in.
  async approveLink(code) {
    return apiCall('/api/link/approve', { method: 'POST', body: { code } });
  },
  openExternal(url) {
    if (nativeApp) nativeApp.openExternal(url);
    else window.open(url, '_blank', 'noopener');
  },
  // Google sign-in is a full-page trip to Google and back; a referral code is carried along for new accounts.
  signInUrl(referralCode) {
    const query = new URLSearchParams({ return: location.pathname });
    const code = normalizeReferralCode(referralCode);
    if (code.ok) query.set('ref', code.code);
    return '/api/auth/google/start?' + query.toString();
  },
  async signOut() {
    const result = await apiCall('/api/logout', { method: 'POST', body: {} });
    if (result.ok) applyProfile(null);
    return result;
  },
  // Starts a website checkout; the caller sends the browser to result.data.redirectUrl.
  async checkout(planId) {
    const result = await apiCall('/api/checkout', {
      method: 'POST',
      body: { planId, returnPath: location.pathname },
    });
    if (result.ok && !/^https?:\/\//.test(String(result.data.redirectUrl || ''))) {
      return { ok: false, error: 'The payment page could not be opened.' };
    }
    return result;
  },
  // One free Pro week per Google account; the server decides and records it.
  async startTrial() {
    const result = await apiCall('/api/trial', { method: 'POST', body: {} });
    if (result.ok && result.data.email) applyProfile(result.data);
    return result;
  },
  async orderStatus(orderId) {
    const result = await apiCall('/api/orders/' + encodeURIComponent(orderId));
    if (result.ok && result.data.email) applyProfile(result.data);
    return result;
  },
  async deleteAccount() {
    const result = await apiCall('/api/account', { method: 'DELETE', body: {} });
    if (result.ok) applyProfile(null);
    return result;
  },
});
if (location.protocol !== 'file:') refreshAccount();

function loadClassicScript(source) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = source;
    script.async = false;
    script.addEventListener('load', resolve, { once: true });
    script.addEventListener('error', () => reject(new Error('Could not load ' + source)), { once: true });
    document.body.append(script);
  });
}

window.addEventListener('morrow:storage-warning', (event) => {
  const toast = document.getElementById('toast');
  if (toast) {
    toast.textContent = event.detail?.message || 'A local save needs attention.';
    toast.classList.add('show');
  }
});

migrateLegacyStorage();
sanitizeExistingTree(document);
installActions(document);
installLegacyRenderBridge();

const publicBase = import.meta.env.BASE_URL || '/';
const appVersion = typeof __MORROW_APP_VERSION__ === 'string' ? __MORROW_APP_VERSION__ : 'dev';
await loadClassicScript(publicBase + 'js/morrow-app.js?v=' + appVersion);

if (typeof window.render === 'function') window.render();

const updateBanner = document.getElementById('updateBanner');
const updateRefresh = document.getElementById('updateRefresh');
let refreshingForUpdate = false;
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker
    .register(publicBase + 'sw.js')
    .then((registration) => {
      const showUpdate = () => {
        if (registration.waiting && navigator.serviceWorker.controller && updateBanner) updateBanner.hidden = false;
      };
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data?.type === 'MORROW_UPDATE_READY' && updateBanner) updateBanner.hidden = false;
      });
      registration.addEventListener('updatefound', () => {
        registration.installing?.addEventListener('statechange', showUpdate);
      });
      showUpdate();
      updateRefresh?.addEventListener('click', () => {
        if (!registration.waiting) return;
        refreshingForUpdate = true;
        registration.waiting.postMessage({ type: 'MORROW_ACTIVATE_UPDATE' });
      });
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshingForUpdate) location.reload();
      });
    })
    .catch(() => {});
}

document.addEventListener('keydown', (event) => {
  // The Pro sheet can open on top of Quick capture, so handle the topmost dialog.
  const dialog = ['proModal', 'modal']
    .map((id) => document.getElementById(id))
    .find((d) => d?.classList.contains('show'));
  if (!dialog) return;
  if (event.key === 'Escape') {
    if (dialog.id === 'proModal') window.mProClose?.();
    else window.closeModal?.();
    return;
  }
  if (event.key !== 'Tab') return;
  const controls = [
    ...dialog.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href]',
    ),
  ];
  if (!controls.length) return;
  const first = controls[0];
  const last = controls[controls.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
