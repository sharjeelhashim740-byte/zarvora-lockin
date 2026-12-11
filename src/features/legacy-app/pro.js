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
      <li>30-lesson course, Daily Lift and the make-it-smaller planner</li>
      <li>Next-day planner, routines, sleep rhythm and focus history</li>
    </ul>
    <p class="m-pro-price"><strong>${mEsc(mPlan.priceLine)}</strong><span>Cancel anytime</span></p>
    <button class="primary-wide m-pro-cta" onclick="mProClose(); go('Membership')">See Lockin Pro</button>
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
function mProCheckout() {
  toast('Payments open soon. Nothing has been charged.');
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
    ? `<div class="m-pro-status"><span class="eyetag">YOUR PLAN</span><strong>Lockin Pro${plan.source === 'preview' ? ' · preview on this device' : ''}</strong></div>`
    : `<div class="m-pro-status"><span class="eyetag">YOUR PLAN</span><strong>Free</strong></div>`;
  const preview = mPlan.previewAllowed
    ? `<button class="toggle m-pro-preview" onclick="mProTogglePreview()">${pro ? 'Developer: switch back to Free' : 'Developer: preview Pro on this device'}</button>`
    : '';
  return mPage(
    'Lockin Pro',
    'Everything Lockin can do, for less than a cup of tea a month.',
    `${status}
    <div class="morrow-plan m-pro-hero"><div class="eyetag">LOCKIN PRO</div><p class="m-pro-big">${mEsc(mPlan.price.label)}<span>/ ${mEsc(mPlan.BILLING_PERIOD)}</span></p><p>Unlimited tasks, every focus rhythm and sound, the 30-lesson course, Daily Lift, planners, routines and history.</p>${pro ? '' : `<button class="primary-wide m-pro-cta" onclick="mProCheckout()">Go Pro · ${mEsc(mPlan.priceLine)}</button><p class="morrow-footnote">Payments are opening soon. You will not be charged today. Cancel anytime once billing starts.</p>`}</div>
    <div class="m-pro-compare">
      <div class="morrow-plan"><div class="eyetag">FREE</div><ul class="m-pro-list"><li>Quick capture</li><li>Up to ${mPlan.FREE_LIMITS.openTasks} open tasks</li><li>15-minute focus timer</li><li>${mPlan.FREE_LIMITS.medicationReminders} medication reminder</li></ul></div>
      <div class="morrow-plan m-pro-col"><div class="eyetag">PRO</div><ul class="m-pro-list"><li>Unlimited tasks and projects</li><li>All focus rhythms, sounds, voice and Focus Lock</li><li>Course, Daily Lift and planner</li><li>Routines, sleep, circle and history</li><li>Visual atmospheres</li></ul></div>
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
let mAccountEmailDraft = '';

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

function mAccountSignIn() {
  const email = mAccountField('mAccountEmail');
  mAccountEmailDraft = email;
  const password = mAccountField('mAccountPassword');
  mAccountRun(async () => {
    const result = await mAccount.signIn(email, password);
    if (result.ok) toast('Signed in');
    return result;
  });
}

function mAccountSignUp() {
  const email = mAccountField('mAccountEmail');
  mAccountEmailDraft = email;
  const password = mAccountField('mAccountPassword');
  const typed = mAccountField('mAccountReferral').trim();
  if (typed && !mPlan.normalizeReferralCode(typed).ok) {
    mAccountMessage = 'That referral code does not look right. It looks like LOCKIN-7KQ2XD.';
    render();
    return;
  }
  const code = typed || mPlan.read().referralCode;
  mAccountRun(async () => {
    const result = await mAccount.signUp(email, password, code);
    if (result.ok) {
      if (code) mPlan.clearReferralCode();
      toast('Your account is ready');
    }
    return result;
  });
}

function mAccountSignOut() {
  mAccountRun(async () => {
    const result = await mAccount.signOut();
    if (result.ok) toast('Signed out');
    return result;
  });
}

function mAccountDelete() {
  const password = mAccountField('mAccountDeletePassword');
  if (!password) {
    mAccountMessage = 'Type your password to delete your account.';
    render();
    return;
  }
  if (!confirm('Delete your Zarvora Lockin account? Your tasks on this device stay here.')) return;
  mAccountRun(async () => {
    const result = await mAccount.deleteAccount(password);
    if (result.ok) toast('Your account was deleted');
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
});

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
    <details class="morrow-plan m-account-danger"><summary>Delete my account</summary><p>This deletes your email, plan and referral details from our server. Tasks saved on this device stay here.</p><label class="small" for="mAccountDeletePassword">Password</label><input class="morrow-field" id="mAccountDeletePassword" type="password" autocomplete="current-password"><button class="toggle" ${mAccountBusy ? 'disabled' : ''} onclick="mAccountDelete()">Delete account</button></details>`;
}

function mAccountSignedOutHTML(available) {
  const off = available ? '' : 'disabled';
  const busy = mAccountBusy ? 'disabled' : '';
  const saved = mPlan.read().referralCode;
  const note = available
    ? 'Lockin works without an account. You only need one for Pro and to use it on more than one device.'
    : 'Sign-in is not available right now. Lockin still works fully on this device.';
  return `<div class="morrow-plan m-account"><div class="eyetag">SIGN IN OR CREATE AN ACCOUNT</div><h3>Keep Pro on all your devices</h3><p>${note}</p>
      <label class="small" for="mAccountEmail">Email</label><input class="morrow-field" id="mAccountEmail" type="email" autocomplete="email" maxlength="254" placeholder="you@example.com" value="${mEsc(mAccountEmailDraft)}" ${off}>
      <label class="small" for="mAccountPassword">Password · at least 8 characters</label><input class="morrow-field" id="mAccountPassword" type="password" autocomplete="current-password" maxlength="200" ${off}>
      <label class="small" for="mAccountReferral">Referral code <span>(optional, for new accounts)</span></label><input class="morrow-field m-referral-input" id="mAccountReferral" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="LOCKIN-7KQ2XD" value="${mEsc(saved)}" ${off}>
      <div class="m-account-actions"><button class="primary-wide" ${off} ${busy} onclick="mAccountSignIn()">Sign in</button><button class="toggle" ${off} ${busy} onclick="mAccountSignUp()">Create account</button></div>
      ${mAccountNote()}<p class="morrow-footnote">We only store your email, a protected version of your password, your plan and referral details. Your tasks stay on this device.</p></div>`;
}

function mAccountHTML() {
  const state = mAccount ? mAccount.state() : { status: 'unavailable', profile: null };
  const body =
    state.status === 'signed-in' && state.profile
      ? mAccountSignedInHTML(state.profile)
      : state.status === 'checking'
        ? '<div class="morrow-plan m-account"><p role="status">Checking your account…</p></div>'
        : mAccountSignedOutHTML(state.status === 'signed-out');
  return mPage(
    'Your account',
    state.status === 'signed-in' ? 'Your Zarvora Lockin account.' : 'Sign in to keep Pro on every device.',
    `${body}<button class="toggle m-pro-account" onclick="go('Membership')">See Lockin Pro</button>`,
  );
}
