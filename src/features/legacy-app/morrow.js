/* Morrow product layer — personalized focus and ADHD support, powered by Zarvora. */
const mRootRead = () => window.MorrowStorage.readLegacyRoot();
const mSaved = mRootRead().morrow || {};
let mProfile = { ...(mSaved.profile || {}) };
let mCourseDone = new Set(mSaved.courseDone || []);
let mCourseSelected = Number(mSaved.courseSelected || 0);
let mFocusMethod = mSaved.focusMethod === 'Gentle 15 / 3' ? 'Gentle · 15 / 3' : mSaved.focusMethod || 'Gentle · 15 / 3';
let mVoiceURI = mSaved.voiceURI || '';
let mVoicePrompts = !!mSaved.voicePrompts;
let mFocusLocked = false;
let mIsBreak = false;
let mWeather = mSaved.weather || 'clear';
let mSleep = { ...(mSaved.sleep || {}) };
let mCircle = { ...(mSaved.circle || {}) };
let mCare = { ...(mSaved.care || {}) };
let mTomorrow = { ...(mSaved.tomorrow || {}) };
let mReelTopic = 'All';
let mTierPreview = mSaved.tierPreview || 'free';
let mReminderSent = { ...(mSaved.reminderSent || {}) };
let mSetupStep = Math.max(0, Math.min(3, Number(mSaved.setupStep) || 0));
const mMethods = {
  'Quick start · 5 / 2': { focus: 5, rest: 2 },
  'Gentle · 15 / 3': { focus: 15, rest: 3 },
  'Pomodoro · 25 / 5': { focus: 25, rest: 5 },
  'Deep work · 45 / 10': { focus: 45, rest: 10 },
  'Long flow · 50 / 10': { focus: 50, rest: 10 },
};
if (!running) {
  selectedMinutes = (mMethods[mFocusMethod] || mMethods['Gentle · 15 / 3']).focus;
  secs = selectedMinutes * 60;
}
const mCourse = [
  [
    'Notice your patterns',
    'For a few minutes, note when starting felt easier and what was happening around you. No score.',
  ],
  [
    'Choose one capture place',
    'Put a note or task in one trusted inbox so new thoughts do not need to stay in working memory.',
  ],
  ['Make the next action visible', 'Rewrite one vague task as a physical action you can see and do.'],
  ['Try a tiny start', 'Set a five minute timer, begin one piece, then choose whether to continue.'],
  ['Make time visible', 'Pick a short timer that feels usable today. Leave a little room to stop.'],
  ['Move one friction point', 'Put the material, link, or tool you need within reach before the session.'],
  ['Keep what helped', 'Name one thing that made starting easier. Keep it; skip what did not fit.'],
  ['Choose a focus shape', 'Try a short sprint, a classic Pomodoro, or a longer block. Notice which felt kindest.'],
  ['Plan the pause', 'Decide what a useful break looks like before you need one: water, stretch, or fresh air.'],
  ['Try company if useful', 'If it helps you, invite a quiet body double or use a co-working session.'],
  ['Adjust your sound', 'Try quiet, music, or ambient noise and choose what helps you stay with the task.'],
  ['Leave a bookmark', 'Before switching tasks, write the next action so returning takes less effort.'],
  ['Use an if-then cue', 'Example: after lunch, I will open the document and write one heading. Change it to fit.'],
  ['Make a soft reset', 'Choose a short reset cue: breathe out, look away, and name one next step.'],
  ['Review without a grade', 'Which support helped? Which one added friction? Update your personal toolkit.'],
  ['Use active recall', 'For study, close your notes and write what you can remember before checking them.'],
  ['Space a return', 'Schedule a brief review later rather than relying on one long reread.'],
  ['Mix practice gently', 'Alternate two related question types if that makes practice more engaging.'],
  [
    'Practice the real format',
    'For exam prep, use a small set of practice questions and review explanations at your pace.',
  ],
  ['Protect a buffer', 'Place a draft or review block before the due date when you can.'],
  ['Preview a workday', 'Pick up to three priorities, then leave open space for interruptions.'],
  ['Match task to energy', 'If you can, put a demanding task in the part of the day when you tend to feel clearest.'],
  ['Make handoffs visible', 'Write the next action before meetings, breaks, or context changes.'],
  ['Create a landing spot', 'Choose one visible place for the everyday items you often need to find.'],
  ['Shape a wind-down', 'Pick a repeatable cue for the end of the day. Keep it simple and realistic.'],
  ['Add a movement pause', 'Try a brief stretch or walk between blocks if that feels good for you.'],
  [
    'Name the feeling',
    'When stuck, try naming the feeling and the smallest helpful action. No self-criticism required.',
  ],
  ['Ask for a useful adjustment', 'Write down one change in your space, instructions, or timing that might help.'],
  ['Choose your three supports', 'Select the three tools from this month that you want to keep using.'],
  ['Build your next-month map', 'Set a gentle weekly review, a capture place, and one next step for the month ahead.'],
].map((x, i) => ({ day: i + 1, title: x[0], action: x[1] }));
function mWrite() {
  try {
    const root = mRootRead();
    root.morrow = {
      profile: mProfile,
      courseDone: [...mCourseDone],
      courseSelected: mCourseSelected,
      focusMethod: mFocusMethod,
      voiceURI: mVoiceURI,
      voicePrompts: mVoicePrompts,
      weather: mWeather,
      sleep: mSleep,
      circle: mCircle,
      care: mCare,
      tomorrow: mTomorrow,
      tierPreview: mTierPreview,
      reminderSent: mReminderSent,
      setupStep: mSetupStep,
    };
    window.MorrowStorage.syncLegacyRoot(root);
  } catch (e) {}
}
const mBasePersist = persist;
persist = function () {
  mBasePersist();
  mWrite();
};
function mEsc(x) {
  return typeof esc === 'function'
    ? esc(String(x ?? ''))
    : String(x ?? '').replace(
        /[&<>"']/g,
        (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
      );
}
function mDateISO(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function mTomorrowDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return mDateISO(d);
}
function mClockLabel(v) {
  if (!v) return 'Choose a time';
  const [h, m] = v.split(':').map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}
function mNextCourseDay() {
  for (let i = 1; i <= 30; i++) if (!mCourseDone.has(i)) return i;
  return 30;
}
function mFriendlyGoal() {
  return mProfile.goal || 'make the day feel more manageable';
}
function mPersonalQuote() {
  const name = mProfile.name ? `${mProfile.name}, ` : '';
  const why = mProfile.motivation ? `You told yourself “${mProfile.motivation}.” ` : '';
  const lines = [
    `${name}${why}You do not need to solve the whole day; choose one useful next step.`,
    `${name}your pace can change. A short return still counts.`,
    `${name}a plan is a support, not a promise. Leave room for the day you actually have.`,
  ];
  return lines[(new Date().getDate() + mCourseDone.size) % lines.length];
}
function mHomeHTML() {
  const openTasks = tasks.filter((task) => !done.has(task.id));
  const firstTask = openTasks[0];
  const completed = tasks.length - openTasks.length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const name = mProfile.name ? mEsc(mProfile.name) : 'there';
  const date = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' }).format(
    new Date(),
  );
  const taskTitle = firstTask ? mEsc(firstTask.name) : 'Choose one small next step';
  const taskMeta = firstTask
    ? mEsc(firstTask.meta || firstTask.tag || 'Ready when you are')
    : 'Your list is clear. Add a thought whenever one arrives.';
  const taskList = openTasks.length
    ? taskRows(openTasks.slice(0, 2))
    : '<div class="m-home-empty">That is everything for now. Enjoy the breathing room.</div>';

  const top = `<div class="toprow m-home-top"><div class="m-home-mark" aria-hidden="true"><span>m</span></div><div class="m-home-brand">MORROW <span>·</span> POWERED BY ZARVORA</div><div class="spacer"></div><button class="m-home-tools" aria-label="Open Tools and options" onclick="go('More')"><span aria-hidden="true">☷</span>Tools</button><button class="circle" aria-label="Medication reminders" onclick="go('Medication')">◷</button><button class="m-home-avatar" aria-label="Profile and settings" onclick="go('Profile')">${mProfile.name ? mEsc(mProfile.name.charAt(0).toUpperCase()) : '✳'}</button></div>`;
  const focusCard = `<section class="m-home-focus" aria-label="Your next step">
      <div class="m-home-focus-top"><span class="m-home-label"><i></i> YOUR NEXT SMALL WIN</span><span class="m-home-focus-count">${openTasks.length} open</span></div>
      <div class="m-home-focus-copy"><div class="m-home-overline">START HERE</div><h2>${taskTitle}</h2><p>${taskMeta}</p></div>
      <div class="m-home-focus-actions"><button class="m-home-start" onclick="go('Focus')"><span class="m-home-play">▶</span><span>Set up focus</span><span class="m-home-arrow">↗</span></button><button class="m-home-plan" onclick="go('AI Assistant')">Make it smaller <span>✦</span></button></div>
      ${firstTask ? `<button class="m-home-done" onclick="toggle('${mEsc(firstTask.id)}')">Mark this step done <span>○</span></button>` : ''}
      <div class="m-home-glow" aria-hidden="true"></div><div class="m-home-orbit" aria-hidden="true"><i></i><b></b><span>✦</span></div>
    </section>`;
  const capture = `<button class="m-home-capture" onclick="openModal()"><span>＋</span><span>Catch a thought before it wanders</span><b>↗</b></button>`;

  // Simple mode: only the next step, capture and focus (spec §4.2).
  if (prefs.simple) return `<div class="m-home m-home--simple">${top}${focusCard}${capture}</div>`;

  return `<div class="m-home">
    ${top}
    <header class="m-home-heading"><div><div class="m-home-date">${mEsc(date)} <span>·</span> ${mEsc(mRoleLabel())}</div><h1>${greeting},<br><span>${name}.</span></h1><p>Let’s make the next thing easier to begin.</p></div><div class="m-home-spark" aria-hidden="true"><i></i><b></b><span>✳</span></div></header>
    ${focusCard}
    <section class="m-home-stats" aria-label="Today at a glance"><div class="m-home-stat"><span class="m-home-stat-icon">↗</span><div><strong>${completed}<span>/${tasks.length}</span></strong><small>steps moved</small></div><div class="m-home-mini-progress" style="--m-progress:${progress}%"><i></i></div></div><div class="m-home-stat m-home-stat-right"><span class="m-home-stat-icon">◷</span><div><strong>${weeklyMinutes()}<span>m</span></strong><small>focus this week</small></div><button class="m-home-stat-link" onclick="go('History')" aria-label="View focus history">↗</button></div></section>
    <section class="m-home-steps"><div class="m-home-section-head"><div><div class="m-home-overline">KEEP IT LIGHT</div><h2>Your next steps</h2></div><button onclick="go('Tasks')">See all <span>↗</span></button></div><div class="m-home-task-list">${taskList}</div>${capture}</section>
    <section class="m-home-lift"><div class="m-home-lift-icon" aria-hidden="true">✳</div><div><div class="m-home-overline">A LITTLE LIFT</div><strong>${mEsc(mPersonalQuote())}</strong></div><button aria-label="Open Daily Lift mini-reels" onclick="go('Videos')">↗</button></section>
    <div class="m-home-shortcuts"><button onclick="go('Videos')"><span>▶</span>Daily Lift</button><button onclick="go('Tomorrow')"><span>☼</span>Tomorrow</button><button onclick="go('Music')"><span>♫</span>Focus sounds</button></div>
  </div>`;
}
function mRoleLabel() {
  return mProfile.role || 'Everyday focus';
}
function mPage(title, sub, body) {
  return `<div class="morrow-page morrow-animated">${header(title, sub)}${body}</div>`;
}
function mActionCard(iconText, title, desc, route) {
  return `<button type="button" class="suggestion morrow-action" onclick="go('${route}')"><span class="symbol">${iconText}</span><b>${title}</b><span>${desc}</span></button>`;
}
function mSetupHTML() {
  const steps = ['Your day', 'Your goal', 'Your reason', 'Your screen'];
  let fields = '';
  if (mSetupStep === 0)
    fields = `<label for="mSetupName">What should we call you? <span class="small">(optional)</span></label><input id="mSetupName" class="morrow-field" maxlength="32" placeholder="Your name" value="${mEsc(mProfile.name || '')}"><label for="mSetupRole">What does most of your week look like?</label><select id="mSetupRole" class="morrow-field">${['A bit of everything', 'Work', 'University / college', 'USMLE / professional exams', 'Caregiving / home'].map((x) => `<option ${mProfile.role === x ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
  if (mSetupStep === 1)
    fields = `<label for="mSetupGoal">What would you like help with first?</label><select id="mSetupGoal" class="morrow-field">${['Start tasks more easily', 'Study with a steadier rhythm', 'Plan a predictable workday', 'Build routines that fit', 'Sleep and morning rhythm', 'Make room for life outside work'].map((x) => `<option ${mProfile.goal === x ? 'selected' : ''}>${x}</option>`).join('')}</select><p class="morrow-footnote">You can change this any time. Morrow adapts suggestions to your chosen track.</p>`;
  if (mSetupStep === 2)
    fields = `<label for="mSetupMotivation">What matters to you about that goal? <span class="small">(optional)</span></label><input id="mSetupMotivation" class="morrow-field" maxlength="120" placeholder="A person, dream, value, or reason" value="${mEsc(mProfile.motivation || '')}"><p class="morrow-footnote">This stays on this device and shapes your private encouragement. Skip it if you prefer.</p>`;
  if (mSetupStep === 3)
    fields = `<label for="mSetupTheme">Choose your screen atmosphere</label><select id="mSetupTheme" class="morrow-field"><option value="dark" ${prefs.theme === 'dark' ? 'selected' : ''}>Obsidian · calm dark</option><option value="light" ${prefs.theme === 'light' ? 'selected' : ''}>Soft daylight</option><option value="low" ${prefs.theme === 'low' ? 'selected' : ''}>Low stimulation</option></select><label for="mSetupSound">Sound when a focus session starts</label><select id="mSetupSound" class="morrow-field">${Object.entries(
      soundLabels,
    )
      .map(([key, label]) => `<option value="${key}" ${soundKind === key ? 'selected' : ''}>${mEsc(label)}</option>`)
      .join(
        '',
      )}<option value="off">No sound</option></select><p class="morrow-footnote">Sounds begin only when you start a focus timer. You can change both choices later.</p>`;
  return mPage(
    'A workspace shaped around you',
    `Step ${mSetupStep + 1} of 4 · ${steps[mSetupStep]}. You can change these choices later.`,
    `<div class="morrow-hero"><span class="morrow-brand">${window.MorrowBrand.name} · ${window.MorrowBrand.attribution}</span><div class="setup-stepper" role="group" aria-label="Setup progress">${steps.map((label, i) => `<span class="setup-step ${i <= mSetupStep ? 'complete' : ''}" aria-hidden="true"></span>`).join('')}</div><h2>${['Start with your week', 'Choose a useful direction', 'Keep your reason close', 'Set a comfortable feel'][mSetupStep]}</h2><p>${['Study, work, caregiving, or a little of everything.', 'We will use this to make your starting point feel relevant.', 'A kind reminder of why this matters, only if you want one.', 'Pick a visual theme and the sound you want for focus.'][mSetupStep]}</p></div><div class="card priority morrow-fields setup-card">${fields}<div class="setup-actions">${mSetupStep > 0 ? '<button class="toggle" onclick="mSetupBack()">Back</button>' : '<button class="toggle" onclick="mSkipSetup()">Set up later</button>'}<button class="primary-wide" onclick="${mSetupStep === 3 ? 'mCompleteSetup()' : 'mSetupNext()'}">${mSetupStep === 3 ? 'Start with one small step' : 'Continue'}</button></div><p class="morrow-footnote">Morrow offers planning and learning tools, not diagnosis or treatment. Your answers stay on this device.</p></div>`,
  );
}
function mSetupNext() {
  if (mSetupStep === 0) {
    mProfile = {
      ...mProfile,
      name: document.getElementById('mSetupName')?.value.trim() || '',
      role: document.getElementById('mSetupRole')?.value || 'A bit of everything',
    };
  } else if (mSetupStep === 1) {
    mProfile = { ...mProfile, goal: document.getElementById('mSetupGoal')?.value || 'Start tasks more easily' };
  } else if (mSetupStep === 2) {
    mProfile = { ...mProfile, motivation: document.getElementById('mSetupMotivation')?.value.trim() || '' };
  }
  mSetupStep = Math.min(3, mSetupStep + 1);
  mWrite();
  render();
}
function mSetupBack() {
  mSetupStep = Math.max(0, mSetupStep - 1);
  mWrite();
  render();
}
function mCompleteSetup() {
  mProfile = { ...mProfile, theme: document.getElementById('mSetupTheme')?.value || prefs.theme, setup: true };
  prefs.theme = mProfile.theme;
  if (mProfile.theme === 'low') prefs.quiet = true;
  const selectedSound = document.getElementById('mSetupSound')?.value;
  if (selectedSound) soundKind = selectedSound;
  if (!mTomorrow.start) mTomorrow.start = '09:00';
  if (!mTomorrow.end) mTomorrow.end = '17:00';
  mSetupStep = 0;
  mWrite();
  persist();
  page = 'Home';
  render();
  document.querySelector('.content')?.scrollTo(0, 0);
  toast('Your workspace is ready. Change it any time.');
}
function mSkipSetup() {
  mProfile = {
    ...mProfile,
    role: mProfile.role || 'A bit of everything',
    goal: mProfile.goal || 'Start tasks more easily',
    setup: true,
  };
  mSetupStep = 0;
  mWrite();
  page = 'Home';
  render();
  document.querySelector('.content')?.scrollTo(0, 0);
}
function mDecorateScreenMarkup(markup) {
  if (page === 'Home') {
    return mHomeHTML();
  }
  if (page === 'More') {
    markup = markup
      .replace('Your space', 'Tools & options')
      .replace('The right tool for this moment.', 'Your focus tools, plans, and personal settings.');
    markup += `<div class="morrow-kicker">Build your Morrow workspace</div><div class="morrow-grid">${mActionCard('▶', 'Focus', 'Choose a method and a voice.', 'Focus')}${mActionCard('✧', '30-day course', 'Learn one practical tool at a time.', 'Course')}${mActionCard('◷', 'Workday map', 'Make the day less blank.', 'Workday')}${mActionCard('☾', 'Sleep rhythm', 'Set your own wind-down and wake reminders.', 'Sleep')}${mActionCard('◎', 'Accountability circle', 'Share only what you choose.', 'Circle')}${mActionCard('♥', 'Care & safety', 'Your trusted contact and local support.', 'Care')}${mActionCard('♧', 'Profile & goals', 'Tune Morrow to your life.', 'Profile')}${mActionCard('◉', 'Membership', 'Compare Free and Plus previews.', 'Membership')}</div><div class="morrow-banner"><strong>Make the app feel right</strong><p>Choose Sunlit, Rain Room, Golden Hour, or Night Sky in settings. Each scene changes the workspace light and atmosphere. It is a visual mood, not live weather.</p></div>`;
  }
  if (page === 'Settings')
    markup += `<div class="morrow-kicker">Morrow workspace</div><button class="card med-row" style="width:100%;text-align:left;color:inherit;cursor:pointer" onclick="go('Profile')"><div><div class="taskname">Personal details and goals</div><div class="meta">${mEsc(mRoleLabel())} · ${mEsc(mFriendlyGoal())}</div></div><span class="lime">↗</span></button><div class="card priority m-weather-settings"><div class="taskname">Set the atmosphere</div><div class="meta">Choose a light-and-motion scene for every screen. It is a visual mood, not live weather, and it stays still in quiet or low-stimulation mode.</div><div class="m-weather-picker" role="group" aria-label="Choose your visual atmosphere">${[
      ['clear', 'Sunlit', 'Soft light and floating motes'],
      ['rain', 'Rain room', 'Falling rain and water glow'],
      ['dusk', 'Golden hour', 'Warm horizon and fireflies'],
      ['night', 'Night sky', 'Moonlight and twinkling stars'],
    ]
      .map(
        (x) =>
          `<button class="m-weather-choice ${mWeather === x[0] ? 'active' : ''}" aria-pressed="${mWeather === x[0]}" onclick="mSetWeather('${x[0]}')"><span class="m-weather-preview m-weather-preview--${x[0]}"><i></i><b></b></span><span class="m-weather-choice-name">${x[1]}</span><small>${x[2]}</small><span class="m-weather-check" aria-hidden="true">${mWeather === x[0] ? '✓' : ''}</span></button>`,
      )
      .join(
        '',
      )}</div></div><div class="morrow-banner"><strong>Focus lock and Do Not Disturb</strong><p>Focus lock can hide Morrow’s navigation while a timer runs. A browser app cannot turn on your phone’s system Do Not Disturb or block other apps; set those in your device controls.</p><button class="toggle" onclick="go('Focus')">Open Focus Lock</button></div><button class="toggle" style="width:100%" onclick="go('Membership')">Free and Plus options</button>`;
  if (page === 'Medication' && mIsPrivateDataLocked())
    markup = `${header('Medication reminders', 'Your prescribed reminder labels are protected on this device.')}<div class="morrow-plan"><p>Unlock private details in Settings to view or update reminders.</p><button class="toggle" onclick="go('Settings')">Unlock private details</button></div>`;
  if (page === 'Settings') {
    const enabled = window.MorrowStorage.isPrivateVaultEnabled(),
      unlocked = window.MorrowStorage.isPrivateVaultUnlocked();
    if (!enabled)
      markup += `<div class="morrow-plan morrow-fields"><div class="eyetag">OPTIONAL · ON THIS DEVICE</div><h3>Protect private details</h3><p>Encrypt medication labels, care contacts, and your accountability contact with a passcode. Your data remains on this device. Morrow cannot recover a forgotten passcode. Turning this on replaces the temporary migration safety copy with the encrypted current data.</p><label for="mVaultPassword">Passcode · at least 8 characters</label><input class="morrow-field" id="mVaultPassword" type="password" autocomplete="new-password" minlength="8"><label for="mVaultConfirm">Confirm passcode</label><input class="morrow-field" id="mVaultConfirm" type="password" autocomplete="new-password" minlength="8"><button class="primary-wide" onclick="mEnablePrivateProtection()">Turn on private protection</button></div>`;
    else if (!unlocked)
      markup += `<div class="morrow-plan morrow-fields"><div class="eyetag">PRIVATE DETAILS ARE LOCKED</div><h3>Unlock on this device</h3><p>Your medication labels and care and accountability contacts are encrypted. Enter your passcode to use them.</p><label for="mVaultPassword">Passcode</label><input class="morrow-field" id="mVaultPassword" type="password" autocomplete="current-password"><button class="primary-wide" onclick="mUnlockPrivateProtection()">Unlock private details</button></div>`;
    else
      markup += `<div class="morrow-plan morrow-fields"><div class="eyetag">PRIVATE DETAILS PROTECTED</div><h3>Your passcode is active</h3><p>Medication labels, care contacts, and your accountability contact are encrypted in local storage. Exports include the encrypted bundle. Lock it before you leave this shared device.</p><button class="toggle" onclick="mLockPrivateProtection()">Lock private details now</button><details><summary class="small">Turn off encryption</summary><label for="mVaultPassword">Enter your current passcode</label><input class="morrow-field" id="mVaultPassword" type="password" autocomplete="current-password"><button class="toggle" onclick="mDisablePrivateProtection()">Turn off private protection</button></details></div>`;
  }
  if (page === 'Connections')
    markup += `<div class="morrow-kicker">Health and work connections</div><div class="morrow-plan"><h3>Sleep data, with your permission</h3><p>Apple Health and Android Health Connect require native app capabilities and a separate, explicit permission for sleep data. This browser preview has no access to either health store.</p><div class="morrow-grid"><a class="toggle" href="https://developer.apple.com/documentation/healthkit/authorizing-access-to-health-data" target="_blank" rel="noopener">HealthKit details</a><a class="toggle" href="https://developer.android.com/health-and-fitness/health-connect/features/sleep-sessions" target="_blank" rel="noopener">Health Connect details</a></div><button class="toggle" onclick="go('Sleep')">Set a local sleep rhythm</button></div><div class="morrow-plan"><h3>ChatGPT planning handoff</h3><p>Use a private, user-initiated copy-and-paste handoff from the planner. There is no API key in the browser and no background data sharing.</p><button class="toggle" onclick="go('AI Assistant')">Open the planner</button></div>`;
  if (page === 'Videos') {
    markup = markup.replace('ZARVORA ORIGINAL ·', 'MORROW MINI-REEL ·');
    markup = markup.replace('PICK YOUR NEXT MINI-REEL', 'ADHD MINI-REELS · FILTER BY WHAT YOU NEED');
    const topics = ['All', 'Start', 'Study', 'Work', 'Time', 'Reset', 'Sleep', 'Strengths'];
    const filters = `<div class="morrow-pillrow" role="group" aria-label="Filter ADHD mini-reels by topic">${topics.map((x) => `<button class="toggle morrow-topic ${mReelTopic === x ? 'active' : ''}" aria-pressed="${mReelTopic === x}" onclick="mSetReelTopic('${x}')">${x === 'All' ? 'All reels' : x}</button>`).join('')}</div>`;
    markup = markup.replace('<div class="lesson-list">', filters + '<div class="lesson-list">');
  }
  if (page === 'Watch') markup = markup.replace('ZARVORA · RIGHT NOW', 'MORROW · RIGHT NOW');
  return markup;
}
window.MorrowRender.decorateScreen = mDecorateScreenMarkup;
const mBaseRender = render;
function mRenderSetupScreen(content) {
  const existingHeader = content.querySelector('.pagehead');
  const existingTitle = existingHeader?.querySelector('h1');
  const existingSubtitle = existingHeader?.querySelector('.sub');
  if (!existingTitle || !existingSubtitle) {
    content.innerHTML = mSetupHTML();
    return;
  }

  const stage = document.createElement('div');
  window.MorrowRender.renderHtml(stage, mSetupHTML());
  const nextPage = stage.firstElementChild;
  const nextHeader = nextPage?.querySelector('.pagehead');
  const nextTitle = nextHeader?.querySelector('h1');
  const nextSubtitle = nextHeader?.querySelector('.sub');
  if (!nextPage || !nextTitle || !nextSubtitle) {
    content.innerHTML = mSetupHTML();
    return;
  }

  existingTitle.textContent = nextTitle.textContent;
  existingSubtitle.textContent = nextSubtitle.textContent;
  nextTitle.replaceWith(existingTitle);
  nextSubtitle.replaceWith(existingSubtitle);
  content.replaceChildren(nextPage);
}
render = function () {
  if (!mProfile.setup && page !== 'Setup') page = 'Setup';
  document.body.dataset.weather = mWeather;
  document.body.classList.toggle('morrow-setup', page === 'Setup');
  document.body.classList.toggle('morrow-lock', mFocusLocked && page === 'Focus');
  const custom = [
    'Setup',
    'Profile',
    'Course',
    'Tomorrow',
    'Workday',
    'Sleep',
    'Circle',
    'Care',
    'Membership',
    'Focus',
    'AI Assistant',
  ];
  if (custom.includes(page)) {
    document.body.classList.toggle('simple', !!prefs.simple);
    document.body.classList.toggle('quiet', !!prefs.quiet);
    document.body.classList.toggle('large-text', !!prefs.large);
    renderNav();
    const c = document.getElementById('content');
    if (page === 'Setup') mRenderSetupScreen(c);
    else if (page === 'Profile') c.innerHTML = mProfileHTML();
    else if (page === 'Course') c.innerHTML = mCourseHTML();
    else if (page === 'Tomorrow') c.innerHTML = mTomorrowHTML();
    else if (page === 'Workday') c.innerHTML = mWorkdayHTML();
    else if (page === 'Sleep') c.innerHTML = mSleepHTML();
    else if (page === 'Circle') c.innerHTML = mCircleHTML();
    else if (page === 'Care') c.innerHTML = mCareHTML();
    else if (page === 'Membership') c.innerHTML = mMembershipHTML();
    else if (page === 'Focus') c.innerHTML = mFocusHTML();
    else if (page === 'AI Assistant') c.innerHTML = mAIHTML();
  } else {
    mBaseRender();
  }
  if (page === 'Setup') document.getElementById('nav').innerHTML = '';
  if (mFocusLocked && page === 'Focus')
    document.getElementById('nav').innerHTML =
      `<div class="morrow-lockbar"><span class="small">FOCUS LOCK · APP ONLY</span><button class="toggle" onclick="mToggleFocusLock()">Unlock Morrow</button></div>`;
};
const mBaseGo = go;
go = function (p) {
  if (p !== 'Focus') mFocusLocked = false;
  mBaseGo(p);
};
function mProfileHTML() {
  return mPage(
    'Your profile',
    'Your setup can change whenever your week changes.',
    `<div class="card priority morrow-fields"><label for="mProfileName">Name</label><input class="morrow-field" id="mProfileName" value="${mEsc(mProfile.name || '')}" maxlength="32"><label for="mProfileRole">Your main track</label><select id="mProfileRole" class="morrow-field">${['Work', 'University / college', 'USMLE / professional exams', 'Caregiving / home', 'A bit of everything'].map((x) => `<option ${mProfile.role === x ? 'selected' : ''}>${x}</option>`).join('')}</select><label for="mProfileGoal">Main goal</label><select id="mProfileGoal" class="morrow-field">${['Start tasks more easily', 'Study with a steadier rhythm', 'Plan a predictable workday', 'Build routines that fit', 'Sleep and morning rhythm', 'Make room for life outside work'].map((x) => `<option ${mProfile.goal === x ? 'selected' : ''}>${x}</option>`).join('')}</select><label for="mProfileMotivation">Your reason, in your own words</label><input class="morrow-field" id="mProfileMotivation" maxlength="120" value="${mEsc(mProfile.motivation || '')}" placeholder="Optional · this shapes your encouragement"><button class="primary-wide" style="width:100%;margin-top:10px" onclick="mSaveProfile()">Save my profile</button><p class="morrow-footnote">Only this browser uses these details in this preview. Do not put private health information in the motivation field.</p></div>`,
  );
}
function mSaveProfile() {
  mProfile = {
    ...mProfile,
    name: document.getElementById('mProfileName').value.trim(),
    role: document.getElementById('mProfileRole').value,
    goal: document.getElementById('mProfileGoal').value,
    motivation: document.getElementById('mProfileMotivation').value.trim(),
    setup: true,
  };
  mWrite();
  toast('Your Morrow setup is updated');
  go('Home');
}
function mCourseHTML() {
  const day = mCourseSelected || mNextCourseDay(),
    lesson = mCourse[day - 1],
    week = Math.ceil(day / 5),
    progress = Math.round((mCourseDone.size / 30) * 100),
    path =
      mProfile.role === 'USMLE / professional exams'
        ? 'Exam preparation'
        : mProfile.role === 'Work'
          ? 'Workday skills'
          : mProfile.role;
  return mPage(
    '30 days, one small tool at a time',
    `A flexible learning path for ${mEsc(path)}. No streaks, grades, or promise of treatment.`,
    `<div class="morrow-course"><span class="eyetag">MORROW LEARNING PATH · WEEK ${week} OF 6</span><h2>Day ${day}: ${mEsc(lesson.title)}</h2><p>${mEsc(lesson.action)}</p><div class="morrow-progress" data-progress="${progress}"><i></i></div><div class="row"><span class="small">${mCourseDone.size} of 30 experiments explored</span><span class="small">${progress}%</span></div><button class="primary-wide" style="width:100%;margin-top:12px" onclick="mCompleteCourseDay(${day})">${mCourseDone.has(day) ? '✓ Completed · choose next' : 'Try this today'}</button><button class="toggle" style="width:100%;margin-top:8px" onclick="mSetCourseDay(${Math.max(1, day - 1)})">← Previous lesson</button></div><div class="morrow-kicker">30 flexible lessons</div><div class="morrow-days">${mCourse.map((x, i) => `<button aria-label="Day ${x.day}: ${mEsc(x.title)}" class="morrow-daydot ${x.day === day ? 'active' : ''} ${mCourseDone.has(x.day) ? 'done' : ''}" onclick="mSetCourseDay(${x.day})">${x.day}</button>`).join('')}</div><div class="morrow-banner"><strong>How to use this course</strong><p>Try one idea, change it, or skip it. Practical supports such as routines, small steps, sound choices, and written reminders appear in NHS ADHD guidance; individual fit varies. Morrow is educational, not clinical care.</p></div><a class="small" href="https://www.leicspart.nhs.uk/while-you-wait/adhd/strategies-and-support/" target="_blank" rel="noopener">Read practical ADHD strategies from the NHS ↗</a>`,
  );
}
function mSetCourseDay(day) {
  mCourseSelected = Math.max(1, Math.min(30, day));
  mWrite();
  render();
}
function mCompleteCourseDay(day) {
  if (mCourseDone.has(day)) {
    mCourseSelected = mNextCourseDay();
    if (mCourseSelected === day && mCourseDone.size >= 30)
      toast('All 30 experiments explored. Keep the tools that fit.');
  } else {
    mCourseDone.add(day);
    mCourseSelected = mCourseDone.size >= 30 ? 30 : mNextCourseDay();
    mWrite();
    toast('Saved. Keep what fits and leave the rest.');
  }
  mWrite();
  render();
}
function mTomorrowHTML() {
  const tasks = mTomorrow.items || ['', '', ''];
  const day = new Date();
  day.setDate(day.getDate() + 1);
  const label = day.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  return mPage(
    'Make tomorrow less blank',
    `${label} · A draft is a guide, not a promise.`,
    `<div class="morrow-plan"><div class="eyetag">A LIGHT PLAN FOR ${mEsc(label.toUpperCase())}</div><h3>Set a start and a soft finish</h3><div class="morrow-inline"><div><label class="small" for="mTomorrowStart">Start around</label><input id="mTomorrowStart" class="morrow-field" type="time" value="${mEsc(mTomorrow.start || '09:00')}"></div><div><label class="small" for="mTomorrowEnd">Finish around</label><input id="mTomorrowEnd" class="morrow-field" type="time" value="${mEsc(mTomorrow.end || '17:00')}"></div></div><p>Pick up to three anchors and leave a buffer for interruptions and life.</p>${[0, 1, 2].map((i) => `<label class="small" for="mTomorrowItem${i}">Priority ${i + 1}${i === 0 ? ' · first visible step' : ''}</label><input id="mTomorrowItem${i}" class="morrow-field" maxlength="90" value="${mEsc(tasks[i] || '')}" placeholder="${i === 0 ? 'One useful thing to begin with' : 'Optional priority'}">`).join('')}<button class="primary-wide" style="width:100%;margin-top:9px" onclick="mSaveTomorrow()">Save tomorrow’s outline</button><button class="toggle" style="width:100%;margin-top:8px" onclick="openModal()">＋ Catch a separate thought</button></div>${
      mTomorrow.items?.some(Boolean)
        ? `<div class="morrow-kicker">Your saved outline</div>${mTomorrow.items
            .filter(Boolean)
            .map(
              (x, i) =>
                `<div class="morrow-slot"><time>${mEsc(mTimeLabelAt(i))} · ${i === 0 ? 'start here' : i === 1 ? 'next if it fits' : 'optional'}</time><b>${mEsc(x)}</b><span>Planned anchor · move or skip when the day changes.</span></div>`,
            )
            .join('')}`
        : ''
    }<div class="morrow-banner"><strong>Designed for fewer surprises</strong><p>Morrow gives you a preview, not a rigid schedule. Add buffer time and revise it when meetings, energy, or priorities change.</p></div>`,
  );
}
function mTimeLabelAt(i) {
  const start = (mTomorrow.start || '09:00').split(':').map(Number),
    end = (mTomorrow.end || '17:00').split(':').map(Number);
  let a = start[0] * 60 + start[1],
    b = end[0] * 60 + end[1];
  if (b <= a) b += 24 * 60;
  let minutes = (a + Math.round((b - a) / 3) * i) % (24 * 60);
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}
function mSaveTomorrow() {
  const next = mTomorrow.items || ['', '', ''];
  for (let i = 0; i < 3; i++) next[i] = document.getElementById(`mTomorrowItem${i}`).value.trim();
  mTomorrow = {
    ...mTomorrow,
    start: document.getElementById('mTomorrowStart').value || '09:00',
    end: document.getElementById('mTomorrowEnd').value || '17:00',
    items: next,
  };
  const due = mTomorrowDate();
  mTomorrow.taskIds = mTomorrow.taskIds || [];
  for (let i = 0; i < next.length; i++) {
    if (!next[i]) continue;
    const id = mTomorrow.taskIds[i];
    const existing = id && tasks.find((t) => t.id === id);
    if (existing) {
      existing.name = next[i];
      existing.meta = `Tomorrow · ${mTimeLabelAt(i)} · planned anchor`;
      existing.due = due;
    } else {
      const taskId = typeof rid === 'function' ? rid() : `m${Math.random().toString(36).slice(2)}`;
      tasks.unshift({
        id: taskId,
        name: next[i],
        meta: `Tomorrow · ${mTimeLabelAt(i)} · planned anchor`,
        due,
        tag: 'Plan',
      });
      mTomorrow.taskIds[i] = taskId;
    }
  }
  persist();
  toast('Tomorrow’s outline is saved. You can change it any time.');
  render();
}
function mWorkdayHTML() {
  const today = mDateISO(),
    list = tasks.filter((t) => !done.has(t.id) && (!t.due || t.due === today)).slice(0, 3),
    items = list.length
      ? list
          .map(
            (t, i) =>
              `<div class="morrow-slot"><time>${i === 0 ? 'FIRST ANCHOR' : i === 1 ? 'NEXT IF IT FITS' : 'OPTIONAL'}</time><b>${mEsc(t.name)}</b><span>${mEsc(t.meta || 'Open step · schedule it when ready')}</span></div>`,
          )
          .join('')
      : `<div class="morrow-banner"><strong>No urgent queue</strong><p>Use this space to choose one thing, or take a break. You do not need to add work to make the day count.</p></div>`;
  const focusMinutes = sessions
    .filter((x) => mDateISO(new Date(x.date)) === today)
    .reduce((a, x) => a + (Number(x.minutes) || 0), 0);
  return mPage(
    'Today, with a little shape',
    'Your preview is based on tasks you saved here. Meetings and calendar changes are not synced.',
    `<div class="morrow-hero"><span class="eyetag">TODAY’S MAP</span><h1>${list.length ? `${list.length} open anchors` : 'Room to choose'}</h1><p>${mEsc(mProfile.role || 'Your day')} · ${focusMinutes} focus minutes logged today.</p></div><div class="morrow-kicker">Next useful steps</div><div class="morrow-timeline">${items}</div><div class="morrow-grid">${mActionCard('＋', 'Catch a thought', 'Capture it without sorting now.', 'Quick Capture')}${mActionCard('◷', 'Start one block', 'Choose a focus method and voice.', 'Focus')}${mActionCard('▤', 'Plan tomorrow', 'Make a gentle outline for the next day.', 'Tomorrow')}${mActionCard('⇧', 'Share progress', 'A private, manual update.', 'Circle')}</div><div class="morrow-banner"><strong>What we can’t predict yet</strong><p>Without calendar access, Morrow cannot see meetings or outside changes. Import a calendar file or add the three most important anchors manually to make this view useful.</p><button class="toggle" onclick="go('Connections')">Calendar and health connections ↗</button></div>`,
  );
}
function mSleepHTML() {
  const bed = mSleep.bed || '22:30',
    wake = mSleep.wake || '07:00',
    mins = Number(mSleep.windDown || 30);
  return mPage(
    'Sleep rhythm',
    'Choose reminders that fit you. Morrow does not measure sleep in this browser.',
    `<div class="morrow-plan"><div class="eyetag">YOUR WIND-DOWN AND WAKE CUES</div><h3>A gentle schedule, chosen by you</h3><div class="morrow-inline"><div><label class="small" for="mBedTime">Wind-down cue</label><input id="mBedTime" type="time" class="morrow-field" value="${mEsc(bed)}"></div><div><label class="small" for="mWakeTime">Wake reminder</label><input id="mWakeTime" type="time" class="morrow-field" value="${mEsc(wake)}"></div></div><label class="small" for="mWindDown">Minutes before bedtime</label><select id="mWindDown" class="morrow-field">${[0, 15, 30, 45, 60].map((x) => `<option value="${x}" ${x === mins ? 'selected' : ''}>${x === 0 ? 'At bedtime' : `${x} minutes before`}</option>`).join('')}</select><button class="primary-wide" style="width:100%" onclick="mSaveSleep()">Save my sleep cues</button><button class="toggle" style="width:100%;margin-top:8px" onclick="mEnableNotifications('sleep')">${mSleep.alerts ? '✓ Reminders enabled' : 'Allow browser reminders'}</button><p class="morrow-footnote">Browser reminders appear only while this app is open and visible; they are not reliable alarms and cannot wake a sleeping or closed device. Use your phone or watch alarm for waking.</p></div><div class="morrow-plan"><h3>Sleep tracking connections</h3><p>Real Apple Health or Android Health Connect sleep data needs a native app, platform permissions, and a separate privacy review. No sleep data is read or uploaded in this preview.</p><button class="toggle" onclick="go('Connections')">See connection requirements ↗</button></div><div class="morrow-banner"><strong>Flexible, not medical advice</strong><p>Sleep routines are personal. Follow your care team’s advice and change these cues when they stop helping.</p></div>`,
  );
}
function mSaveSleep() {
  mSleep = {
    ...mSleep,
    bed: document.getElementById('mBedTime').value || '22:30',
    wake: document.getElementById('mWakeTime').value || '07:00',
    windDown: Number(document.getElementById('mWindDown').value),
  };
  mWrite();
  toast('Your chosen sleep cues are saved');
  render();
}
function mEnableNotifications(scope) {
  if (!('Notification' in window)) {
    toast('Notifications are unavailable in this browser');
    return;
  }
  Notification.requestPermission().then((p) => {
    if (p === 'granted') {
      if (scope === 'sleep') mSleep.alerts = true;
      else if (scope === 'circle') mCircle.nudges = true;
      else {
        mSleep.alerts = true;
        mCircle.nudges = true;
      }
      mWrite();
      toast('The reminder you chose is enabled while Morrow is open');
    } else toast('Notifications were not enabled');
    render();
  });
}
function mIsPrivateDataLocked() {
  return window.MorrowStorage.isPrivateVaultEnabled() && !window.MorrowStorage.isPrivateVaultUnlocked();
}
async function mEnablePrivateProtection() {
  const pass = document.getElementById('mVaultPassword')?.value || '',
    confirmPass = document.getElementById('mVaultConfirm')?.value || '';
  if (pass !== confirmPass) {
    toast('The passcodes do not match');
    return;
  }
  try {
    await window.MorrowStorage.enablePrivateVault(pass, mRootRead());
    toast('Private details are encrypted on this device');
    render();
  } catch (error) {
    toast(error.message || 'Private protection could not be enabled');
  }
}
async function mUnlockPrivateProtection() {
  const pass = document.getElementById('mVaultPassword')?.value || '';
  try {
    const data = await window.MorrowStorage.unlockPrivateVault(pass);
    meds = data.meds || [];
    mCare = { ...(data.care || {}) };
    mCircle = { ...(data.circle || {}) };
    toast('Your private details are unlocked');
    render();
  } catch (error) {
    toast(error.message || 'That passcode did not work');
  }
}
async function mLockPrivateProtection() {
  await window.MorrowStorage.lockPrivateVault();
  meds = [];
  mCare = {};
  mCircle = {};
  toast('Private details locked');
  render();
}
async function mDisablePrivateProtection() {
  const pass = document.getElementById('mVaultPassword')?.value || '';
  if (!confirm('Turn off encryption and store these private details as regular local app data?')) return;
  try {
    await window.MorrowStorage.disablePrivateVault(pass);
    const data = window.MorrowStorage.readLegacyRoot();
    meds = data.meds || [];
    mCare = { ...(data.morrow?.care || {}) };
    mCircle = { ...(data.morrow?.circle || {}) };
    persist();
    mWrite();
    toast('Private protection turned off');
    render();
  } catch (error) {
    toast(error.message || 'Private protection could not be turned off');
  }
}
function mCircleHTML() {
  if (mIsPrivateDataLocked())
    return mPage(
      'Accountability circle',
      'Your chosen contact stays private on this device.',
      `<div class="morrow-plan"><p>Unlock private details in Settings to view or edit your accountability contact.</p><button class="toggle" onclick="go('Settings')">Unlock private details</button></div>`,
    );
  const name = mCircle.name || '',
    phone = mCircle.phone || '',
    email = mCircle.email || '',
    relation = mCircle.relation || 'Partner';
  const today = mDateISO(),
    mins = sessions
      .filter((x) => mDateISO(new Date(x.date)) === today)
      .reduce((a, x) => a + (Number(x.minutes) || 0), 0);
  return mPage(
    'Your accountability circle',
    'A supportive person you choose. Sharing is always manual in this preview.',
    `<div class="morrow-plan morrow-fields"><div class="eyetag">ONE PERSON, ON YOUR TERMS</div><label for="mCircleRelation">They are my…</label><select class="morrow-field" id="mCircleRelation">${['Partner', 'Parent or family', 'Friend', 'Coach', 'Study partner', 'Other'].map((x) => `<option ${relation === x ? 'selected' : ''}>${x}</option>`).join('')}</select><label for="mCircleName">Name <span class="small">(optional)</span></label><input class="morrow-field" id="mCircleName" maxlength="48" value="${mEsc(name)}" placeholder="What should we call them?"><label for="mCirclePhone">Phone for text sharing <span class="small">(optional)</span></label><input class="morrow-field" id="mCirclePhone" type="tel" value="${mEsc(phone)}" placeholder="Use country code if needed"><label for="mCircleEmail">Email <span class="small">(optional)</span></label><input class="morrow-field" id="mCircleEmail" type="email" value="${mEsc(email)}" placeholder="name@example.com"><label for="mShareTime">A reminder for me to share</label><input class="morrow-field" id="mShareTime" type="time" value="${mEsc(mCircle.time || '18:00')}"><label class="small" style="display:flex;gap:8px;align-items:flex-start"><input id="mIncludeTask" type="checkbox" ${mCircle.includeTask ? 'checked' : ''}>Include one next task in the report I choose to send</label><button class="primary-wide" style="width:100%;margin-top:8px" onclick="mSaveCircle()">Save my circle</button></div><div class="morrow-plan"><div class="eyetag">TODAY’S SHARE PREVIEW</div><h3>${mEsc(mCircle.name || 'Your person')} · ${mins} focus minutes</h3><p>${done.size} completed step${done.size === 1 ? '' : 's'} marked · ${tasks.filter((t) => !done.has(t.id)).length} open. Your report leaves task names and medication details out unless you choose the checkbox above.</p><div class="morrow-grid"><button class="primary-wide" onclick="mShareReport('share')">Share now ↗</button><button class="toggle" onclick="mShareReport('copy')">Copy report</button></div>${email ? `<a class="toggle" style="display:block;text-align:center;text-decoration:none" href="mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('A small Morrow progress update')}&body=${encodeURIComponent(mReportText())}">Email ${mEsc(mCircle.name || 'my person')} ↗</a>` : ''}${phone ? `<a class="toggle" style="display:block;text-align:center;margin-top:8px;text-decoration:none" href="sms:${encodeURIComponent(phone)}?body=${encodeURIComponent(mReportText())}">Text ${mEsc(mCircle.name || 'my person')} ↗</a>` : ''}<button class="toggle" style="width:100%;margin-top:10px" onclick="mEnableNotifications('circle')">${mCircle.nudges ? '✓ Daily share reminder enabled' : 'Remind me to share this report'}</button><p class="morrow-footnote">The reminder nudges you; it does not message your person automatically. Notifications require permission and Morrow to stay open and visible.</p></div><div class="morrow-banner"><strong>Healthy accountability</strong><p>Ask what kind of support feels helpful to you. You can edit or remove this contact at any time; details stay on this device.</p></div>`,
  );
}
function mSaveCircle() {
  if (mIsPrivateDataLocked()) {
    toast('Unlock private details in Settings first');
    return;
  }
  mCircle = {
    ...mCircle,
    relation: document.getElementById('mCircleRelation').value,
    name: document.getElementById('mCircleName').value.trim(),
    phone: document.getElementById('mCirclePhone').value.trim(),
    email: document.getElementById('mCircleEmail').value.trim(),
    time: document.getElementById('mShareTime').value || '18:00',
    includeTask: document.getElementById('mIncludeTask').checked,
  };
  mWrite();
  toast('Your chosen circle is saved here');
  render();
}
function mReportText() {
  const today = mDateISO(),
    mins = sessions
      .filter((x) => mDateISO(new Date(x.date)) === today)
      .reduce((a, x) => a + (Number(x.minutes) || 0), 0);
  let s = `A small Morrow check-in: I marked ${done.size} of ${tasks.length} current steps complete and logged ${mins} focus minutes today. I’m taking the day at my pace.`;
  if (mCircle.includeTask) {
    const next = tasks.find((t) => !done.has(t.id));
    if (next) s += ` My next step is: ${next.name}.`;
  }
  return s;
}
async function mShareReport(mode) {
  const text = mReportText();
  if (mode === 'copy' && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text);
      toast('Progress report copied');
      return;
    } catch (e) {}
  }
  if (mode === 'share' && navigator.share) {
    try {
      await navigator.share({ title: 'A Morrow progress check-in', text });
      return;
    } catch (e) {}
  }
  const ta = document.createElement('textarea');
  ta.className = 'copy-staging';
  ta.value = text;
  document.body.append(ta);
  ta.select();
  try {
    document.execCommand('copy');
    toast('Progress report copied');
  } catch (e) {
    toast('Copy is unavailable here');
  }
  ta.remove();
}
function mCareHTML() {
  if (mIsPrivateDataLocked())
    return mPage(
      'Care & safety',
      'Your saved contacts stay private on this device.',
      `<div class="morrow-plan"><p>Unlock private details in Settings to view or edit saved care contacts.</p><button class="toggle" onclick="go('Settings')">Unlock private details</button></div>`,
    );
  return mPage(
    'Care & safety',
    'Human support should be easy to reach. This preview is not a crisis service.',
    `<div class="morrow-safe"><strong>If you may be in immediate danger</strong><p>Call your local emergency number now, go to the nearest emergency department, or ask a trusted person to stay with you. Do not wait for an app response.</p></div><div class="morrow-plan morrow-fields"><div class="eyetag">YOUR OWN TRUSTED CONTACT</div><label for="mEmergencyName">Person you choose</label><input id="mEmergencyName" class="morrow-field" maxlength="48" value="${mEsc(mCare.name || '')}" placeholder="Name"><label for="mEmergencyPhone">Their phone number</label><input id="mEmergencyPhone" class="morrow-field" type="tel" value="${mEsc(mCare.phone || '')}" placeholder="Include country code"><label for="mClinician">My clinician / clinic <span class="small">(optional)</span></label><input id="mClinician" class="morrow-field" maxlength="70" value="${mEsc(mCare.clinician || '')}" placeholder="Name or service"><label for="mClinicianPhone">Clinic phone <span class="small">(optional)</span></label><input id="mClinicianPhone" class="morrow-field" type="tel" value="${mEsc(mCare.clinicianPhone || '')}" placeholder="Phone number"><button class="primary-wide" style="width:100%;margin-top:9px" onclick="mSaveCare()">Save my care contacts</button>${mCare.phone ? `<a class="toggle" style="display:block;text-align:center;margin-top:9px;text-decoration:none" href="tel:${encodeURIComponent(mCare.phone)}">Call ${mEsc(mCare.name || 'my trusted person')} ↗</a>` : ''}${mCare.clinicianPhone ? `<a class="toggle" style="display:block;text-align:center;margin-top:8px;text-decoration:none" href="tel:${encodeURIComponent(mCare.clinicianPhone)}">Call my clinic ↗</a>` : ''}</div><div class="morrow-plan"><h3>Find a licensed professional</h3><p>Search and verify local ADHD or mental health clinicians yourself. Morrow does not have a psychiatrist network, book appointments, or collect consultation fees in this preview.</p><a class="primary-wide" style="display:block;text-align:center;text-decoration:none" href="https://www.google.com/maps/search/?api=1&query=ADHD+psychiatrist+near+me" target="_blank" rel="noopener">Search for care near me ↗</a><p class="morrow-footnote">Check the professional’s license, location, fees, privacy terms, and emergency coverage directly before booking.</p></div><div class="morrow-plan"><h3>Find emotional support in your country</h3><p>Choose your location and situation to see services maintained by local helpline organizations.</p><a class="primary-wide" style="display:block;text-align:center;text-decoration:none" href="https://findahelpline.com/" target="_blank" rel="noopener">Open Find A Helpline ↗</a></div><p class="morrow-footnote">Contact details are kept in this browser’s local storage without encryption. Avoid saving sensitive information on a shared device.</p>`,
  );
}
function mSaveCare() {
  if (mIsPrivateDataLocked()) {
    toast('Unlock private details in Settings first');
    return;
  }
  mCare = {
    ...mCare,
    name: document.getElementById('mEmergencyName').value.trim(),
    phone: document.getElementById('mEmergencyPhone').value.trim(),
    clinician: document.getElementById('mClinician').value.trim(),
    clinicianPhone: document.getElementById('mClinicianPhone').value.trim(),
  };
  mWrite();
  toast('Your care contacts are saved on this device');
  render();
}
function mMembershipHTML() {
  return mPage(
    'A sustainable way to support Morrow',
    'Core support stays useful on the free plan. Paid care visits are always separate.',
    `<div class="morrow-pillrow"><button class="toggle ${mTierPreview === 'free' ? 'active' : ''}" onclick="mSelectTier('free')">Free preview</button><button class="toggle ${mTierPreview === 'plus' ? 'active' : ''}" onclick="mSelectTier('plus')">Plus preview</button></div><div class="morrow-plan"><div class="eyetag">FREE · EVERYDAY SUPPORT</div><h3>Enough to make a start</h3><p>Quick capture, focus timers, basic soundscapes, the 30-day course, Daily Lift, routines, and safety contacts.</p><span class="small">No payment required in the prototype.</span></div><div class="morrow-plan"><div class="eyetag">MORROW PLUS · PRODUCT CONCEPT</div><h3>More ways to personalize</h3><p>Additional voice packs, study/work tracks, visual atmospheres, richer reports, expanded learning, and future health connections after consent.</p><span class="small">Designed for a low, region-adjusted price. Final price and payment terms are not set.</span><button class="primary-wide" style="width:100%;margin-top:11px" onclick="mSelectTier('plus')">Preview Plus features</button></div><div class="morrow-banner"><strong>Nothing is being sold here</strong><p>This prototype has no checkout, subscription, payment provider, clinician marketplace, or purchase flow. Core safety and focus tools are not locked behind a purchase.</p><button class="toggle" onclick="go('More')">Back to your workspace ↗</button></div>`,
  );
}
function mSelectTier(tier) {
  mTierPreview = tier;
  mWrite();
  toast(tier === 'plus' ? 'Plus feature preview selected · no charge' : 'Free preview selected');
  render();
}
function mVoiceList() {
  if (!('speechSynthesis' in window)) return [];
  const playful =
    /bad news|bahh|bells|boing|bubbles|cellos|good news|grandma|grandpa|organ|trinoids|whisper|wobble|zarvox|jester|superstar/i;
  const lang = (navigator.language || 'en').split('-')[0];
  return speechSynthesis
    .getVoices()
    .filter((v) => !playful.test(v.name))
    .sort(
      (a, b) =>
        Number(b.lang.toLowerCase().startsWith(lang)) - Number(a.lang.toLowerCase().startsWith(lang)) ||
        a.name.localeCompare(b.name),
    );
}
function mRecommend() {
  const recent = sessions
    .slice(0, 8)
    .map((x) => Number(x.minutes) || 0)
    .filter((x) => x > 0);
  if (recent.length < 2) return 'No pattern yet · choose what feels manageable.';
  const avg = recent.reduce((a, x) => a + x, 0) / recent.length;
  let best = Object.keys(mMethods).reduce((a, b) =>
    Math.abs(mMethods[a].focus - avg) < Math.abs(mMethods[b].focus - avg) ? a : b,
  );
  return `Recent sessions average about ${Math.round(avg)} minutes. ${best} is a nearby option; your choice comes first.`;
}
function mFocusHTML() {
  const method = mMethods[mFocusMethod] || mMethods['Gentle · 15 / 3'],
    voices = mVoiceList();
  const options = voices.length
    ? voices
        .map(
          (v) =>
            `<option value="${mEsc(v.voiceURI)}" ${mVoiceURI === v.voiceURI ? 'selected' : ''}>${mEsc(v.name)} · ${mEsc(v.lang)}</option>`,
        )
        .join('')
    : '<option value="">Use the device default</option>';
  const next = tasks.find((t) => !done.has(t.id));
  return mPage(
    'Focus, in your own rhythm',
    'Choose a method and a voice. You can pause, change course, or leave at any time.',
    `<div class="morrow-stage"><span class="eyetag">${mFocusLocked ? 'APP FOCUS LOCK IS ON' : mIsBreak ? 'A SMALL RESET' : 'ONE THING AT A TIME'}</span><h2 id="timer">${typeof timeFmt === 'function' ? timeFmt() : '15:00'}</h2><p>${next ? `Next step: ${mEsc(next.name)}` : 'Choose one task or enjoy an open focus block.'}</p><div class="timer-controls" style="margin:16px 0 4px"><button class="control" onclick="resetTimer()">Reset</button><button class="control primary" onclick="toggleTimer()">${running ? `Pause ${mIsBreak ? 'reset' : 'focus'}` : `Start ${mIsBreak ? 'reset' : 'focus'}`}</button></div></div><div class="morrow-plan"><div class="row"><div><div class="eyetag">PICK YOUR FOCUS SHAPE</div><div class="meta">Current: ${mEsc(mFocusMethod)} · break ${method.rest} min</div></div><span class="lime">◷</span></div><p class="small">${mEsc(mRecommend())}</p><select class="morrow-field" id="mTechnique" onchange="mSetFocusMethod(this.value)">${Object.keys(
      mMethods,
    )
      .map((x) => `<option ${x === mFocusMethod ? 'selected' : ''}>${x}</option>`)
      .join(
        '',
      )}</select><button class="toggle" onclick="mStartBreak()">Start a ${method.rest}-minute reset</button><button class="toggle" style="margin-left:6px" onclick="mToggleFocusLock()">${mFocusLocked ? 'Unlock Morrow' : 'Enter app focus lock'}</button></div><div class="morrow-voice"><div class="row"><div><div class="eyetag">FOCUS VOICE</div><div class="meta">Uses voices available on this device; no voice recording is uploaded.</div></div><span class="lime">♫</span></div><select class="morrow-field" id="mVoiceSelect" onchange="mChooseVoice(this.value)"><option value="">Device default voice</option>${options}</select><label class="small" style="display:flex;gap:8px;align-items:center"><input type="checkbox" ${mVoicePrompts ? 'checked' : ''} onchange="mToggleVoicePrompts(this.checked)">Speak a short cue at the start and end</label><button class="toggle" style="margin-top:8px" onclick="mPreviewVoice()">Preview focus voice</button><p class="morrow-footnote">Voice availability and sound vary by browser and operating system. Install additional system voices in device settings where supported.</p></div>${typeof soundControls === 'function' ? soundControls() : ''}<div class="morrow-banner"><strong>Lock-in stays gentle</strong><p>App focus lock hides Morrow navigation only. It cannot block other apps or enable system Do Not Disturb.</p></div>`,
  );
}
function mSetFocusMethod(x) {
  if (!mMethods[x]) return;
  mFocusMethod = x;
  mIsBreak = false;
  const m = mMethods[x];
  if (typeof setTimer === 'function') setTimer(m.focus);
  mWrite();
}
function mStartBreak() {
  const m = mMethods[mFocusMethod] || mMethods['Gentle · 15 / 3'];
  if (running) {
    running = false;
    clearInterval(timerId);
  }
  mIsBreak = true;
  if (typeof setTimer === 'function') setTimer(m.rest);
  if (!running) toggleTimer();
}
function mToggleFocusLock() {
  mFocusLocked = !mFocusLocked;
  render();
}
function mChooseVoice(uri) {
  mVoiceURI = uri || '';
  mWrite();
  toast('Focus voice saved for this device');
  render();
}
function mToggleVoicePrompts(on) {
  mVoicePrompts = !!on;
  mWrite();
  if (mVoicePrompts) mSpeak('Your focus voice is ready. Choose one next step.');
  render();
}
function mSpeak(text) {
  if (!('speechSynthesis' in window) || !text) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = mVoiceList().find((v) => v.voiceURI === mVoiceURI);
  if (voice) utterance.voice = voice;
  utterance.rate = 0.93;
  utterance.pitch = 1;
  speechSynthesis.speak(utterance);
}
function mPreviewVoice() {
  mSpeak('One small step is enough to begin. You can pause whenever you need.');
}
const mBaseToggleTimer = toggleTimer;
toggleTimer = function () {
  const was = running;
  mBaseToggleTimer();
  if (!was && running && mVoicePrompts && !mIsBreak) mSpeak('Your focus block has started. Choose one next action.');
  else if (was && !running && 'speechSynthesis' in window) speechSynthesis.cancel();
};
const mBaseTick = tick;
tick = function () {
  if (mIsBreak) {
    if (secs > 0) {
      secs--;
      const el = document.querySelector('#timer,#watchTimer');
      if (el) el.textContent = timeFmt();
    } else {
      clearInterval(timerId);
      running = false;
      mIsBreak = false;
      toast('Reset complete. Choose what comes next.');
      render();
    }
    return;
  }
  const last = secs <= 1,
    was = running;
  mBaseTick();
  if (last && was && mVoicePrompts) mSpeak('Your focus block is complete. Pause, stretch, or choose what comes next.');
};
const mBaseReset = resetTimer;
resetTimer = function () {
  mIsBreak = false;
  running = false;
  clearInterval(timerId);
  const m = mMethods[mFocusMethod] || mMethods['Gentle · 15 / 3'];
  selectedMinutes = m.focus;
  secs = m.focus * 60;
  render();
};
function mAIHTML() {
  return mPage(
    'Morrow planning guide',
    'A private, simple starter here. Optional ChatGPT handoff is manual and user-controlled.',
    `<div class="morrow-plan"><div class="eyetag">A GENTLE START</div><h3>What do you want to begin?</h3><p>Describe only the task. The local helper breaks it into three small actions without sending it anywhere.</p><input id="planInput" class="morrow-field" maxlength="180" placeholder="e.g. Review one USMLE topic"><button class="primary-wide" onclick="createPlan()">Make a small-step plan</button><div id="planOutput"></div></div><div class="morrow-plan"><h3>Continue in ChatGPT, if you choose</h3><p>This copies only the task text you typed and opens ChatGPT. Review it before you paste. No health profile, medication, or accountability details are included.</p><button class="toggle" onclick="mOpenChatGPT()">Copy task prompt & open ChatGPT ↗</button><textarea id="mChatPrompt" class="morrow-field" style="height:82px;margin-top:10px" readonly aria-label="Prompt to copy"></textarea><p class="morrow-footnote">The ChatGPT website may require sign-in. Using a consumer ChatGPT Free plan in an app is not the same as an app API; API usage has separate billing. This prototype does not embed an API key.</p></div><div class="morrow-grid">${mActionCard('◷', 'Choose a focus method', 'Pomodoro, short sprint, or deep work.', 'Focus')}${mActionCard('▤', 'Plan tomorrow', 'Leave buffer for the unexpected.', 'Tomorrow')}</div>`,
  );
}
function mOpenChatGPT() {
  const task = document.getElementById('planInput')?.value.trim() || 'Help me choose one useful next step';
  const prompt = `Act as a supportive, non-clinical planning partner. I may have ADHD or a busy brain. Do not diagnose or give medical advice. Turn this task into three concrete, gentle next actions; keep each short, include a choice of a 5–15 minute start, and ask at most one clarifying question. Task: ${task}`;
  const box = document.getElementById('mChatPrompt');
  if (box) {
    box.value = prompt;
    box.focus();
    box.select();
  }
  try {
    window.open('https://chatgpt.com/', '_blank', 'noopener');
  } catch (e) {}
  if (navigator.clipboard?.writeText)
    navigator.clipboard
      .writeText(prompt)
      .then(() => toast('Task prompt copied. Paste it in ChatGPT only if you choose.'))
      .catch(() => toast('Prompt is ready in the text box to copy'));
  else toast('Prompt is ready in the text box to copy');
}
function mTomorrowRun() {
  go('Tomorrow');
}
const mBaseStartFive = startFive,
  startFifteenBase = startFifteen;
startFive = function () {
  mFocusMethod = 'Quick start · 5 / 2';
  mIsBreak = false;
  mWrite();
  mBaseStartFive();
};
startFifteen = function () {
  mFocusMethod = 'Gentle · 15 / 3';
  mIsBreak = false;
  mWrite();
  startFifteenBase();
};
const mBaseRunLesson = runLesson;
runLesson = function () {
  const i = reelIndex < 0 ? dailyReelIndex() : reelIndex,
    l = lessons[i];
  if (l?.run === 'tomorrow') {
    mTomorrowRun();
    return;
  }
  mBaseRunLesson();
};
const mBaseReadReel = readReel;
readReel = function () {
  const i = reelIndex < 0 ? dailyReelIndex() : reelIndex,
    l = lessons[i];
  if (!('speechSynthesis' in window)) {
    mBaseReadReel();
    return;
  }
  mSpeak(`${l.title}. ${l.hook} ${l.scenes.join(' ')}`);
};
function mCategoryForLesson(l) {
  if (l.category) return l.category;
  const t = l.title.toLowerCase();
  if (t.includes('five-minute') || t.includes('start')) return 'Start';
  if (t.includes('time')) return 'Time';
  if (t.includes('study') || t.includes('recall') || t.includes('usmle') || t.includes('exam')) return 'Study';
  if (t.includes('sleep') || t.includes('close the day')) return 'Sleep';
  if (t.includes('work') || t.includes('body double') || t.includes('switch task')) return 'Work';
  if (t.includes('hyperfocus')) return 'Strengths';
  return 'Reset';
}
function mSetReelTopic(topic) {
  mReelTopic = topic;
  render();
}
function mSetWeather(weather) {
  const labels = { clear: 'Sunlit', rain: 'Rain room', dusk: 'Golden hour', night: 'Night sky' };
  if (!Object.hasOwn(labels, weather)) return;
  mWeather = weather;
  mWrite();
  render();
  toast(`${labels[weather]} atmosphere is on`);
}
let mWinCelebrationCount = 0;
let mWinCelebrationTimer = 0;
function mCelebrationIsCalm() {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return !!(prefs.quiet || prefs.theme === 'low' || reduced);
}
function mCelebrateTaskCompletion() {
  const app = document.querySelector('.app');
  if (!app) return;
  const name = mProfile.name ? `, ${mProfile.name}` : '';
  const messages = [
    `Step done${name}. You followed through.`,
    `Nice work${name}. That one is off your mind.`,
    `You did the thing${name}. Let yourself notice it.`,
    `One more step moved${name}. Well done.`,
  ];
  const message = messages[mWinCelebrationCount % messages.length];
  mWinCelebrationCount += 1;
  toast(message);
  // Quiet mode, low stimulation and reduced motion get the gentle toast only.
  if (mCelebrationIsCalm()) return;
  const detail = app.querySelector('.m-win-message__detail');
  if (detail) detail.textContent = message;
  window.clearTimeout(mWinCelebrationTimer);
  app.classList.remove('m-win-celebrating');
  void app.offsetWidth;
  app.classList.add('m-win-celebrating');
  mWinCelebrationTimer = window.setTimeout(() => app.classList.remove('m-win-celebrating'), 3900);
}
const mToggleTaskForCelebration = toggle;
toggle = function (id) {
  const alreadyDone = done.has(id);
  mToggleTaskForCelebration(id);
  if (!alreadyDone && done.has(id)) mCelebrateTaskCompletion();
};
const mCompleteNextTaskForCelebration = completeNextTask;
completeNextTask = function () {
  const next = tasks.find((task) => !done.has(task.id));
  mCompleteNextTaskForCelebration();
  if (next && done.has(next.id)) mCelebrateTaskCompletion();
};
function mSaveNudges() {
  mWrite();
}
function mCheckReminders() {
  if (document.visibilityState !== 'visible' || !('Notification' in window) || Notification.permission !== 'granted')
    return;
  const now = new Date(),
    hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
    today = mDateISO();
  const cues = [];
  if (mSleep.alerts) {
    if (hm === mSleepCueBed() && mReminderSent.sleep !== today)
      cues.push(['sleep', 'Your chosen wind-down cue', 'A reminder you set in Morrow.']);
    if (hm === (mSleep.wake || '07:00') && mReminderSent.wake !== today)
      cues.push(['wake', 'Your chosen wake reminder', 'Use your device alarm for a reliable wake-up.']);
  }
  if (mCircle.nudges && hm === (mCircle.time || '18:00') && mReminderSent.share !== today)
    cues.push(['share', 'Your progress note is ready', 'Share it with your person only if you want to.']);
  for (const [key, title, body] of cues) {
    new Notification(title, { body, tag: `morrow-${key}-${today}` });
    mReminderSent[key] = today;
    mWrite();
  }
}
function mSleepCueBed() {
  if (!mSleep.bed) return '22:00';
  const [h, m] = mSleep.bed.split(':').map(Number);
  const d = new Date(2000, 0, 1, h, m - Number(mSleep.windDown || 0));
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
setInterval(mCheckReminders, 30000);
function mCompleteTomorrowTask(id) {
  if (typeof toggle === 'function') toggle(id);
}
function mPatchQueryShortcut() {
  const screen = new URLSearchParams(location.search).get('screen');
  if (screen === 'Focus' || screen === 'Quick Capture') page = screen;
}
mPatchQueryShortcut();

/* Preserve the complete workspace in user-initiated local backups. */
const mBaseExport = exportBackup;
exportBackup = function () {
  const root = mRootRead();
  root.version = 2;
  root.completed = [...done];
  if (window.MorrowStorage.isPrivateVaultEnabled()) {
    root.meds = [];
    root.legacyKeys = {};
    root.privateVault = window.MorrowStorage.exportPrivateVault();
    root.morrow = { ...(root.morrow || {}), care: {}, circle: {} };
  }
  root.morrow = {
    ...(root.morrow || {}),
    profile: mProfile,
    courseDone: [...mCourseDone],
    courseSelected: mCourseSelected,
    focusMethod: mFocusMethod,
    voiceURI: mVoiceURI,
    voicePrompts: mVoicePrompts,
    weather: mWeather,
    sleep: mSleep,
    circle: mCircle,
    care: mCare,
    tomorrow: mTomorrow,
    tierPreview: mTierPreview,
    reminderSent: mReminderSent,
    setupStep: mSetupStep,
  };
  download(JSON.stringify(root, null, 2), 'morrow-backup.json', 'application/json');
  toast('Workspace backup downloaded to this device');
};
const mBaseRestore = restoreBackup;
restoreBackup = function (input) {
  const file = input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const d = window.MorrowSecurity.parseBackup(reader.result),
        privateVault = d.privateVault || null;
      delete d.privateVault;
      const count = {
        tasks: d.tasks.length,
        projects: Array.isArray(d.projects) ? d.projects.length : 0,
        meds: Array.isArray(d.meds)
          ? d.meds.length
          : Array.isArray(d.medicationReminders)
            ? d.medicationReminders.length
            : 0,
      };
      if (
        !confirm(
          `Replace this browser’s Morrow data with this backup?\n\n${count.tasks} tasks · ${count.projects} projects · ${count.meds} medication reminders\n\nThe full file is validated before it is applied.`,
        )
      )
        return;
      const validTasks = d.tasks.map((t) => ({
        id: typeof t.id === 'string' && t.id ? t.id : rid(),
        name: String(t.name || 'Untitled task'),
        meta: String(t.meta || ''),
        tag: String(t.tag || 'Task'),
        project: String(t.project || ''),
        due: String(t.due || ''),
      }));
      const validIds = new Set(validTasks.map((t) => t.id));
      tasks = validTasks;
      done = new Set(
        (Array.isArray(d.completed) ? d.completed : Array.isArray(d.done) ? d.done : []).filter(
          (id) => typeof id === 'string' && validIds.has(id),
        ),
      );
      meds = (Array.isArray(d.meds) ? d.meds : Array.isArray(d.medicationReminders) ? d.medicationReminders : [])
        .filter((m) => m && typeof m === 'object')
        .map((m) => ({
          ...m,
          id: typeof m.id === 'string' && m.id ? m.id : rid(),
          name: String(m.name || 'Reminder'),
          time: /^\d{2}:\d{2}$/.test(m.time) ? m.time : '08:00',
        }));
      sessions = Array.isArray(d.sessions) ? d.sessions : Array.isArray(d.focusSessions) ? d.focusSessions : [];
      projects = Array.isArray(d.projects) ? d.projects.filter((x) => typeof x === 'string') : projects;
      prefs = { ...prefs, ...(d.prefs && typeof d.prefs === 'object' ? d.prefs : {}) };
      routineDone = new Set(Array.isArray(d.routineDone) ? d.routineDone : []);
      savedReels = new Set(Array.isArray(d.savedReels) ? d.savedReels : []);
      watchedReels = new Set(Array.isArray(d.watchedReels) ? d.watchedReels : []);
      if (typeof d.routineDate === 'string') saved.routineDate = d.routineDate;
      if (typeof d.soundKind === 'string') soundKind = d.soundKind;
      if (Number.isFinite(Number(d.soundVolume))) soundVolume = Number(d.soundVolume);
      if (typeof d.musicMood === 'string') musicMood = d.musicMood;
      if (d.morrow && typeof d.morrow === 'object') {
        const x = d.morrow;
        mProfile = { ...(x.profile || {}) };
        mCourseDone = new Set(Array.isArray(x.courseDone) ? x.courseDone : []);
        mCourseSelected = Number(x.courseSelected || 0);
        mFocusMethod = x.focusMethod || 'Gentle · 15 / 3';
        mVoiceURI = x.voiceURI || '';
        mVoicePrompts = !!x.voicePrompts;
        mWeather = x.weather || 'clear';
        mSleep = { ...(x.sleep || {}) };
        mCircle = { ...(x.circle || {}) };
        mCare = { ...(x.care || {}) };
        mTomorrow = { ...(x.tomorrow || {}) };
        mTierPreview = x.tierPreview || 'free';
        mReminderSent = { ...(x.reminderSent || {}) };
        mSetupStep = Math.max(0, Math.min(3, Number(x.setupStep) || 0));
        if (typeof mPlanDraft !== 'undefined') mPlanDraft = x.planDraft || null;
        if (typeof mCurrentFocusTaskId !== 'undefined') mCurrentFocusTaskId = x.currentFocusTaskId || '';
      }
      await window.MorrowStorage.restorePrivateVault(privateVault);
      window.MorrowStorage.syncLegacyRoot({
        ...mRootRead(),
        ...d,
        tasks,
        done: [...done],
        meds,
        prefs,
        sessions,
        projects,
        routineDone: [...routineDone],
        savedReels: [...savedReels],
        watchedReels: [...watchedReels],
        soundKind,
        soundVolume,
        musicMood,
      });
      persist();
      mWrite();
      render();
      toast('Morrow backup restored on this device');
    } catch (e) {
      toast(e.message || 'That file is not a valid Morrow backup');
    }
  };
  reader.readAsText(file);
  input.value = '';
};
const mBaseChooseSound = chooseSound;
chooseSound = function (kind) {
  mBaseChooseSound(kind);
  if (kind === 'rain') {
    mWeather = 'rain';
    mWrite();
    render();
  }
};
if ('speechSynthesis' in window)
  speechSynthesis.onvoiceschanged = () => {
    if (page === 'Focus') render();
  };
