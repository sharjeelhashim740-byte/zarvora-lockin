// Lockin Free / Pro layer for the legacy screens.
// Rules live in src/core/plan.js (window.MorrowPlan); this file only applies them:
// it routes Pro screens to the upgrade sheet, enforces Free limits at the point of
// action, and renders the Pro and Account screens. Safety, data export and
// accessibility settings are never gated.

const mPlan = window.MorrowPlan;
const mProGated = () => !!mPlan && !mPlan.isPro();
let mProReturnFocus = null;

function mProSheetHTML(feature, reason) {
  const label = mEsc(mPlan.featureLabel(feature));
  const lead =
    reason === 'tasks'
      ? `Free holds ${mPlan.FREE_LIMITS.openTasks} open tasks. Your thought is still in the box. Finish a task, or go Pro for unlimited tasks.`
      : reason === 'meds'
        ? `Free includes ${mPlan.FREE_LIMITS.medicationReminders} medication reminder. Pro lets you add more.`
        : `${label} is part of Lockin Pro.`;
  return `<div class="row"><b id="proHeading">Lockin Pro</b><button class="circle" aria-label="Close" onclick="mProClose()">×</button></div>
    <p class="m-pro-lead">${lead}</p>
    <ul class="m-pro-list">
      <li>Unlimited tasks and projects</li>
      <li>Every focus rhythm, soundscape, coach voice and Focus Lock</li>
      <li>30-lesson course, video lessons, Daily Lift and the make-it-smaller planner</li>
      <li>All five focus games, with your personal bests</li>
      <li>Next-day planner, routines, sleep rhythm and focus history</li>
    </ul>
    <p class="m-pro-price"><strong>${mEsc(mPlan.priceLine)}</strong><span>No automatic renewals</span></p>
    ${mTrialAvailable() ? `<button class="primary-wide m-pro-cta" onclick="mProClose(); mProStartTrial()">Try Pro free for ${mTrialDays()} days</button><p class="m-trial-note">No card. Nothing is charged when the week ends.</p><button class="toggle m-pro-see" onclick="mProClose(); go('Membership')">See everything in Pro</button>` : `<button class="primary-wide m-pro-cta" onclick="mProClose(); go('Membership')">See Lockin Pro</button>`}
    <button class="toggle m-pro-later" onclick="mProClose()">Not now</button>`;
}

function mProOpen(feature, reason) {
  const modal = document.getElementById('proModal');
  const sheet = document.getElementById('proSheet');
  if (!modal || !sheet) return;
  mProReturnFocus = document.activeElement;
  sheet.innerHTML = mProSheetHTML(feature, reason);
  modal.setAttribute('aria-hidden', 'false');
  modal.classList.add('show');
  setTimeout(() => sheet.querySelector('.m-pro-cta')?.focus(), 60);
}

function mProClose() {
  const modal = document.getElementById('proModal');
  if (!modal) return;
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
  mProReturnFocus?.focus?.();
}

// ---- Routing: Pro screens open the upgrade sheet instead -------------------------
const mProBaseGo = go;
go = function (p) {
  if (mProGated() && mPlan.isProScreen(p)) {
    mProOpen(p);
    return;
  }
  mProBaseGo(p);
};

function mProApplyFreeDefaults() {
  if (!mProGated()) return;
  if (!running && !mPlan.canUseFocusMethod(mFocusMethod)) {
    mFocusMethod = mPlan.FREE_LIMITS.focusMethod;
    mIsBreak = false;
    selectedMinutes = mMethods[mFocusMethod].focus;
    secs = selectedMinutes * 60;
  }
  mVoicePrompts = false;
  mFocusLocked = false;
  mWeather = 'clear';
}

const mProBaseRender = render;
render = function () {
  // A Pro screen can be restored from storage; Free users land on Home instead.
  if (mProGated() && mPlan.isProScreen(page)) page = 'Home';
  mProApplyFreeDefaults();
  document.body.classList.toggle('m-free', mProGated());
  if (page === 'Account') {
    mProBaseRender.call(this);
    document.getElementById('content').innerHTML = mAccountHTML();
    return;
  }
  mProBaseRender.call(this);
};

// ---- Free limits, checked where the action happens ------------------------------
// The example tasks a new workspace starts with don't count toward the Free limit.
const mOpenTaskCount = () => tasks.filter((task) => !done.has(task.id) && !task.example).length;

const mProBaseSaveCapture = saveCapture;
saveCapture = function () {
  const text = document.getElementById('captureText')?.value.trim();
  if (text && !mPlan.canAddTask(mOpenTaskCount())) {
    mProOpen('moreTasks', 'tasks');
    return;
  }
  mProBaseSaveCapture();
};

const mProBaseAttachFile = attachFile;
attachFile = function (input) {
  if (!mPlan.canAddTask(mOpenTaskCount())) {
    if (input) input.value = '';
    mProOpen('moreTasks', 'tasks');
    return;
  }
  mProBaseAttachFile(input);
};

const mProBaseAddMed = addMed;
addMed = function () {
  if (!mPlan.canAddMedication((meds || []).length)) {
    mProOpen('moreMeds', 'meds');
    return;
  }
  mProBaseAddMed();
};

const mProBaseAddProject = addProject;
addProject = function () {
  if (mProGated()) return mProOpen('Projects');
  mProBaseAddProject();
};

const mProBaseSetFocusMethod = mSetFocusMethod;
mSetFocusMethod = function (method) {
  if (!mPlan.canUseFocusMethod(method)) {
    mProOpen('focusMethods');
    render();
    return;
  }
  mProBaseSetFocusMethod(method);
};

const mProBaseStartFive = startFive;
startFive = function () {
  if (mProGated()) return mProOpen('focusMethods');
  mProBaseStartFive();
};

const mProBaseChooseSound = chooseSound;
chooseSound = function (kind) {
  if (mProGated()) return mProOpen('focusSounds');
  mProBaseChooseSound(kind);
};

// Free focus blocks are silent: the timer works, soundscapes are Pro.
const mProBaseStartSound = startSound;
startSound = function () {
  if (mProGated()) {
    if (!running) mProOpen('focusSounds');
    return Promise.resolve();
  }
  return mProBaseStartSound();
};

const mProBaseChooseVoice = mChooseVoice;
mChooseVoice = function (uri) {
  if (mProGated()) {
    mProOpen('focusVoice');
    render();
    return;
  }
  mProBaseChooseVoice(uri);
};

const mProBaseToggleVoicePrompts = mToggleVoicePrompts;
mToggleVoicePrompts = function (on) {
  if (mProGated() && on) {
    mProOpen('focusVoice');
    render();
    return;
  }
  mProBaseToggleVoicePrompts(on);
};

const mProBasePreviewVoice = mPreviewVoice;
mPreviewVoice = function () {
  if (mProGated()) return mProOpen('focusVoice');
  mProBasePreviewVoice();
};

const mProBaseToggleFocusLock = mToggleFocusLock;
mToggleFocusLock = function () {
  if (mProGated() && !mFocusLocked) return mProOpen('focusLock');
  mProBaseToggleFocusLock();
};

const mProBaseSetWeather = mSetWeather;
mSetWeather = function (weather) {
  if (mProGated() && weather !== 'clear') return mProOpen('atmospheres');
  mProBaseSetWeather(weather);
};

// ---- Pro and Account screens ------------------------------------------------------
let mProPlanChoice = 'm1';
let mProCheckoutBusy = false;

function mProChoose(id) {
  if (!mPlan.PREPAID_PLANS.some((plan) => plan.id === id)) return;
  mProPlanChoice = id;
  render();
  document.querySelector(`[data-plan-id="${id}"]`)?.focus();
}

async function mProCheckout() {
  const state = mAccount ? mAccount.state() : { status: 'unavailable' };
  if (!state.payments) {
    toast('Payments open soon. Nothing has been charged.');
    return;
  }
  if (state.status !== 'signed-in') {
    toast('Sign in first so Pro is saved to your account.');
    go('Account');
    return;
  }
  if (mProCheckoutBusy) return;
  mProCheckoutBusy = true;
  render();
  const result = await mAccount.checkout(mProPlanChoice);
  if (result.ok) {
    location.assign(result.data.redirectUrl);
    return;
  }
  mProCheckoutBusy = false;
  render();
  toast(result.error);
}

// Coming back from the payment page: /app/?payment=paid&order=ord_…
const mPaymentReturn = (() => {
  const params = new URLSearchParams(location.search);
  const status = params.get('payment');
  if (!status) return null;
  history.replaceState(null, '', location.pathname + location.hash);
  return { status, order: params.get('order') || '' };
})();
let mPaymentReturnHandled = false;

async function mHandlePaymentReturn() {
  if (!mPaymentReturn || mPaymentReturnHandled || !mAccount) return;
  const state = mAccount.state();
  if (state.status === 'checking') return;
  mPaymentReturnHandled = true;
  if (mPaymentReturn.status === 'cancelled') {
    toast('Payment was not completed. Nothing was charged.');
  } else {
    const result = await mAccount.orderStatus(mPaymentReturn.order);
    const paid = result.ok && result.data.order?.status === 'paid';
    toast(
      paid
        ? `Payment received. Lockin Pro is on until ${new Date(result.data.plan.expiresAt).toLocaleDateString()}.`
        : 'We are still confirming your payment. Pro turns on as soon as it arrives.',
    );
  }
  if (page !== 'Setup') go('Membership');
}

function mCheckoutBlock() {
  const state = mAccount ? mAccount.state() : { status: 'unavailable', payments: null };
  if (mPlan.country !== 'PK') {
    return `<div class="morrow-plan m-checkout"><div class="eyetag">CHECKOUT</div><p>Card checkout in US dollars opens soon. Nothing has been charged.</p></div>`;
  }
  const profile = state.status === 'signed-in' ? state.profile : null;
  const discount = !!profile?.referralDiscountAvailable;
  const quote = mPlan.quotePrepaid(mProPlanChoice, { referralDiscount: discount });
  const proUntil = profile?.plan?.tier === 'pro' ? profile.plan.expiresAt : '';
  const options = mPlan.PREPAID_PLANS.map((plan) => {
    const on = plan.id === mProPlanChoice;
    const perMonth =
      plan.months > 1
        ? `<small>${mEsc(mPlan.formatPkr(Math.round(plan.amount / plan.months)))} a month</small>`
        : '<small>Try it</small>';
    return `<button class="m-plan-option${on ? ' is-on' : ''}" role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}" data-plan-id="${plan.id}" onclick="mProChoose('${plan.id}')"><span>${mEsc(plan.label)}</span><strong>${mEsc(mPlan.formatPkr(plan.amount))}</strong>${perMonth}${plan.save ? `<em>${mEsc(plan.save)}</em>` : ''}</button>`;
  }).join('');
  const sandbox = state.payments?.provider === 'sandbox';
  const ways = sandbox ? 'test checkout, no real money' : 'JazzCash, Easypaisa or card';
  let action;
  if (!state.payments) {
    action = `<button class="primary-wide m-pro-cta" disabled>Pay ${mEsc(mPlan.formatPkr(quote.total))}</button><p class="morrow-footnote">Payments open soon. Nothing has been charged.</p>`;
  } else if (!profile) {
    action = `<button class="primary-wide m-pro-cta" onclick="go('Account')">Sign in to pay</button><p class="morrow-footnote">Pro is saved to your account, so it follows you to every device.</p>`;
  } else {
    action = `<button class="primary-wide m-pro-cta" ${mProCheckoutBusy ? 'disabled' : ''} onclick="mProCheckout()">${mProCheckoutBusy ? 'Opening the payment page…' : `Pay ${mEsc(mPlan.formatPkr(quote.total))} · ${ways}`}</button>
      <p class="morrow-footnote">One payment for ${quote.days} days of Pro${proUntil ? ', added after your current time' : ''}. Nothing renews automatically.</p>`;
  }
  const referral = discount
    ? `<p class="m-account-ok">Referral discount: −${mEsc(mPlan.formatPkr(quote.discount))} on this payment.</p>`
    : '';
  return `<div class="morrow-plan m-checkout"><div class="eyetag">${proUntil ? 'ADD MORE TIME' : 'CHOOSE YOUR PLAN'}</div>
    <div class="m-plan-options" role="radiogroup" aria-label="How long would you like Pro?" onkeydown="mProPlanKey(event)">${options}</div>${referral}${action}</div>`;
}

function mProPlanKey(event) {
  const ids = mPlan.PREPAID_PLANS.map((plan) => plan.id);
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  mProChoose(ids[(ids.indexOf(mProPlanChoice) + step + ids.length) % ids.length]);
}

function mProTogglePreview() {
  if (!mPlan.previewAllowed) return;
  const on = !mPlan.isPro();
  mPlan.setPreview(on);
  toast(on ? 'Pro preview on (this device only)' : 'Back to Free');
  render();
}

function mProSaveReferral() {
  const input = document.getElementById('mReferralInput');
  const result = mPlan.saveReferralCode(input ? input.value : '');
  if (!result.ok) {
    toast(
      result.reason === 'empty'
        ? 'Type the code your friend shared'
        : 'That code does not look right. It looks like LOCKIN-7KQ2XD.',
    );
    return;
  }
  toast('Referral code saved');
  render();
}

function mProClearReferral() {
  mPlan.clearReferralCode();
  toast('Referral code removed');
  render();
}

function mReferralBlock() {
  const plan = mPlan.read();
  const saved = plan.referralCode
    ? `<div class="m-referral-saved" role="status"><span class="eyetag">CODE SAVED</span><strong>${mEsc(plan.referralCode)}</strong><p>Your first month of Pro is discounted when you upgrade.</p><button class="toggle" onclick="mProClearReferral()">Remove code</button></div>`
    : `<label class="small" for="mReferralInput">Referral code</label><div class="m-referral-row"><input class="morrow-field" id="mReferralInput" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="LOCKIN-7KQ2XD" onkeydown="if (event.key === 'Enter') mProSaveReferral()"><button class="toggle" onclick="mProSaveReferral()">Apply</button></div>`;
  return `<div class="morrow-plan m-referral"><div class="eyetag">HAVE A REFERRAL CODE?</div><h3>Get your first month discounted</h3><p>A friend who uses Lockin can share their code with you.</p>${saved}</div>`;
}

function mMembershipHTML() {
  const pro = mPlan.isPro();
  const plan = mPlan.read();
  const status = pro
    ? `<div class="m-pro-status"><span class="eyetag">YOUR PLAN</span><strong>Lockin Pro${plan.source === 'preview' ? ' · preview on this device' : plan.expiresAt ? ' · until ' + mEsc(new Date(plan.expiresAt).toLocaleDateString()) : ''}</strong></div>`
    : `<div class="m-pro-status"><span class="eyetag">YOUR PLAN</span><strong>Free</strong></div>`;
  const preview = mPlan.previewAllowed
    ? `<button class="toggle m-pro-preview" onclick="mProTogglePreview()">${pro ? 'Developer: switch back to Free' : 'Developer: preview Pro on this device'}</button>`
    : '';
  return mPage(
    'Lockin Pro',
    'Everything Lockin can do, for less than a cup of tea a month.',
    `${status}
    <div class="morrow-plan m-pro-hero"><div class="eyetag">LOCKIN PRO</div><p class="m-pro-big">${mEsc(mPlan.price.label)}<span>/ ${mEsc(mPlan.BILLING_PERIOD)}</span></p><p>Unlimited tasks, every focus rhythm and sound, the 30-lesson course, Daily Lift, planners, routines and history.</p></div>
    ${pro ? '' : mTrialBlock()}
    <div class="m-pro-why"><div class="eyetag">WHY PEOPLE GO PRO</div>
      <div class="m-pro-why-grid">
        <div><b>🎧 A coach that talks you through it</b><span>30 spoken lessons, animated video lessons and daily mini-reels, read aloud in a natural voice with captions.</span></div>
        <div><b>🎮 Warm-ups that feel like play</b><span>Five quick focus games to get moving before a task, with personal bests to beat.</span></div>
        <div><b>⏱ Time you can feel</b><span>Every focus rhythm, time checks at halfway and the last minutes, sounds and Focus Lock.</span></div>
        <div><b>🧩 Big tasks made small</b><span>The make-it-smaller planner, projects and unlimited tasks, so nothing has to live in your head.</span></div>
        <div><b>🌙 Days with a shape</b><span>Next-day planner, routines, a sleep wind-down and your focus history, without streaks or guilt.</span></div>
      </div></div>
    ${plan.source === 'preview' ? '' : mCheckoutBlock()}
    <div class="m-pro-compare">
      <div class="morrow-plan"><div class="eyetag">FREE</div><ul class="m-pro-list"><li>Quick capture</li><li>2 focus games and the first video lesson</li><li>Up to ${mPlan.FREE_LIMITS.openTasks} open tasks</li><li>15-minute focus timer</li><li>${mPlan.FREE_LIMITS.medicationReminders} medication reminder</li></ul></div>
      <div class="morrow-plan m-pro-col"><div class="eyetag">PRO</div><ul class="m-pro-list"><li>Unlimited tasks and projects</li><li>All focus rhythms, sounds, voice and Focus Lock</li><li>Course, video lessons, Daily Lift and planner</li><li>All five focus games</li><li>Routines, sleep, circle and history</li><li>Visual atmospheres</li></ul></div>
    </div>
    <div class="morrow-banner"><strong>Always free, for everyone</strong><p>Care & Safety, helplines, your settings for comfort and accessibility, and exporting all of your data never need Pro.</p></div>
    ${pro || mAccount?.state().status === 'signed-in' ? '' : mReferralBlock()}
    <button class="toggle m-pro-account" onclick="go('Account')">${mAccount?.state().status === 'signed-in' ? 'Your account' : 'Sign in or create an account'}</button>
    ${preview}`,
  );
}

const mAccount = window.MorrowAccount;
let mAccountBusy = false;
let mAccountMessage = '';
let mAccountReauth = false;

function mAccountField(id) {
  return document.getElementById(id)?.value || '';
}

async function mAccountRun(task) {
  if (mAccountBusy || !mAccount) return;
  mAccountBusy = true;
  mAccountMessage = '';
  render();
  try {
    const result = await task();
    if (result && !result.ok) mAccountMessage = result.error;
  } finally {
    mAccountBusy = false;
    render();
  }
}

// Sign-in goes to Google and comes back; a typed or saved referral code rides along for new accounts.
function mAccountGoogle() {
  if (!mAccount) return;
  const typed = mAccountField('mAccountReferral').trim();
  if (typed && !mPlan.normalizeReferralCode(typed).ok) {
    mAccountMessage = 'That referral code does not look right. It looks like LOCKIN-7KQ2XD.';
    render();
    return;
  }
  mBeginSignIn(typed || mPlan.read().referralCode);
}

// Web: off to Google. Downloadable apps: the browser opens and the app waits for the code.
function mBeginSignIn(referralCode) {
  const pending = mAccount.beginSignIn(referralCode);
  if (!pending) return;
  Promise.resolve(pending)
    .then((link) => {
      if (link?.code) mShowAppSignIn(link.code);
    })
    .catch(() => toast('Sign-in could not start. Check your internet connection and try again.'));
}
function mShowAppSignIn(code) {
  const modal = document.getElementById('proModal');
  const sheet = document.getElementById('proSheet');
  if (!modal || !sheet) return;
  sheet.innerHTML = `<div class="row"><b id="proHeading">Finish in your browser</b><button class="circle" aria-label="Close" onclick="mProClose()">×</button></div>
    <p class="m-pro-lead">We opened Lockin in your web browser. Sign in with Google there and approve this code:</p>
    <p class="m-link-code" aria-label="Your code">${mEsc(code)}</p>
    <p class="m-trial-note">This app signs in by itself once you approve. The code works for 10 minutes.</p>
    <button class="toggle m-pro-later" onclick="mProClose()">Close</button>`;
  modal.setAttribute('aria-hidden', 'false');
  modal.classList.add('show');
}
window.addEventListener('lockin:app-signed-in', () => {
  mProClose();
  toast('Signed in');
  go('Account');
  mTrialAfterSignIn();
});

// A downloadable app asked this browser to approve its code: /app/?link=ABCD-2345
const M_LINK_KEY = 'lockin:link-code';
(() => {
  const params = new URLSearchParams(location.search);
  const code = params.get('link');
  if (!code) return;
  params.delete('link');
  const rest = params.toString();
  history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
  if (/^[A-Za-z2-9]{4}-?[A-Za-z2-9]{4}$/.test(code)) {
    try {
      sessionStorage.setItem(M_LINK_KEY, code.toUpperCase());
    } catch (e) {}
  }
})();
function mHandleLinkRequest() {
  if (!mAccount || mHandleLinkRequest.shown) return;
  let code = '';
  try {
    code = sessionStorage.getItem(M_LINK_KEY) || '';
  } catch (e) {}
  if (!code) return;
  const state = mAccount.state();
  if (state.status === 'checking') return;
  mHandleLinkRequest.shown = true;
  if (state.status !== 'signed-in') {
    if (page !== 'Setup') go('Account');
    toast('Sign in with Google to finish signing in your Lockin app.');
    mHandleLinkRequest.shown = false; // ask again after sign-in
    return;
  }
  const modal = document.getElementById('proModal');
  const sheet = document.getElementById('proSheet');
  if (!modal || !sheet) return;
  sheet.innerHTML = `<div class="row"><b id="proHeading">Sign in your Lockin app?</b><button class="circle" aria-label="Close" onclick="mLinkCancel()">×</button></div>
    <p class="m-pro-lead">Only continue if this exact code is showing in Lockin on your own computer or phone:</p>
    <p class="m-link-code">${mEsc(code)}</p>
    <p class="m-trial-note">It will be signed in as ${mEsc(state.profile?.email || 'you')}.</p>
    <button class="primary-wide m-pro-cta" onclick="mLinkApprove()">Yes, sign in my app</button>
    <button class="toggle m-pro-later" onclick="mLinkCancel()">No, cancel</button>`;
  modal.setAttribute('aria-hidden', 'false');
  modal.classList.add('show');
  setTimeout(() => sheet.querySelector('.m-pro-cta')?.focus(), 60);
}
function mLinkForget() {
  try {
    sessionStorage.removeItem(M_LINK_KEY);
  } catch (e) {}
}
function mLinkCancel() {
  mLinkForget();
  mProClose();
  toast('Cancelled. Your app was not signed in.');
}
async function mLinkApprove() {
  let code = '';
  try {
    code = sessionStorage.getItem(M_LINK_KEY) || '';
  } catch (e) {}
  mLinkForget();
  mProClose();
  const result = await mAccount.approveLink(code);
  toast(
    result.ok
      ? 'Done. Your Lockin app is signed in. You can go back to it.'
      : result.error || 'That code did not work.',
  );
}

// Back from Google: /app/?signin=ok
const mSignInReturn = (() => {
  const params = new URLSearchParams(location.search);
  const status = params.get('signin');
  if (!status) return null;
  params.delete('signin');
  const rest = params.toString();
  history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
  return status;
})();

function mHandleSignInReturn() {
  if (!mSignInReturn || mHandleSignInReturn.done || !mAccount) return;
  if (mAccount.state().status === 'checking') return;
  mHandleSignInReturn.done = true;
  const messages = {
    ok: 'Signed in',
    'ok-referral-unknown': 'Signed in. That referral code was not found, so no discount was added.',
    cancelled: 'Sign-in was cancelled.',
    expired: 'That sign-in took too long. Please try again.',
    failed: 'Google sign-in did not complete. Please try again.',
    unavailable: 'Sign-in is not available right now.',
  };
  if (mSignInReturn.startsWith('ok')) {
    mPlan.clearReferralCode(); // the server has it now (or said it was unknown)
    mAccountReauth = false;
  }
  toast(messages[mSignInReturn] || 'Sign-in did not complete.');
  if (page !== 'Setup') go('Account');
  if (mSignInReturn.startsWith('ok')) mTrialAfterSignIn();
}

function mAccountSignOut() {
  mAccountRun(async () => {
    const result = await mAccount.signOut();
    if (result.ok) toast('Signed out');
    return result;
  });
}

function mAccountDelete() {
  if (!confirm('Delete your Zarvora Lockin account? Your tasks on this device stay here.')) return;
  mAccountRun(async () => {
    const result = await mAccount.deleteAccount();
    if (result.ok) toast('Your account was deleted');
    mAccountReauth = !result.ok && !!result.data?.reauth;
    return result;
  });
}

function mAccountCopyCode() {
  const code = mAccount?.state().profile?.referralCode;
  if (!code) return;
  navigator.clipboard?.writeText(code).then(
    () => toast('Referral code copied'),
    () => toast(code),
  );
}

window.addEventListener('morrow:account', () => {
  if (['Account', 'Membership', 'More', 'Settings'].includes(page)) render();
  mHandlePaymentReturn();
  mHandleSignInReturn();
  mHandleLinkRequest();
});
setTimeout(() => {
  mHandlePaymentReturn();
  mHandleSignInReturn();
  mHandleLinkRequest();
}, 0);

function mAccountNote() {
  return mAccountMessage ? `<p class="m-account-error" role="alert">${mEsc(mAccountMessage)}</p>` : '';
}

function mAccountSignedInHTML(profile) {
  const plan = profile.plan || {};
  const planLine =
    plan.tier === 'pro' ? `Lockin Pro until ${mEsc(new Date(plan.expiresAt).toLocaleDateString())}` : 'Free plan';
  const referral = profile.referred
    ? `<p class="m-account-ok">${profile.referralDiscountAvailable ? 'Referral applied: your first month of Pro is discounted.' : 'Your referral discount has been used.'}</p>`
    : '';
  return `<div class="morrow-plan m-account"><div class="eyetag">SIGNED IN</div><h3>${mEsc(profile.email)}</h3><p>${planLine}</p>${referral}
      <div class="m-account-actions"><button class="toggle" onclick="go('Membership')">Your plan</button><button class="toggle" ${mAccountBusy ? 'disabled' : ''} onclick="mAccountSignOut()">Sign out</button></div>${mAccountNote()}</div>
    <div class="morrow-plan"><div class="eyetag">INVITE FRIENDS</div><h3>Your referral code</h3><p class="m-referral-mine">${mEsc(profile.referralCode)}</p><p>Friends who use it when they create an account get their first month of Pro discounted.</p><button class="toggle" onclick="mAccountCopyCode()">Copy code</button></div>
    <details class="morrow-plan m-account-danger" ${mAccountReauth ? 'open' : ''}><summary>Delete my account</summary><p>This deletes your email, plan and referral details from our server. Tasks saved on this device stay here.</p>${mAccountReauth ? `${mAccountNote()}<button class="primary-wide" onclick="mAccountGoogle()">Sign in again with Google</button>` : `<button class="toggle" ${mAccountBusy ? 'disabled' : ''} onclick="mAccountDelete()">Delete account</button>`}</details>`;
}

function mAccountSignedOutHTML(available) {
  const off = available ? '' : 'disabled';
  const saved = mPlan.read().referralCode;
  const note = available
    ? 'Lockin works without an account. You only need one for Pro and to use it on more than one device.'
    : 'Sign-in is not available right now. Lockin still works fully on this device.';
  return `<div class="morrow-plan m-account"><div class="eyetag">SIGN IN OR CREATE AN ACCOUNT</div><h3>Keep Pro on all your devices</h3><p>${note}</p>
      <label class="small" for="mAccountReferral">Referral code <span>(optional, for new accounts)</span></label><input class="morrow-field m-referral-input" id="mAccountReferral" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="LOCKIN-7KQ2XD" value="${mEsc(saved)}" ${off}>
      <button class="primary-wide m-google-button" ${off} onclick="mAccountGoogle()"><span class="m-google-mark" aria-hidden="true">G</span>Continue with Google</button>
      ${mAccountNote()}<p class="morrow-footnote">Google tells us only your email address. We store your email, plan and referral details, never a password. Your tasks stay on this device.</p></div>`;
}

function mAccountHTML() {
  const state = mAccount ? mAccount.state() : { status: 'unavailable', profile: null };
  const body =
    state.status === 'signed-in' && state.profile
      ? mAccountSignedInHTML(state.profile)
      : state.status === 'checking'
        ? '<div class="morrow-plan m-account"><p role="status">Checking your account…</p></div>'
        : mAccountSignedOutHTML(state.status === 'signed-out' && state.signIn);
  return mPage(
    'Your account',
    state.status === 'signed-in' ? 'Your Zarvora Lockin account.' : 'Sign in to keep Pro on every device.',
    `${body}<button class="toggle m-pro-account" onclick="go('Membership')">See Lockin Pro</button>`,
  );
}

// ---- Free Pro week (once per Google account, decided by the server) -----------------
const M_TRIAL_AFTER_SIGNIN = 'lockin:trial-after-signin';
function mTrialDays() {
  return mAccount?.state().profile?.trialDays || 7;
}
function mTrialAvailable() {
  if (!mPlan || mPlan.isPro() || !mAccount) return false;
  const state = mAccount.state();
  if (!state.signIn && state.status !== 'signed-in') return false; // no account server here
  return state.status === 'signed-in' ? state.profile?.trialAvailable !== false : true;
}
function mTrialBlock() {
  if (!mTrialAvailable()) return '';
  const signedIn = mAccount.state().status === 'signed-in';
  return `<div class="m-trial"><div class="eyetag">START HERE</div><h3>Try everything free for ${mTrialDays()} days</h3><p>Every lesson, voice, rhythm and planner. No card needed, and nothing is charged when the week ends. Your tasks stay yours either way.</p><button class="primary-wide" onclick="mProStartTrial()">${signedIn ? `Start my free ${mTrialDays()} days` : `Sign in with Google and start free`}</button></div>`;
}
function mProStartTrial() {
  if (!mAccount) return;
  if (mAccount.state().status !== 'signed-in') {
    try {
      sessionStorage.setItem(M_TRIAL_AFTER_SIGNIN, '1');
    } catch (e) {}
    mBeginSignIn(mPlan.read().referralCode || '');
    return;
  }
  mAccountRun(async () => {
    const result = await mAccount.startTrial();
    if (result.ok) {
      toast(
        `Your free Pro week has started. Everything is unlocked until ${new Date(result.data.plan.expiresAt).toLocaleDateString()}.`,
      );
      go('Membership');
    } else toast(result.error || 'The free week could not start. Please try again.');
    return result;
  });
}
function mTrialAfterSignIn() {
  let wanted = false;
  try {
    wanted = sessionStorage.getItem(M_TRIAL_AFTER_SIGNIN) === '1';
    sessionStorage.removeItem(M_TRIAL_AFTER_SIGNIN);
  } catch (e) {}
  if (wanted && mTrialAvailable()) mProStartTrial();
  else if (wanted && mAccount?.state().profile?.trialAvailable === false && !mPlan.isPro())
    toast('Your free week was already used on this Google account. Pro is Rs 230 a month.');
}
