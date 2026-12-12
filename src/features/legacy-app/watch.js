// ---- Watch companion -------------------------------------------------------------------------
// 1. Wrist alerts: system notifications (with vibration) when a block ends, a reset ends and at time
//    checks. Phones mirror these to Apple Watch and Wear OS, so the wrist taps without a native app.
// 2. Watch mode: a full-screen, glanceable face (ring, time, next step, big buttons) that also suits
//    very small screens.
// 3. The timer keeps real time when the phone is locked (anchored to the clock, not to ticks).

var mWatch = (() => {
  try {
    return Object.assign({ alerts: false }, JSON.parse(localStorage.getItem('lockin:watch') || '{}'));
  } catch (e) {
    return { alerts: false };
  }
})();
var mWatchMode = false;
var mWallEnd = 0;
var mWallSecs = null; // the value this timer last set; anything else means the time was changed

function mWatchSave() {
  try {
    localStorage.setItem('lockin:watch', JSON.stringify(mWatch));
  } catch (e) {}
}
function mWatchCanNotify() {
  return typeof Notification === 'function';
}
function mWatchAlertsOn() {
  return !!(mWatch.alerts && mWatchCanNotify() && Notification.permission === 'granted');
}
async function mWatchNotify(title, body, tag = 'lockin-focus') {
  if (!mWatchAlertsOn()) return;
  const options = {
    body,
    tag,
    renotify: true,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [180, 90, 180],
    data: { url: '/' },
  };
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
    if (reg) await reg.showNotification(title, options);
    else new Notification(title, options);
  } catch (e) {}
  try {
    navigator.vibrate?.([180, 90, 180]);
  } catch (e) {}
}
async function mWatchToggleAlerts(on) {
  if (!on) {
    mWatch.alerts = false;
    mWatchSave();
    render();
    return;
  }
  if (!mWatchCanNotify()) {
    toast('This browser cannot send alerts. On iPhone, add Lockin to your Home Screen first.');
    render();
    return;
  }
  const permission =
    Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
  mWatch.alerts = permission === 'granted';
  mWatchSave();
  if (permission === 'denied') toast('Alerts are blocked. Allow notifications for Lockin in your settings.');
  else if (mWatch.alerts)
    mWatchNotify('Wrist alerts are on', 'Lockin will tap you when a focus block or reset ends.', 'lockin-test');
  render();
}
function mWatchTest() {
  if (!mWatchAlertsOn()) return mWatchToggleAlerts(true);
  mWatchNotify('Test from Lockin', 'This is how a focus alert feels on your wrist.', 'lockin-test');
  toast('Test alert sent');
}

// Real-time timer + alerts on the moments that matter.
const mWatchBaseTick = tick;
tick = function () {
  const wasRunning = running;
  const wasBreak = mIsBreak;
  if (running) {
    const now = Date.now();
    if (!mWallEnd || secs !== mWallSecs)
      mWallEnd = now + secs * 1000; // started, or time was changed
    else {
      const left = Math.ceil((mWallEnd - now) / 1000);
      secs = left <= 0 ? 0 : left + 1; // catch up after the phone slept (the base tick takes one off)
    }
  }
  mWatchBaseTick();
  if (running) mWallSecs = secs;
  else {
    mWallEnd = 0;
    mWallSecs = null;
  }
  if (wasRunning && !running && secs <= 0) {
    if (wasBreak) mWatchNotify('Reset finished', 'Ready for one more small step?', 'lockin-focus');
    else mWatchNotify('Focus block complete', 'Nice work. Take a gentle break.', 'lockin-focus');
  } else if (running && !wasBreak && mTimeChecks) {
    const cue = window.MorrowTimeChecks.timeCheckFor((Number(selectedMinutes) || 0) * 60, secs);
    if (cue) mWatchNotify('Lockin time check', cue.text, 'lockin-check');
  }
  mWatchPaint();
};
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && running) tick(); // jump to the true time at once
});

function mWatchProgress() {
  const total = Math.max(1, (Number(selectedMinutes) || 15) * 60);
  return Math.max(0, Math.min(1, 1 - Math.max(0, secs) / total));
}
function mWatchTask() {
  const t = typeof mFocusTask === 'function' ? mFocusTask() : tasks.find((x) => !done.has(x.id));
  return t ? t.name : 'You’re all caught up';
}
function mWatchFaceHTML() {
  const r = 46;
  const c = 2 * Math.PI * r;
  const label = mIsBreak ? 'RESET' : running ? 'FOCUSING' : secs <= 0 ? 'DONE' : 'READY';
  return `<div class="m-watch-face" role="group" aria-label="Watch face">
    <svg class="m-watch-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}" class="m-watch-track"/><circle cx="50" cy="50" r="${r}" class="m-watch-fill" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - mWatchProgress())).toFixed(1)}"/></svg>
    <div class="m-watch-inner">
      <div class="m-watch-label">${label}</div>
      <div class="m-watch-time" id="mWatchTime" role="timer" aria-live="off">${timeFmt()}</div>
      <div class="m-watch-task">${mEsc(mWatchTask())}</div>
    </div>
  </div>
  <div class="m-watch-actions">
    <button class="m-watch-btn primary" onclick="toggleTimer()" aria-label="${running ? 'Pause' : 'Start'} focus">${running ? 'Pause' : 'Start'}</button>
    <button class="m-watch-btn" onclick="completeNextTask()" aria-label="Mark this step done">${mIcon('check')}</button>
    <button class="m-watch-btn" onclick="mWatchAddFive()" aria-label="Add five minutes">+5</button>
  </div>`;
}
function mWatchPaint() {
  const t = document.getElementById('mWatchTime');
  if (t) t.textContent = timeFmt();
  const fill = document.querySelector('.m-watch-fill');
  if (fill) {
    const c = 2 * Math.PI * 46;
    fill.setAttribute('stroke-dashoffset', (c * (1 - mWatchProgress())).toFixed(1));
  }
}
function mWatchAddFive() {
  secs += 300;
  selectedMinutes = (Number(selectedMinutes) || 0) + 5;
  persist();
  render();
}
function mWatchEnter() {
  mWatchMode = true;
  document.body.classList.add('m-watchmode');
  go('Watch');
}
function mWatchExit() {
  mWatchMode = false;
  document.body.classList.remove('m-watchmode');
  go('Home');
}

function mWatchScreenHTML() {
  if (mWatchMode)
    return `<div class="m-watch-full">${mWatchFaceHTML()}<button class="m-watch-exit" onclick="mWatchExit()">Exit watch mode</button></div>`;
  const can = mWatchCanNotify();
  const on = mWatchAlertsOn();
  const blocked = can && Notification.permission === 'denied';
  return `${header('Watch companion', 'Your timer and next step, at a glance and on your wrist.')}
  <div class="m-watch-stage">${mWatchFaceHTML()}</div>
  <button class="primary-wide m-watch-open" onclick="mWatchEnter()">${mIcon('watch')} Open watch mode</button>
  <div class="card m-watch-card">
    <div class="med-row"><div style="flex:1"><div class="taskname">Wrist alerts</div><div class="meta">A tap when a block or reset ends, and at your time checks.</div></div>
    <button class="m-switch" role="switch" aria-checked="${on}" aria-label="Wrist alerts" onclick="mWatchToggleAlerts(${!on})"><span class="m-switch-knob"></span></button></div>
    ${blocked ? '<p class="meta m-watch-warn">Notifications are blocked for Lockin. Allow them in your browser or phone settings, then switch this on.</p>' : ''}
    ${!can ? '<p class="meta m-watch-warn">On iPhone, add Lockin to your Home Screen (Share → Add to Home Screen) to allow alerts.</p>' : ''}
    <button class="toggle m-watch-test" onclick="mWatchTest()">Send a test alert</button>
  </div>
  <div class="card m-watch-card">
    <div class="taskname">Get it on your watch</div>
    <ol class="m-watch-steps">
      <li><strong>Apple Watch:</strong> add Lockin to your iPhone Home Screen, switch on wrist alerts, then in the Watch app → Notifications, mirror Lockin.</li>
      <li><strong>Wear OS and Galaxy Watch:</strong> switch on wrist alerts; in your watch app's notification settings, allow your browser or the Lockin app.</li>
      <li><strong>Any small screen:</strong> open Lockin and tap <em>Open watch mode</em> for the big, simple face.</li>
    </ol>
    <p class="morrow-footnote">Native Apple Watch and Wear OS apps are on our roadmap. Alerts work today, and the timer keeps true time even while your phone is locked.</p>
  </div>`;
}

const mWatchBaseRender = render;
render = function () {
  mWatchBaseRender();
  if (page !== 'Watch') {
    if (mWatchMode) {
      mWatchMode = false;
      document.body.classList.remove('m-watchmode');
    }
    return;
  }
  const c = document.getElementById('content');
  if (c) c.innerHTML = mWatchScreenHTML();
};

// Very small screens (a watch browser) open straight into watch mode.
if (window.innerWidth <= 320 && window.innerHeight <= 400) setTimeout(mWatchEnter, 0);
