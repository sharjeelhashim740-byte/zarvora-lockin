// ---- Everyday ADHD tools and psychiatrist care ------------------------------------------------
// Screens: 'Doctors' (psychiatrist appointments), 'Prep' (appointment notes), 'Energy' (energy
// menu), 'TimeCheck' (guess vs real time) and 'Reset' (overwhelm reset). All free: care and
// calming tools are never paywalled. Rules come from window.MorrowTools (tested module).

var mTools = window.MorrowTools;
var CARE_EMAIL = 'zarvora79@gmail.com';
var mToolScreens = ['Doctors', 'Prep', 'Energy', 'TimeCheck', 'Reset'];

function mToolsRead() {
  try {
    return JSON.parse(localStorage.getItem('lockin:tools') || '{}') || {};
  } catch {
    return {};
  }
}
var mToolData = mToolsRead(); // { menu, times, prep, request, resetDump }
function mToolsSave() {
  try {
    localStorage.setItem('lockin:tools', JSON.stringify(mToolData));
  } catch {
    toast('Could not save on this device');
  }
}
function mVal(id) {
  const el = document.getElementById(id);
  return el ? el.value : '';
}
function mCopyText(text, done) {
  if (navigator.clipboard?.writeText)
    navigator.clipboard.writeText(text).then(
      () => toast(done),
      () => toast('Select the text and copy it'),
    );
  else toast('Select the text and copy it');
}

// ------------------------------------------------------------------- home tools and navigation
var mToolLinks = [
  ['focus', 'Focus', 'Focus'],
  ['sparkle', 'AI helper', 'Helper'],
  ['circle', 'Together', 'Together'],
  ['reset', 'Overwhelmed', 'Reset'],
  ['doctor', 'Psychiatrist', 'Doctors'],
  ['menu', 'Energy menu', 'Energy'],
  ['hourglass', 'Time check', 'TimeCheck'],
  ['games', 'Games', 'Games'],
  ['video', 'Lessons', 'Lessons'],
  ['meds', 'Meds', 'Medication'],
];
function mHomeToolsHTML() {
  return `<nav class="m-tools-strip" aria-label="Your tools">${mToolLinks
    .map(
      ([icon, label, route]) =>
        `<button type="button" class="m-tool-chip" onclick="go('${route}')"><span class="m-tool-chip-icon">${mIcon(icon)}</span><span>${label}</span></button>`,
    )
    .join(
      '',
    )}<button type="button" class="m-tool-chip" onclick="go('More')"><span class="m-tool-chip-icon">${mIcon('grid')}</span><span>All tools</span></button></nav>`;
}

renderNav = function () {
  const main = [
    ['Home', 'Home', icon.home],
    ['Search', 'Search', icon.search],
    ['AI', 'Quick Capture', icon.ai],
    ['Tools', 'More', mIcon('grid')],
    ['Tasks', 'Tasks', icon.tasks],
  ];
  const desk = [
    ['Focus', 'Focus', mIcon('focus')],
    ['Lessons', 'Lessons', mIcon('video')],
    ['Games', 'Games', mIcon('games')],
    ['Together', 'Together', mIcon('circle')],
    ['Psychiatrist', 'Doctors', mIcon('doctor')],
    ['Projects', 'Projects', icon.projects],
  ];
  const active = (route) => page === route || (route === 'More' && page === 'More');
  const btn = ([label, route, glyph], extra = '') =>
    `<button type="button" aria-label="${label === 'AI' ? 'Quick Capture' : label}" class="navitem ${active(route) ? 'active' : ''} ${label === 'AI' ? 'ai' : ''} ${extra}" onclick="go('${route}')"><span class="navicon">${glyph}</span>${label === 'AI' ? '' : `<span>${label}</span>`}</button>`;
  document.getElementById('nav').innerHTML =
    main.map((x) => btn(x)).join('') + desk.map((x) => btn(x, 'nav-desk')).join('');
};

// ------------------------------------------------------------------------ psychiatrist care
function mDoctorsHTML() {
  const req = mToolData.request || {};
  const list = mTools.PSYCHIATRISTS;
  const sent = req.sentAt
    ? `<div class="m-care-sent">${mIcon('check')}<div><b>Request ready to send</b><span>Saved on ${mEsc(new Date(req.sentAt).toLocaleDateString())}. If your email didn’t open, copy it below and send it to ${CARE_EMAIL}.</span></div></div>`
    : '';
  const directory = list.length
    ? list
        .map(
          (d) =>
            `<div class="card m-doc-card"><div class="m-doc-avatar">${mEsc(d.name.replace(/^Dr\.?\s*/, '').charAt(0))}</div><div><b>${mEsc(d.name)}</b><span>${mEsc(d.title)} · ${mEsc(d.city)}</span><span>${mEsc(d.modes)} · ${mEsc(d.languages)}</span></div></div>`,
        )
        .join('')
    : `<div class="card m-doc-empty"><div class="m-doc-empty-icon">${mIcon('doctor')}</div><b>Psychiatrists are joining Lockin</b><p>We’re onboarding licensed psychiatrists now. Send a request and our team will match you with one and reply with times and fees.</p></div>`;
  const reasons = mTools.CARE_REASONS.map(
    (r) => `<option ${req.reason === r ? 'selected' : ''}>${mEsc(r)}</option>`,
  ).join('');
  const mode = req.mode || 'online';
  return mPage(
    'Talk to a psychiatrist',
    'Book an appointment with a licensed psychiatrist through Lockin.',
    `<div class="m-care-steps">${[
      ['1', 'Send a request', 'Tell us what you need. Takes a minute.'],
      ['2', 'We match you', 'With a psychiatrist who fits your city, language and needs.'],
      ['3', 'Meet online or in person', 'Bring your Lockin appointment notes.'],
    ]
      .map(([n, t, d]) => `<div class="m-care-step"><span>${n}</span><div><b>${t}</b><p>${d}</p></div></div>`)
      .join('')}</div>
    ${directory}
    ${sent}
    <div class="card morrow-plan morrow-fields m-care-form"><div class="eyetag">APPOINTMENT REQUEST</div>
      <label for="mReqName">Your name</label><input id="mReqName" class="morrow-field" oninput="mCareSave()" maxlength="80" autocomplete="name" value="${mEsc(req.name || mProfile.name || '')}">
      <label for="mReqCity">City</label><input id="mReqCity" class="morrow-field" oninput="mCareSave()" maxlength="80" autocomplete="address-level2" placeholder="e.g. Lahore" value="${mEsc(req.city || '')}">
      <label for="mReqContact">Email or phone</label><input id="mReqContact" class="morrow-field" oninput="mCareSave()" maxlength="80" autocomplete="email" value="${mEsc(req.contact || '')}">
      <label for="mReqReason">What would you like help with?</label><select id="mReqReason" class="morrow-field" onchange="mCareSave()"><option value="">Choose one</option>${reasons}</select>
      <label for="mReqMode">How would you like to meet?</label><select id="mReqMode" class="morrow-field" onchange="mCareSave()"><option value="online" ${mode === 'online' ? 'selected' : ''}>Online</option><option value="in-person" ${mode === 'in-person' ? 'selected' : ''}>In person</option><option value="either" ${mode === 'either' ? 'selected' : ''}>Either</option></select>
      <label for="mReqLang">Preferred language <span class="small">(optional)</span></label><input id="mReqLang" class="morrow-field" oninput="mCareSave()" maxlength="40" placeholder="e.g. Urdu, English" value="${mEsc(req.language || '')}">
      <div id="mReqErrors" class="m-form-errors" role="alert"></div>
      <button class="primary-wide" onclick="mCareSend()">Send my request</button>
      <button class="toggle" onclick="mCareCopy()">Copy request instead</button>
      <p class="morrow-footnote">Your request opens in your own email app, addressed to the Lockin care team. Nothing is sent until you press send there. Psychiatrists make their own clinical decisions; Lockin helps you reach one and prepare.</p>
    </div>
    <button type="button" class="suggestion morrow-action m-wide-action" onclick="go('Prep')"><span class="symbol">${mIcon('notes')}</span><b>Prepare for your appointment</b><span>Write down what matters before you forget. Get a one-page summary to show your doctor.</span></button>
    <div class="morrow-banner m-urgent"><strong>Need help right now?</strong><p>If you might hurt yourself or someone else, contact local emergency services or a crisis line now. An appointment request is not an emergency service.</p><button class="toggle" onclick="go('Care')">Helplines and safety plan</button></div>
    <div class="card m-doc-join"><b>Are you a psychiatrist?</b><p>We’re looking for psychiatrists who understand ADHD to see Lockin members online or in their clinic.</p><a class="toggle" href="mailto:${CARE_EMAIL}?subject=${encodeURIComponent('Joining Lockin as a psychiatrist')}">Join Lockin’s care team</a></div>`,
  );
}
function mCareReadForm() {
  return {
    name: mVal('mReqName'),
    city: mVal('mReqCity'),
    contact: mVal('mReqContact'),
    reason: mVal('mReqReason'),
    mode: mVal('mReqMode'),
    language: mVal('mReqLang'),
  };
}
function mCareSave() {
  mToolData.request = { ...(mToolData.request || {}), ...mCareReadForm() };
  mToolsSave();
}
function mCareCheck() {
  const req = mCareReadForm();
  const errors = mTools.careRequestErrors(req);
  const box = document.getElementById('mReqErrors');
  if (box) box.textContent = errors.join(' · ');
  mToolData.request = { ...(mToolData.request || {}), ...req };
  mToolsSave();
  return errors.length ? null : req;
}
function mCareSend() {
  const req = mCareCheck();
  if (!req) return;
  mToolData.request.sentAt = Date.now();
  mToolsSave();
  const href = `mailto:${CARE_EMAIL}?subject=${encodeURIComponent('Psychiatrist appointment request')}&body=${encodeURIComponent(mTools.careRequestText(req))}`;
  render();
  window.location.href = href;
}
function mCareCopy() {
  const req = mCareCheck();
  if (req) mCopyText(`${mTools.careRequestText(req)}\n\nSend to: ${CARE_EMAIL}`, 'Request copied');
}

// ------------------------------------------------------------------------ appointment prep
var mPrepFields = [
  ['hardest', 'What is hardest right now?', 'e.g. I can’t start assignments until the night before'],
  ['where', 'Where does it affect you?', 'Study, work, home, money, relationships…'],
  ['since', 'Since when? Any examples from childhood?', 'e.g. Teachers said I daydreamed a lot'],
  ['body', 'Sleep, mood and appetite lately', 'e.g. Sleeping 5 hours, anxious on Sundays'],
  ['questions', 'Your questions for the psychiatrist', ''],
];
function mPrepHTML() {
  const notes = mToolData.prep || {};
  const suggested = mTools.PREP_QUESTIONS.map(
    (q) => `<button type="button" class="m-chip" onclick="mPrepAddQuestion(this)">${mEsc(q)}</button>`,
  ).join('');
  return mPage(
    'Appointment notes',
    'ADHD makes it easy to blank in the room. Write it down now; show it on the day.',
    `<div class="card morrow-plan morrow-fields">${mPrepFields
      .map(
        ([key, label, hint]) =>
          `<label for="mPrep_${key}">${label}</label><textarea id="mPrep_${key}" class="morrow-field m-prep-field" maxlength="1200" placeholder="${mEsc(hint)}" oninput="mPrepSave()">${mEsc(notes[key] || '')}</textarea>${key === 'questions' ? `<div class="m-chip-row" aria-label="Suggested questions">${suggested}</div>` : ''}`,
      )
      .join('')}
      <p class="morrow-footnote">Saved only on this device as you type.</p></div>
    <div class="card m-prep-summary"><div class="row"><b>Your one-page summary</b><button class="toggle" onclick="mPrepCopy()">Copy</button></div><pre id="mPrepOut">${mEsc(mPrepText())}</pre></div>
    <button class="primary-wide" onclick="go('Doctors')">Request a psychiatrist appointment</button>`,
  );
}
function mPrepText() {
  return mTools.prepSummary({
    notes: mToolData.prep || {},
    meds: typeof meds !== 'undefined' ? meds : [],
    focusMinutes: weeklyMinutes(),
    timeX: mTools.timeMultiplier(mToolData.times || []),
  });
}
function mPrepSave() {
  const notes = {};
  mPrepFields.forEach(([key]) => (notes[key] = mVal(`mPrep_${key}`)));
  mToolData.prep = notes;
  mToolsSave();
  const out = document.getElementById('mPrepOut');
  if (out) out.textContent = mPrepText();
}
function mPrepAddQuestion(button) {
  const box = document.getElementById('mPrep_questions');
  if (!box) return;
  const q = button.textContent;
  if (!box.value.includes(q)) box.value = (box.value.trim() ? box.value.trim() + '\n' : '') + '- ' + q;
  button.classList.add('active');
  mPrepSave();
}
function mPrepCopy() {
  mCopyText(mPrepText(), 'Summary copied');
}

// ------------------------------------------------------------------------ energy menu
function mEnergyHTML() {
  if (!mToolData.menu) mToolData.menu = JSON.parse(JSON.stringify(mTools.MENU_STARTERS));
  const menu = mToolData.menu;
  const pick = mToolData.menuPick
    ? `<div class="m-energy-pick" role="status"><span>Try this</span><b>${mEsc(mToolData.menuPick)}</b></div>`
    : '';
  return mPage(
    'Energy menu',
    'When you’re flat or restless, pick from your own list instead of the phone.',
    `<div class="card m-energy-top"><button class="primary-wide" onclick="mEnergyPick()">${mIcon('sparkle')} Pick something for me</button>${pick}</div>
    ${mTools.MENU_SECTIONS.map(
      (s) =>
        `<div class="card m-energy-section"><div class="row"><div><b>${s.name}</b><span class="small">${s.hint}</span></div><button class="toggle" aria-label="Pick from ${s.name}" onclick="mEnergyPick('${s.id}')">Pick</button></div><ul class="m-energy-list">${(
          menu[s.id] || []
        )
          .map(
            (item, i) =>
              `<li><span>${mEsc(item)}</span><button class="m-icon-btn" aria-label="Remove ${mEsc(item)}" onclick="mEnergyRemove('${s.id}', ${i})">×</button></li>`,
          )
          .join(
            '',
          )}</ul><div class="m-energy-add"><input id="mEnergy_${s.id}" class="morrow-field" maxlength="80" placeholder="Add your own" aria-label="Add to ${s.name}"><button class="toggle" onclick="mEnergyAdd('${s.id}')">Add</button></div></div>`,
    ).join('')}
    <p class="morrow-footnote">Treats are on the list on purpose: nothing is banned. The menu just makes the healthier choice the easy one to see.</p>`,
  );
}
function mEnergyAdd(section) {
  mToolData.menu = mTools.addMenuItem(mToolData.menu, section, mVal(`mEnergy_${section}`));
  mToolsSave();
  render();
}
function mEnergyRemove(section, index) {
  mToolData.menu = mTools.removeMenuItem(mToolData.menu, section, index);
  mToolsSave();
  render();
}
function mEnergyPick(section = '') {
  mToolData.menuPick = mTools.pickFromMenu(mToolData.menu, Math.random, section) || 'Add a few ideas first';
  mToolsSave();
  render();
}

// ------------------------------------------------------------------------ time check
var mTimeRun = null; // { label, guess, start, timer }
function mTimeCheckHTML() {
  const history = mToolData.times || [];
  const x = mTools.timeMultiplier(history);
  const running = mTimeRun
    ? `<div class="card m-time-live"><span class="eyetag">TIMING</span><b>${mEsc(mTimeRun.label)}</b><div class="m-time-clock" id="mTimeClock">0:00</div><span class="small">Your guess: ${mTimeRun.guess} min</span><button class="primary-wide" onclick="mTimeStop()">I’m done</button><button class="toggle" onclick="mTimeCancel()">Cancel</button></div>`
    : `<div class="card morrow-plan morrow-fields"><div class="eyetag">GUESS, THEN MEASURE</div><label for="mTimeLabel">What are you about to do?</label><input id="mTimeLabel" class="morrow-field" maxlength="80" placeholder="e.g. Reply to emails"><label for="mTimeGuess">How many minutes will it take?</label><input id="mTimeGuess" class="morrow-field" type="number" min="1" max="600" inputmode="numeric" placeholder="15"><button class="primary-wide" onclick="mTimeStart()">Start the clock</button></div>`;
  return mPage(
    'Time check',
    'Time blindness is common with ADHD. Learn your real number, then plan with it.',
    `${running}<div class="card m-time-pattern"><span class="eyetag">YOUR PATTERN</span><b class="m-time-x">${x === null ? '—' : x + '×'}</b><p>${mEsc(mTools.timeAdvice(x))}</p></div>
    ${history.length ? `<div class="card m-time-card"><b>Recent checks</b><ul class="m-time-list">${history.map((h) => `<li><span>${mEsc(h.label)}</span><span>${h.guess} → <b>${h.actual} min</b></span></li>`).join('')}</ul></div>` : ''}`,
  );
}
function mTimeStart() {
  const guess = Number(mVal('mTimeGuess'));
  if (!(guess > 0)) return toast('Add your guess in minutes');
  mTimeRun = { label: mVal('mTimeLabel') || 'A task', guess, start: Date.now(), timer: 0 };
  render();
  mTimeRun.timer = setInterval(() => {
    const el = document.getElementById('mTimeClock');
    if (!el || !mTimeRun) return;
    const s = Math.floor((Date.now() - mTimeRun.start) / 1000);
    el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }, 1000);
}
function mTimeStop() {
  if (!mTimeRun) return;
  clearInterval(mTimeRun.timer);
  const seconds = Math.max(6, (Date.now() - mTimeRun.start) / 1000);
  mToolData.times = mTools.recordTimeCheck(mToolData.times || [], mTimeRun.guess, seconds, mTimeRun.label);
  mTimeRun = null;
  mToolsSave();
  render();
  toast('Saved. Every check makes your pattern clearer.');
}
function mTimeCancel() {
  if (mTimeRun) clearInterval(mTimeRun.timer);
  mTimeRun = null;
  render();
}

// ------------------------------------------------------------------------ overwhelm reset
var mResetStep = 0;
function mResetHTML() {
  const steps = mTools.RESET_STEPS;
  const s = steps[mResetStep];
  const items = mTools.splitDump(mToolData.resetDump || '');
  let body = '';
  if (mResetStep === 0) body = `<div class="m-reset-breath" aria-hidden="true"><i></i></div>`;
  if (mResetStep === 1)
    body = `<textarea id="mResetDump" class="morrow-field m-prep-field" maxlength="2000" aria-label="Everything on your mind" placeholder="One per line…" oninput="mResetSave()">${mEsc(mToolData.resetDump || '')}</textarea>`;
  if (mResetStep === 2)
    body = items.length
      ? `<div class="m-chip-row">${items.map((t, i) => `<button type="button" class="m-chip" onclick="mResetChoose(${i})">${mEsc(t)}</button>`).join('')}</div>`
      : `<p class="small">Nothing written down? Pick anything you can see that takes 2 minutes: a glass of water, one email, one dish.</p><button class="primary-wide" onclick="go('Focus')">Start a 5-minute focus</button>`;
  const nav = `<div class="m-reset-nav">${mResetStep ? '<button class="toggle" onclick="mResetMove(-1)">Back</button>' : '<span></span>'}${mResetStep < 2 ? '<button class="primary-wide" onclick="mResetMove(1)">Next</button>' : ''}</div>`;
  return mPage(
    'Let’s make this smaller',
    'Overwhelm is a signal, not a failure. Three small steps.',
    `<div class="m-reset-dots" role="img" aria-label="Step ${mResetStep + 1} of 3">${steps.map((_, i) => `<i class="${i <= mResetStep ? 'on' : ''}"></i>`).join('')}</div>
    <div class="card m-reset-card"><span class="eyetag">STEP ${mResetStep + 1} OF 3</span><h2>${s.title}</h2><p>${s.body}</p>${body}${nav}</div>
    <p class="morrow-footnote">Feeling unsafe, not just overwhelmed? <button class="m-link" onclick="go('Care')">Get support now</button></p>`,
  );
}
function mResetMove(delta) {
  if (mResetStep === 1) mResetSave();
  mResetStep = Math.max(0, Math.min(2, mResetStep + delta));
  render();
}
function mResetSave() {
  mToolData.resetDump = mVal('mResetDump');
  mToolsSave();
}
function mResetChoose(index) {
  const item = mTools.splitDump(mToolData.resetDump || '')[index];
  if (!item) return;
  tasks.unshift({ id: rid(), name: item, meta: 'Your one thing · Today', tag: 'Reset' });
  persist();
  mResetStep = 0;
  toast(`“${item}” is your one thing. Everything else can wait.`);
  go('Home');
}

// ------------------------------------------------------------------------------- routing
const mToolsBaseRender = render;
render = function () {
  if (!mToolScreens.includes(page)) {
    mToolsBaseRender();
    return;
  }
  if (!mProfile.setup) {
    page = 'Setup';
    mToolsBaseRender();
    return;
  }
  document.body.classList.toggle('m-free', mProGated());
  document.body.classList.toggle('morrow-setup', false);
  document.body.classList.toggle('simple', !!prefs.simple);
  document.body.classList.toggle('quiet', !!prefs.quiet);
  document.body.classList.toggle('large-text', !!prefs.large);
  document.body.dataset.weather = mWeather;
  renderNav();
  const c = document.getElementById('content');
  c.innerHTML =
    page === 'Doctors'
      ? mDoctorsHTML()
      : page === 'Prep'
        ? mPrepHTML()
        : page === 'Energy'
          ? mEnergyHTML()
          : page === 'TimeCheck'
            ? mTimeCheckHTML()
            : mResetHTML();
};
const mToolsBaseGo = go;
go = function (next) {
  if (next === 'Reset' && page !== 'Reset') mResetStep = 0;
  if (page === 'Energy' && next !== 'Energy') mToolData.menuPick = '';
  mToolsBaseGo(next);
};
