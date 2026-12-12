// ---- Lockin icon set: consistent 24px line icons (stroke follows the text colour) -------------
// Replaces the text symbols (✦ ◷ ♫ ...) that looked different on every phone.
const mIconPaths = {
  lift: '<path d="M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  video: '<rect x="3" y="5" width="18" height="14" rx="4"/><path d="M10.5 9.2v5.6l4.6-2.8z"/>',
  games:
    '<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="11.5" r="1"/><circle cx="17.5" cy="13.8" r="1"/>',
  meds: '<rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="M9.6 8.6l4.8 6.8"/>',
  routine: '<path d="M4 18h16"/><path d="M7 18a5 5 0 0110 0"/><path d="M12 5v3M5.6 8.6l2 2M18.4 8.6l-2 2"/>',
  watch: '<rect x="6" y="6" width="12" height="12" rx="4"/><path d="M9 6l1-3h4l1 3M9 18l1 3h4l1-3M12 10v2.5l1.5 1"/>',
  music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  backup:
    '<path d="M7 18a4.5 4.5 0 01-.6-9A6 6 0 0118 9.5a4 4 0 01-1 8.5z"/><path d="M12 11v5M9.8 13.2L12 11l2.2 2.2"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  focus: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>',
  course:
    '<path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5z"/><path d="M4 20.5A2.5 2.5 0 016.5 18H20v3H6.5"/>',
  workday: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h3"/>',
  sleep: '<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',
  circle:
    '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0111 0"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.5 14.4A4.5 4.5 0 0121 19"/>',
  care: '<path d="M12 20s-7-4.3-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.7-7 10-7 10z"/>',
  profile: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0114 0"/>',
  membership: '<path d="M4 8l4 4 4-7 4 7 4-4-2 11H6z"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  play: '<path d="M8 5.5v13l10-6.5z"/>',
  arrow: '<path d="M7 17L17 7M9 7h8v8"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  reset:
    '<path d="M3 12c2.5-3 4.5-3 7 0s4.5 3 7 0 3.5-2 4-2"/><path d="M3 17c2.5-3 4.5-3 7 0s4.5 3 7 0 3.5-2 4-2" opacity=".55"/><path d="M3 7c2.5-3 4.5-3 7 0s4.5 3 7 0 3.5-2 4-2" opacity=".55"/>',
  doctor: '<path d="M6 3v6a4 4 0 008 0V3"/><path d="M10 13v2a5 5 0 0010 0v-2"/><circle cx="20" cy="11" r="2"/>',
  menu: '<path d="M7 3v8M5 3v5a2 2 0 004 0V3M7 11v10"/><path d="M17 21V3c-2.2 1.3-3 4-3 7 0 2 1 3 3 3"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9"/>',
  notes: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  sparkle: '<path d="M12 4l1.6 4.4L18 10l-4.4 1.6L12 16l-1.6-4.4L6 10l4.4-1.6z"/>',
};

function mIcon(name, label = '') {
  const path = mIconPaths[name] || mIconPaths.sparkle;
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg class="m-icon" viewBox="0 0 24 24" ${a11y} fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
}

const icon = {
  home: window.MorrowIcons.icon('home'),
  search: window.MorrowIcons.icon('search'),
  ai: window.MorrowIcons.icon('ai'),
  projects: window.MorrowIcons.icon('projects'),
  tasks: window.MorrowIcons.icon('tasks'),
  grid: window.MorrowIcons.icon('grid'),
  bell: window.MorrowIcons.icon('bell'),
  more: window.MorrowIcons.icon('more'),
  close: window.MorrowIcons.icon('close'),
  sliders: window.MorrowIcons.icon('sliders'),
};
const seedTasks = [
  { name: 'Read chapter 4', meta: 'Today · Biology', tag: 'Study', example: true },
  { name: 'Send project update', meta: 'Today · 2:00 PM', tag: 'Work', example: true },
  { name: 'Prepare for seminar', meta: 'Tomorrow', tag: 'Priority', example: true },
];
let saved = window.MorrowStorage.readLegacyRoot();
let page = 'Home',
  projectName = '',
  filter = 'To Do',
  running = false,
  selectedMinutes = 25,
  secs = 25 * 60,
  timerId = null,
  tasks = (saved.tasks || seedTasks).map((t) => ({ ...t, id: t.id || `t${Math.random().toString(36).slice(2)}` })),
  done = new Set((saved.done || []).filter((x) => typeof x === 'string')),
  meds = saved.meds || [],
  prefs = { theme: 'dark', simple: false, quiet: false, large: false, dyslexia: false, ...(saved.prefs || {}) },
  sessions = saved.sessions || [],
  projects = saved.projects || ['Coursework', 'Product launch', 'Personal'],
  routineDone = new Set(saved.routineDate === todayKey() ? saved.routineDone || [] : []),
  savedReels = new Set(saved.savedReels || []),
  watchedReels = new Set(saved.watchedReels || []),
  soundKind = saved.soundKind || 'rain',
  soundVolume = Number(saved.soundVolume ?? 0.22),
  soundPlaying = false,
  musicMood = saved.musicMood === 'instrumental' ? 'focus instrumental' : saved.musicMood || 'focus instrumental',
  reelIndex = Number(saved.reelIndex ?? -1),
  reelElapsed = 0,
  reelPlaying = false,
  reelTimer = null,
  audioContext = null,
  soundMaster = null,
  soundNodes = [],
  reelStartedAt = 0,
  planDraft = [];
function persist() {
  const root = {
    ...window.MorrowStorage.readLegacyRoot(),
    tasks,
    done: [...done],
    meds,
    prefs,
    sessions,
    projects,
    routineDate: todayKey(),
    routineDone: [...routineDone],
    savedReels: [...savedReels],
    watchedReels: [...watchedReels],
    soundKind,
    soundVolume,
    musicMood,
    reelIndex,
  };
  window.MorrowStorage.syncLegacyRoot(root);
}
const lessons = [
  {
    title: 'The five-minute door',
    hook: 'Big task? Don’t solve it yet.',
    scenes: [
      'Open the thing you need.',
      'Find one tiny visible action.',
      'Try five minutes, then decide.',
      'A beginning counts.',
    ],
    icon: ['▤', '↗', '◷', '✓'],
    action: 'Start five minutes',
    run: 'startFive',
    duration: 18000,
    category: 'Start',
  },
  {
    title: 'Park the pop-up thought',
    hook: 'A new thought just arrived?',
    scenes: [
      'Catch only its headline.',
      'Drop it in Quick Capture.',
      'Return to your task, or choose later.',
      'You do not have to hold it in mind.',
    ],
    icon: ['✦', '✎', '⌂', '✓'],
    action: 'Capture a thought',
    run: 'openModal',
    duration: 20000,
    category: 'Reset',
  },
  {
    title: 'Make time visible',
    hook: 'Choose a short, kind container.',
    scenes: [
      'Name one next step.',
      'Choose a timer that feels doable.',
      'Let the timer hold the time for you.',
      'Pause when it ends; choose what next.',
    ],
    icon: ['◷', '↓', '◴', '✓'],
    action: 'Try 15 minutes',
    run: 'startFifteen',
    duration: 20000,
    category: 'Time',
  },
  {
    title: 'Clear one lane',
    hook: 'Too many things on screen?',
    scenes: [
      'Hide the extra panels.',
      'Keep one next step in view.',
      'Make the screen quieter.',
      'Turn simple mode on when you need it.',
    ],
    icon: ['⊞', '▰', '◌', '✓'],
    action: 'Make my screen simpler',
    run: 'calmScreen',
    duration: 18000,
    category: 'Reset',
  },
  {
    title: 'A body double, your way',
    hook: 'Company can help a task feel less floaty.',
    scenes: [
      'Ask someone to sit nearby.',
      'Or join a quiet work call.',
      'Pick one small task together.',
      'No score. Just company.',
    ],
    icon: ['◉', '⌁', '→', '✓'],
    action: 'Plan a focus block',
    run: 'startFive',
    duration: 22000,
    category: 'Work',
  },
  {
    title: 'The gentle return',
    hook: 'Lost your place? No catch-up required.',
    scenes: [
      'Pause for one breath.',
      'Name the next visible action.',
      'Make that action smaller.',
      'Start again from here.',
    ],
    icon: ['Ⅱ', '◌', '↘', '✦'],
    action: 'Find one next step',
    run: 'goAssistant',
    duration: 20000,
    category: 'Reset',
  },
  {
    title: 'Make the next step visible',
    hook: 'A task can feel lighter when the first move is concrete.',
    scenes: [
      'Choose one task.',
      'Name what your hands will do first.',
      'Put the needed item within reach.',
      'Begin there, not at the finish line.',
    ],
    icon: ['▤', '⌕', '↗', '✓'],
    action: 'Make a small-step plan',
    run: 'goAssistant',
    duration: 20000,
    category: 'Start',
  },
  {
    title: 'Study with active recall',
    hook: 'Try remembering before rereading.',
    scenes: [
      'Pick one small topic.',
      'Close your notes for a moment.',
      'Write what comes to mind.',
      'Check one gap, then take a pause.',
    ],
    icon: ['▧', '✎', '◷', '✓'],
    action: 'Start a study block',
    run: 'startFifteen',
    duration: 22000,
    category: 'Study',
  },
  {
    title: 'Return after a switch',
    hook: 'Switching tasks happens. Leave yourself a bookmark.',
    scenes: [
      'Write the task you are leaving.',
      'Add one next action.',
      'Name where to find it.',
      'Returning can start with that note.',
    ],
    icon: ['⇄', '✎', '⌂', '✓'],
    action: 'Capture a return note',
    run: 'openModal',
    duration: 20000,
    category: 'Work',
  },
  {
    title: 'Build in a little buffer',
    hook: 'A plan works better with breathing room.',
    scenes: [
      'Choose up to three anchors.',
      'Leave space between them.',
      'Keep one thing optional.',
      'Move the plan when life changes.',
    ],
    icon: ['◷', '▤', '◌', '✓'],
    action: 'Plan tomorrow',
    run: 'tomorrow',
    duration: 22000,
    category: 'Time',
  },
  {
    title: 'Close the day gently',
    hook: 'A small closing cue can make tomorrow easier to enter.',
    scenes: [
      'Save one loose thought.',
      'Choose tomorrow’s first small step.',
      'Put one useful item ready.',
      'Let the rest wait until morning.',
    ],
    icon: ['☾', '✎', '⌂', '✓'],
    action: 'Make tomorrow less blank',
    run: 'tomorrow',
    duration: 22000,
    category: 'Sleep',
  },
  {
    title: 'Give hyperfocus a soft edge',
    hook: 'Deep focus can be useful. Give yourself an easy way to pause.',
    scenes: [
      'Choose a stopping cue.',
      'Keep water or a stretch nearby.',
      'Decide what “enough for now” means.',
      'Continue or pause by choice.',
    ],
    icon: ['◉', '◷', '↘', '✓'],
    action: 'Choose a focus rhythm',
    run: 'startFifteen',
    duration: 22000,
    category: 'Strengths',
  },
  {
    title: 'Lower one distraction',
    hook: 'Change one thing in your space, not everything.',
    scenes: [
      'Notice what pulls your attention.',
      'Move one cue out of sight.',
      'Keep the next tool close.',
      'See if that feels easier.',
    ],
    icon: ['⊞', '↗', '▤', '✓'],
    action: 'Start a short focus block',
    run: 'startFive',
    duration: 20000,
    category: 'Work',
  },
  {
    title: 'Reset between tasks',
    hook: 'A brief transition can help your attention catch up.',
    scenes: [
      'Finish or park the current thought.',
      'Stand, stretch, or look away.',
      'Choose the next task.',
      'Start with one visible action.',
    ],
    icon: ['Ⅱ', '↗', '▤', '✓'],
    action: 'Try a short reset',
    run: 'startFive',
    duration: 20000,
    category: 'Reset',
  },
];
const soundLabels = { rain: 'Soft rain', brown: 'Brown noise', tone: 'Soft tone', off: 'Silent' };
function renderNav() {
  document.getElementById('nav').innerHTML = ['Home', 'Search', 'AI', 'Projects', 'Tasks']
    .map(
      (n) =>
        `<button type="button" aria-label="${n === 'AI' ? 'Quick Capture' : n}" class="navitem ${page === n ? 'active' : ''} ${n === 'AI' ? 'ai' : ''}" onclick="go('${n === 'AI' ? 'Quick Capture' : n}')"><span class="navicon">${icon[n.toLowerCase()]}</span>${n === 'AI' ? '' : `<span>${n}</span>`}</button>`,
    )
    .join('');
}
function soundControls() {
  return `<div class="card music-player"><div class="row"><div><h3 class="section-title">Sound for this block</h3><div class="meta">${soundPlaying ? 'Playing · ' + soundLabels[soundKind] : 'Choose a local soundscape'}</div></div><span class="lime">♫</span></div><p class="small">Made in Lockin. No track upload or music account needed.</p><div class="soundrow">${Object.entries(
    soundLabels,
  )
    .map(
      ([k, label]) =>
        `<button class="soundchip ${soundKind === k ? 'selected' : ''}" onclick="chooseSound('${k}')">${label}</button>`,
    )
    .join(
      '',
    )}</div><div class="row"><span class="small">Volume</span><span class="small">${Math.round(soundVolume * 100)}%</span></div><input class="volume" aria-label="Soundscape volume" type="range" min="0" max="0.55" step="0.01" value="${soundVolume}" oninput="setSoundVolume(this.value)"><div class="row" style="margin-top:10px"><button class="primary-wide" onclick="${soundPlaying ? 'stopSound()' : 'startSound()'}">${soundPlaying ? '■ Stop sound' : '▶ Play sound'}</button><button class="toggle" onclick="go('Music')">Music apps ↗</button></div></div>`;
}
function header(title, sub = '') {
  return `<div class="pagehead"><div><h1>${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div></div>`;
}
function taskRows(list = tasks) {
  return list
    .map(
      (t) =>
        `<div class="task"><button class="check ${done.has(t.id) ? 'done' : ''}" aria-label="${done.has(t.id) ? 'Mark active' : 'Mark done'}: ${esc(t.name)}" onclick="toggle('${t.id}')">${done.has(t.id) ? '✓' : ''}</button><div><div class="taskname ${done.has(t.id) ? 'completed-task' : ''}">${esc(t.name)}</div><div class="meta">${esc(t.meta || '')}</div></div><span class="tag">${esc(t.tag || 'Task')}</span></div>`,
    )
    .join('');
}
function esc(s) {
  return window.MorrowSecurity.escapeHtml(s);
}
function render() {
  document.body.dataset.theme = prefs.theme || 'dark';
  document.body.classList.toggle('dyslexia', !!prefs.dyslexia);
  document.body.classList.toggle('simple', !!prefs.simple);
  document.body.classList.toggle('quiet', !!prefs.quiet);
  document.body.classList.toggle('large-text', !!prefs.large);
  renderNav();
  const c = document.getElementById('content');
  if (page === 'Home')
    c.innerHTML = `<div class="toprow"><button class="circle" aria-label="Open tools" onclick="go('More')">${icon.grid}</button><div class="pill" onclick="go('Tasks')">▣ &nbsp;${tasks.filter((t) => !done.has(t.id)).length} Active Tasks</div><div class="spacer"></div><button class="circle" onclick="go('Medication')">♧</button><div class="avatar" onclick="go('Settings')">🙂</div></div><div class="eyebrow">A fresh start, at your pace</div><h1 class="title">Let’s Build<br><span class="lime">Momentum</span> Today</h1><div class="card assistant"><div class="assistant-copy"><h3>Your Lockin guide</h3><p>Need a first step? Let’s make it smaller and easier to begin.</p><button class="ask" onclick="go('AI Assistant')">Find my first step</button></div><div class="plant">🌿</div><div class="orb">✧</div></div><div class="card progress"><div class="row"><h3 class="section-title">Today’s Progress</h3><span class="datechip">A little counts</span></div><div class="row" style="margin-top:12px"><span class="small">${done.size}/${tasks.length} steps · Your pace</span><span class="percent">${tasks.length ? Math.round((done.size / tasks.length) * 100) : 0}%</span></div><div class="bar" data-progress="${tasks.length ? Math.round((done.size / tasks.length) * 100) : 0}"></div></div><div class="taskbox"><div class="row taskhead"><h3 class="section-title">Your next steps</h3><a class="small" onclick="go('Tasks')">See all</a></div>${taskRows(tasks.filter((t) => !done.has(t.id)).slice(0, 2))}<button class="capture-btn" style="margin:9px 10px;width:calc(100% - 20px)" onclick="openModal()">＋ Catch a thought</button></div><div class="card priority" style="margin-top:12px" onclick="go('Medication')"><div class="row"><h3 class="section-title">Medication & reminders</h3><span class="small">${meds.length ? 'Manage' : 'Set up'}</span></div><div class="taskname" style="margin-top:12px">${meds.length ? `${meds.length} personal reminder${meds.length === 1 ? '' : 's'} set` : 'Only if you choose · add your prescribed schedule'}</div><div class="meta">Your clinician’s instructions stay in charge</div></div>`;
  else if (page === 'Quick Capture')
    c.innerHTML = `<div class="toprow"><button class="circle" onclick="go('Home')">×</button><div class="spacer"></div><button class="circle" onclick="toast('Capture settings')">···</button></div>${header('Quick Capture', 'Capture now. Choose your next step later')}<div class="capture-card card"><div class="capture-prompt">What would you like to capture?</div><div class="capture-actions"><button class="capture-btn" onclick="openModal()"><span>▤</span>Type</button><button class="capture-btn" onclick="voice()"><span>♩</span>Speak</button><button class="capture-btn" onclick="upload()"><span>♧</span>Upload</button></div></div><div class="suggest">Helpful next steps</div><div class="grid">${[
      ['✓', 'Explore a topic', 'Open curated learning resources'],
      ['▤', 'Save a note', 'Capture meeting notes for later'],
      ['▥', 'Capture by voice', 'Use speech-to-text if your browser supports it'],
      ['▧', 'Add a file', 'Keep a local reminder to review it'],
      ['⌕', 'Learn a strategy', 'Open trusted ADHD resources'],
      ['↗', 'Save a link', 'Capture a link for later'],
    ]
      .map(
        (a, i) =>
          `<div class="suggestion" onclick="captureAction(${i})"><div class="symbol">${a[0]} <span style="float:right;color:#a2d728">↗</span></div><strong>${a[1]}</strong><span>${a[2]}</span></div>`,
      )
      .join('')}</div>`;
  else if (page === 'Tasks' && filter === 'Team Task')
    c.innerHTML = `<div class="toprow"><button class="circle" aria-label="Tools and options" onclick="go('More')">${mIcon('grid')}</button><div class="spacer"></div><button class="circle" aria-label="Connections and backup" onclick="go('Connections')">${mIcon('backup')}</button><button class="circle" aria-label="Add a task" onclick="openModal()">${mIcon('plus')}</button></div>${header('Tasks')}<div class="tabs">${['My Tasks', 'Projects'].map((x) => `<button class="tab ${filter === x ? 'active' : ''}" onclick="filter='${x}';render()">${x}</button>`).join('')}</div><div class="card priority"><div class="eyetag">Team space</div><h3 class="section-title" style="margin-top:8px">A quieter place to coordinate</h3><p class="small">Shared tasks need a secure account and sync service. This preview keeps your lists on this device.</p><button class="toggle" onclick="go('Connections')">Explore connection options</button></div>`;
  else if (page === 'Tasks' && filter === 'Projects')
    c.innerHTML = `${header('Project tasks', 'Pick one project to see its next steps.')}<div class="tabs">${['My Tasks', 'Projects'].map((x) => `<button class="tab ${filter === x ? 'active' : ''}" onclick="filter='${x}';render()">${x}</button>`).join('')}</div>${projects.map((p, i) => `<div class="card toolcard" onclick="openProjectIndex(${i})"><div class="section-title">${esc(p)}</div><div class="meta">${tasks.filter((t) => t.project === p).length} steps</div></div>`).join('')}`;
  else if (page === 'Tasks')
    c.innerHTML = `<div class="toprow"><button class="circle" aria-label="Tools and options" onclick="go('More')">${mIcon('grid')}</button><div class="spacer"></div><button class="circle" aria-label="Filters" onclick="toast('Task filters are ready in My Tasks')">${mIcon('filter')}</button><button class="circle" aria-label="Add a task" onclick="openModal()">${mIcon('plus')}</button></div>${header('Tasks')}<div class="tabs">${['My Tasks', 'Projects'].map((x) => `<button class="tab ${filter === x ? 'active' : ''}" onclick="filter='${x}';render()">${x}</button>`).join('')}</div><div class="row" style="margin:4px 0 13px"><h3 class="section-title">Your week, in focus</h3><span class="small" onclick="go('History')">View history</span></div><div class="card task-focus"><div class="row"><div><h3 class="section-title">Focus sessions</h3><div class="meta">${weeklyMinutes()} minutes logged · no streak to maintain</div></div><span class="percent" style="font-size:20px">${weeklySessions()} ${weeklySessions() === 1 ? 'session' : 'sessions'}</span></div><div class="chart">${weekData()
      .map(
        (d) =>
          `<div class="day"><span class="bub">${d.minutes ? d.minutes + 'm' : ''}</span><div class="barbg"></div><div class="barfill" data-height="${d.height}"></div><span class="daylabel">${d.label}</span></div>`,
      )
      .join(
        '',
      )}</div><button class="focusbutton" onclick="go('Focus')">${mIcon('focus')} Start a focus session</button></div><div class="card priority"><div class="row"><h3>Top Priority</h3><span class="small">${tasks.filter((t) => !done.has(t.id)).length} open</span></div>${taskRows(tasks.filter((t) => !done.has(t.id)))}</div>`;
  else if (page === 'Focus')
    c.innerHTML = `${header('Focus', 'One thing at a time. You can begin again anytime.')}<div class="tabs">${[5, 15, 25, 45].map((n) => `<button class="tab ${secs === n * 60 ? 'active' : ''}" onclick="setTimer(${n})">${n} min</button>`).join('')}</div><div class="timer-ring"><div><div class="timer" id="timer" aria-live="polite">${timeFmt()}</div><div class="notice">${running ? 'You’re doing great. Stay with this moment.' : 'Ready when you are'}</div></div></div><div class="timer-controls"><button class="control" onclick="resetTimer()">Reset</button><button class="control primary" onclick="toggleTimer()">${running ? 'Pause' : 'Start focus'}</button></div>${soundControls()}<div class="card progress"><h3 class="section-title">A gentle restart</h3><p class="small">Got distracted? That’s okay. Take one breath, then return to your next small step.</p><button class="capture-btn" style="width:100%" onclick="go('History')">View session history</button></div>`;
  else if (page === 'Projects')
    c.innerHTML = `${header('Projects', 'Give related tasks a home.')}<button class="focusbutton" style="margin:0 0 14px" onclick="addProject()">＋ &nbsp;New project</button>${projects
      .map((p, i) => {
        let n = tasks.filter((t) => t.project === p).length;
        return `<div class="card toolcard" onclick="openProjectIndex(${i})"><div class="row"><div><div class="section-title">${esc(p)}</div><div class="meta">${n} task${n === 1 ? '' : 's'} · saved on this device</div></div><span class="lime">↗</span></div><div class="bar project-progress" data-progress="${n ? 45 : 0}"></div></div>`;
      })
      .join('')}`;
  else if (page === 'Project') {
    let list = tasks.filter((t) => t.project === projectName);
    c.innerHTML = `<div class="toprow"><button class="circle" onclick="go('Projects')">‹</button></div>${header(esc(projectName), 'Keep the next step small.')}<button class="focusbutton" style="margin:0 0 14px" onclick="openModal()">＋ &nbsp;Add a project task</button>${list.length ? taskRows(list) : '<div class="card priority"><div class="taskname">A clean slate</div><div class="meta">Add one small next step whenever you’re ready.</div></div>'}`;
  } else if (page === 'Search')
    c.innerHTML = `${header('Search', 'Find a task, idea, or saved note.')}<input aria-label="Search your tasks" placeholder="⌕  Search your space" style="width:100%;padding:15px;border-radius:16px;background:#ffffff0c;border:1px solid #ffffff16;color:white;font:14px 'DM Sans';outline:0" oninput="searchTasks(this.value)"><div id="searchResults" style="margin-top:14px">${taskRows()}</div>`;
  else if (page === 'Discover')
    c.innerHTML = `${header('Discover', 'Small, practical ideas for the way your brain works.')}<div class="card assistant" style="height:auto;min-height:143px"><div class="assistant-copy"><h3>ADHD, explained</h3><p>Clear, supportive learning. Sample content, not medical advice.</p><button class="ask" onclick="go('Videos')">Watch a short lesson</button></div><div class="orb">✧</div></div><div class="suggest">Try a small strategy</div><div class="grid">${[
      ['01', 'Make starting easier', 'Try a tiny first step.', "go('AI Assistant')"],
      ['02', 'Reset your attention', 'Try a short focus block.', 'startFive()'],
      ['03', 'Reduce visual clutter', 'Show fewer things at once.', "setPref('simple')"],
      ['04', 'Study in small rounds', 'Pick a short timer.', 'startFifteen()'],
    ]
      .map(
        (p) =>
          `<button class="suggestion" style="text-align:left;color:inherit" onclick="${p[3]}"><div class="symbol lime">${p[0]}</div><strong>${p[1]}</strong><span>${p[2]}</span></button>`,
      )
      .join(
        '',
      )}</div><a class="small" href="https://www.leicspart.nhs.uk/while-you-wait/adhd/strategies-and-support/" target="_blank" rel="noopener">Read practical strategies from an NHS partnership ↗</a>`;
  else if (page === 'More')
    c.innerHTML = `${header('Your space', 'The right tool for this moment.')}<div class="grid"><div class="suggestion" onclick="go('Videos')"><div class="symbol lime">${mIcon('lift')}</div><strong>Daily Lift</strong><span>Original animated mini-lessons</span></div><div class="suggestion" onclick="go('Lessons')"><div class="symbol lime">${mIcon('video')}</div><strong>Video lessons</strong><span>Animated, spoken, with captions</span></div><div class="suggestion" onclick="go('Games')"><div class="symbol lime">${mIcon('games')}</div><strong>Focus games</strong><span>Two-minute warm-ups</span></div><div class="suggestion" onclick="go('Medication')"><div class="symbol lime">${mIcon('meds')}</div><strong>Medication reminders</strong><span>Your plan, on your terms</span></div><div class="suggestion" onclick="go('Routine')"><div class="symbol lime">${mIcon('routine')}</div><strong>Gentle routines</strong><span>Make the first step visible</span></div><div class="suggestion" onclick="go('Watch')"><div class="symbol lime">${mIcon('watch')}</div><strong>Watch companion</strong><span>A glanceable wearable preview</span></div><div class="suggestion" onclick="go('Music')"><div class="symbol lime">${mIcon('music')}</div><strong>Music for focus</strong><span>Soundscapes and your music apps</span></div><div class="suggestion" onclick="go('Connections')"><div class="symbol lime">${mIcon('backup')}</div><strong>Connections & backup</strong><span>Move your data when you choose</span></div><div class="suggestion" onclick="go('Settings')"><div class="symbol lime">${mIcon('settings')}</div><strong>Your experience</strong><span>Set the app to feel right</span></div></div><div class="card priority" style="margin-top:13px"><div class="eyetag">Built around real life</div><p class="small">No streaks to lose. No catching up. Every return is a new starting point.</p></div>`;
  else if (page === 'Medication')
    c.innerHTML = `${header('Medication reminders', 'A local nudge for a schedule you set.')}<div class="card" style="padding:15px"><div class="eyetag">Your clinician’s directions come first</div><p class="small">Add only a medicine and time already prescribed to you. Lockin never suggests a medicine, dose, or schedule. Stored on this device. ${window.MorrowStorage.isPrivateVaultEnabled() ? 'Encrypted by your passcode while locked.' : 'Not encrypted unless you turn on private protection in Settings.'}</p><label class="small" for="medName">Reminder label</label><input id="medName" class="field" placeholder="e.g. Morning medication"><label class="small" for="medTime">Time</label><input id="medTime" class="field" type="time" value="08:00"><button class="primary-wide" onclick="addMed()">＋ Add reminder</button></div><div class="row" style="margin:18px 0 8px"><h3 class="section-title">Your reminders</h3><span class="small">${meds.length}</span></div>${meds.length ? meds.map((m) => `<div class="card med-row"><div class="lime">◷</div><div style="flex:1"><div class="taskname">${esc(m.name)}</div><div class="meta">${m.time} · every day · set by you</div></div><button class="toggle" onclick="markMed('${m.id}')">${m.last === todayKey() ? '✓ Logged' : 'Taken'}</button><button class="toggle" onclick="removeMed('${m.id}')">×</button></div>`).join('') : `<div class="card" style="padding:16px"><div class="taskname">No reminders added</div><div class="meta">That’s completely fine. Add one only if it would help you.</div></div>`}<div class="card priority" style="margin-top:13px"><div class="row"><h3 class="section-title">Gentle notifications</h3><button class="toggle" onclick="enableReminders()">${'Notification' in window && Notification.permission === 'granted' ? 'Enabled' : 'Turn on'}</button></div><div class="meta">Works while this app is open in this browser. A wearable or closed-app alarm needs a native app connection.</div></div><div class="notice" style="margin:12px 0">For missed or late doses, follow your medicine’s instructions or ask your pharmacist. This app will never tell you to double a dose.</div>`;
  else if (page === 'Routine')
    c.innerHTML = `${header('A gentle routine', 'Choose a tiny anchor. Skip or change any step.')}<div class="eyetag">A 3-step soft start</div>${[
      ['Open the curtains', 'Let daylight in if that feels good.'],
      ['Choose one next step', 'Write it down; park the rest for later.'],
      ['Start for five minutes', 'You can stop when the timer ends.'],
    ]
      .map(
        (r, i) =>
          `<div class="card med-row"><button class="check ${routineDone.has(i) ? 'done' : ''}" aria-label="Complete ${r[0]}" onclick="toggleRoutine(${i})">${routineDone.has(i) ? '✓' : ''}</button><div><div class="taskname">${r[0]}</div><div class="meta">${r[1]}</div></div></div>`,
      )
      .join(
        '',
      )}<button class="focusbutton" onclick="setTimer(5);go('Focus')">Start a five-minute beginning</button><p class="small">Short starts and external reminders are practical strategies some people find useful. Try what fits; leave what doesn’t.</p>`;
  else if (page === 'Watch')
    c.innerHTML = `${header('Watch companion', 'The glanceable version of your next step.')}<div class="watchframe"><div class="watchapp">LOCKIN · RIGHT NOW</div><div style="font:600 13px Manrope;margin-top:14px">${tasks.find((t) => !done.has(t.id)) ? esc(tasks.find((t) => !done.has(t.id)).name) : 'You’re all caught up'}</div><div class="timer" id="watchTimer">${timeFmt()}</div><div class="small">One small step. Your pace.</div><button class="primary-wide" style="margin-top:17px" onclick="toggleTimer();render()">${running ? 'Pause' : 'Start'}</button><button class="toggle" style="margin-top:12px" onclick="completeNextTask()">✓ &nbsp;Mark this step done</button></div><div class="card priority"><div class="taskname">Wearable preview</div><div class="meta">This interactive mock watch runs on this screen. Real Apple Watch, Wear OS, health data, and haptic sync require native companion apps and permissions.</div></div>`;
  else if (page === 'Settings')
    c.innerHTML = `${header('Make it yours', 'A calmer screen is only one tap away.')}<div class="card priority appearance-card"><div class="taskname">Appearance</div><div class="meta">Choose the amount of contrast and visual detail that feels comfortable.</div><div class="appearance-options"><button class="toggle ${prefs.theme === 'dark' ? 'active' : ''}" aria-pressed="${prefs.theme === 'dark'}" onclick="setTheme('dark')">Dark</button><button class="toggle ${prefs.theme === 'light' ? 'active' : ''}" aria-pressed="${prefs.theme === 'light'}" onclick="setTheme('light')">Light</button><button class="toggle ${prefs.theme === 'low' ? 'active' : ''}" aria-pressed="${prefs.theme === 'low'}" onclick="setTheme('low')">Low stimulation</button></div></div><div class="card med-row"><div style="flex:1"><div class="taskname">Simpler home</div><div class="meta">Show fewer sections</div></div><button class="m-switch" role="switch" aria-checked="${!!prefs.simple}" aria-label="Simpler home" onclick="setPref('simple')"><span class="m-switch-knob"></span></button></div><div class="card med-row"><div style="flex:1"><div class="taskname">Low stimulation</div><div class="meta">Reduce decorative motion and glow</div></div><button class="m-switch" role="switch" aria-checked="${!!prefs.quiet}" aria-label="Low stimulation" onclick="setPref('quiet')"><span class="m-switch-knob"></span></button></div><div class="card med-row"><div style="flex:1"><div class="taskname">Larger text</div><div class="meta">Increase text size in this preview</div></div><button class="m-switch" role="switch" aria-checked="${!!prefs.large}" aria-label="Larger text" onclick="setPref('large')"><span class="m-switch-knob"></span></button></div><div class="card med-row"><div style="flex:1"><div class="taskname">Dyslexia-friendly spacing</div><div class="meta">More open line spacing and less dense text</div></div><button class="m-switch" role="switch" aria-checked="${!!prefs.dyslexia}" aria-label="Dyslexia-friendly spacing" onclick="setPref('dyslexia')"><span class="m-switch-knob"></span></button></div><div class="card priority" style="margin-top:13px"><div class="taskname">Privacy by default</div><div class="meta">Tasks and reminders stay in this browser’s local storage. Don’t use a shared device for sensitive reminders. Export or clear your data any time.</div><button class="toggle" style="margin-top:13px" onclick="clearData()">Clear my local data</button></div>`;
  else if (page === 'Connections')
    c.innerHTML = `${header('Your data, your choice', 'Useful ways to move your information today.')}<button class="focusbutton" style="margin-top:0" onclick="exportBackup()">↓ &nbsp;Download a backup</button><button class="focusbutton" style="margin-top:10px;background:#ffffff12;color:white" onclick="exportCalendar()">↗ &nbsp;Export tasks to calendar (.ics)</button><button class="focusbutton" style="margin-top:10px;background:#ffffff12;color:white" onclick="document.getElementById('backupInput').click()">↑ &nbsp;Restore a backup</button><button class="focusbutton" style="margin-top:10px;background:#ffffff12;color:white" onclick="shareTasks()">⇧ &nbsp;Share today’s list</button><button class="focusbutton" style="margin-top:10px;background:#ffffff12;color:white" onclick="installApp()">＋ &nbsp;Add to home screen</button><div class="card priority" style="margin-top:15px"><div class="taskname">Coming next: choose your connections</div><div class="meta">Calendar sync, cloud backup, email, smart home, and true watch sync need secure integrations and account setup. This standalone preview does not claim they’re connected.</div><div class="eyetag" style="margin-top:12px">Nothing is sent until you choose an export or share action.</div></div>`;
  else if (page === 'Videos') {
    let li = reelIndex < 0 ? dailyReelIndex() : reelIndex,
      l = lessons[li];
    c.innerHTML = `${header('Daily Lift', 'Original animated mini-lessons. Captions are always on.')}<div class="row" style="margin:4px 0 10px"><span class="eyetag">TODAY’S IDEA · ${watchedReels.size} explored · no streaks</span><button class="toggle" onclick="go('SavedLessons')">★ My shelf · ${savedReels.size}</button></div><div class="reel-wrap"><div class="reel-stage" id="reelStage" data-reel="${li % 4}" data-scene="0"><div class="reel-top"><span class="reel-index">LOCKIN MINI-REEL · ${Math.round(l.duration / 1000)} SEC</span><button class="toggle" aria-label="${savedReels.has(li) ? 'Remove from' : 'Save to'} my shelf" onclick="toggleSavedReel(${li})">${savedReels.has(li) ? '★ Saved' : '☆ Save'}</button></div><div class="reel-art"><div class="reel-object"><span id="reelIcon">${l.icon[0]}</span></div></div><div class="reel-copy"><div class="eyetag">A SMALL IDEA TO TRY</div><h2>${esc(l.title)}</h2><p id="reelCaption" aria-live="polite">${esc(l.hook)}</p><div class="reel-progress"><i id="reelProgress"></i></div></div></div><div class="reel-controls"><button class="primary-wide" id="reelPlayButton" onclick="toggleReel()">${mReelVoice ? '▶ Play with voice' : '▶ Play mini-reel'}</button><button class="toggle" onclick="replayReel()">↺ Replay</button>${mReelVoiceButton()}</div><div class="row" style="margin:8px 0"><span class="small">${esc(l.scenes[Math.min(3, Math.floor((reelElapsed / l.duration) * 4))])}</span><button class="toggle" onclick="runLesson()">Try this now ↗</button></div></div><div class="eyetag">PICK YOUR NEXT MINI-REEL</div><div class="lesson-list">${lessons.map((x, i) => `<button class="lesson-pick ${i === li ? 'current' : ''}" data-topic="${mCategoryForLesson(x)}" ${mReelTopic === 'All' || mReelTopic === mCategoryForLesson(x) ? '' : 'hidden'} onclick="loadReel(${i})"><span>${i === dailyReelIndex() ? 'TODAY’S PICK' : 'MINI-REEL'} · ${Math.round(x.duration / 1000)} SEC</span><b>${esc(x.title)}</b><span>${esc(x.hook)}</span></button>`).join('')}</div><button class="toggle" onclick="go('Music')">♫ Pair this with a focus sound</button><div class="card priority" style="margin-top:12px"><div class="eyetag">From trusted educators</div><a class="small" href="https://www.adhdadult.uk/video-guides/" target="_blank" rel="noopener">ADHDadultUK video guides ↗</a><p class="meta">External sources open at their publisher. Lockin’s animated lessons are original learning prompts, not treatment or medical advice.</p><a class="small" href="https://www.leicspart.nhs.uk/while-you-wait/adhd/strategies-and-support/" target="_blank" rel="noopener">NHS practical strategies ↗</a></div>`;
  } else if (page === 'SavedLessons')
    c.innerHTML = `${header('My mini-reel shelf', 'Keep the ideas you want to return to.')}<button class="toggle" onclick="go('Videos')">‹ Back to Daily Lift</button>${savedReels.size ? [...savedReels].map((i) => `<button class="card lesson-pick" style="display:block;width:100%;max-width:none;margin:9px 0" onclick="loadReel(${i})"><span>YOUR SAVED IDEA</span><b>${esc(lessons[i].title)}</b><span>${esc(lessons[i].hook)}</span></button>`).join('') : '<div class="card priority"><h3 class="section-title">Nothing saved yet</h3><p class="small">Tap ☆ Save on any mini-reel and it will be here for later.</p></div>'}`;
  else if (page === 'Music')
    c.innerHTML = `${header('Music for focus', 'Sound that fits this session, your way.')}<div class="card priority"><div class="eyetag">START HERE · PRIVATE SOUNDSCAPES</div><p class="small">Generate soft rain, low brown noise, or a gentle tone right here. Tap Play to start; nothing autoplays. Soundscapes run while Lockin stays open.</p></div>${soundControls()}<div class="card priority" style="margin-top:14px"><div class="eyetag">OPEN YOUR MUSIC APP</div><h3 class="section-title" style="margin-top:7px">Keep using the music you love</h3><p class="small">Choose a style, then open your music app. Your focus timer stays here; local soundscapes pause when you hand off.</p><label for="musicMood" class="small">Choose a music mood</label><select class="field" id="musicMood" onchange="setMusicMood(this.value)">${[
      ['focus instrumental', 'Instrumental focus'],
      ['lofi beats', 'Lo-fi beats'],
      ['ambient music', 'Ambient'],
      ['nature sounds', 'Nature sounds'],
      ['music I already love', 'My own favorites'],
    ]
      .map((x) => `<option value="${esc(x[0])}" ${musicMood === x[0] ? 'selected' : ''}>${x[1]}</option>`)
      .join('')}</select>${[
      ['Spotify', 'S', 'https://open.spotify.com/search/'],
      ['Apple Music', '♫', 'https://music.apple.com/search?term='],
      ['YouTube Music', '▶', 'https://music.youtube.com/search?q='],
    ]
      .map(
        (x) =>
          `<a class="card music-service" href="${x[2]}${encodeURIComponent(musicMood)}" target="_blank" rel="noopener" onclick="pauseForProvider()"><span class="service-dot">${x[1]}</span><span><b class="taskname">${x[0]}</b><span class="meta" style="display:block">Search “${esc(musicMood)}” in ${x[0]}</span></span><span class="service-open">Open ↗</span></a>`,
      )
      .join(
        '',
      )}<p class="notice">These links open the selected provider. Direct playback controls need its approved developer integration and your sign-in; this preview never asks for your music password.</p></div>`;
  else if (page === 'History')
    c.innerHTML = `${header('Focus history', 'Every session counts, including the short ones.')}<div class="card progress"><div class="row"><h3 class="section-title">Sessions logged here</h3><span class="datechip">${sessions.length}</span></div>${
      sessions.length
        ? sessions
            .slice(0, 20)
            .map((x) => `<div class="substep">${new Date(x.date).toLocaleString()} · ${x.minutes} minute focus</div>`)
            .join('')
        : '<p class="small">Your first focus session will show up here. There’s no streak to maintain.</p>'
    }</div><button class="focusbutton" onclick="go('Focus')">Start a gentle session</button>`;
  else
    c.innerHTML = `${header('AI Assistant', 'A thoughtful space to plan your next step.')}<div class="card" style="padding:18px;margin-top:10px"><div class="lime" style="font-size:26px">✧</div><h3 class="section-title" style="margin-top:12px">Make the first step smaller</h3><p class="sub">This preview uses a simple on-device helper, not a live AI model. Your text stays in this browser.</p><input id="planInput" class="field" placeholder="What feels hard to start today?"><button class="primary-wide" onclick="createPlan()">Show me a smaller start</button><div id="planOutput"></div></div><div class="suggest">A few gentle tools</div><div class="grid"><div class="suggestion" onclick="go('Routine')"><strong>Start for five</strong><span>A tiny beginning, then decide.</span></div><div class="suggestion" onclick="go('Focus')"><strong>Reset the timer</strong><span>Come back without catching up.</span></div><div class="suggestion" onclick="go('Videos')"><strong>Learn in a minute</strong><span>Explore curated resources.</span></div><div class="suggestion" onclick="go('Medication')"><strong>Remember your plan</strong><span>Your prescribed schedule only.</span></div></div>`;
  if (page === 'Videos') updateReel();
}
function dateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function weekData() {
  let days = [];
  for (let ago = 4; ago >= 0; ago--) {
    let d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ago);
    let key = dateKey(d),
      minutes = sessions
        .filter((x) => dateKey(new Date(x.date)) === key)
        .reduce((sum, x) => sum + (Number(x.minutes) || 0), 0);
    days.push({ date: d, key, minutes, label: d.toLocaleDateString([], { weekday: 'short' }), height: 0 });
  }
  let max = Math.max(...days.map((x) => x.minutes), 1);
  days.forEach((x) => (x.height = x.minutes ? Math.max(8, Math.round((x.minutes / max) * 88)) : 0));
  return days;
}
function weeklyMinutes() {
  return weekData().reduce((n, d) => n + d.minutes, 0);
}
function weeklySessions() {
  let keys = new Set(weekData().map((d) => d.key));
  return sessions.filter((x) => keys.has(dateKey(new Date(x.date)))).length;
}
function go(p) {
  if (p !== 'Videos') window.speechSynthesis?.cancel();
  if (p !== 'Videos' && reelPlaying) {
    reelElapsed += Date.now() - reelStartedAt;
    reelPlaying = false;
    clearInterval(reelTimer);
  }
  page = p;
  render();
  document.querySelector('.content').scrollTop = 0;
}
function toggle(id) {
  done.has(id) ? done.delete(id) : done.add(id);
  persist();
  render();
}
function completeNextTask() {
  let t = tasks.find((x) => !done.has(x.id));
  if (!t) {
    toast('Nothing on your list needs finishing');
    return;
  }
  done.add(t.id);
  persist();
  render();
  toast('Marked done. Continue at your pace.');
}
function toggleRoutine(i) {
  routineDone.has(i) ? routineDone.delete(i) : routineDone.add(i);
  persist();
  render();
}
let captureReturnFocus = null;
function openModal() {
  captureReturnFocus = document.activeElement;
  document.getElementById('modal').setAttribute('aria-hidden', 'false');
  let sel = document.getElementById('captureProject');
  sel.innerHTML =
    '<option value="">No project</option>' +
    projects.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join('');
  if (projectName && page === 'Project') sel.value = projectName;
  document.getElementById('modal').classList.add('show');
  setTimeout(() => document.getElementById('captureText').focus(), 100);
}
function closeModal() {
  let modal = document.getElementById('modal');
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
  captureReturnFocus?.focus?.();
}
function captureAction(i) {
  if (i === 0 || i === 4) go('Videos');
  else if (i === 2) voice();
  else if (i === 3) upload();
  else {
    openModal();
    document.getElementById('captureText').value = i === 1 ? 'Meeting notes: ' : 'Link to revisit: ';
  }
}
function saveCapture() {
  let s = document.getElementById('captureText').value.trim();
  if (!s) {
    toast('Write a quick thought first');
    return;
  }
  let due = document.getElementById('captureDate').value,
    priority = document.getElementById('capturePriority').value;
  tasks.unshift({
    id: rid(),
    name: s,
    meta: due ? `Due ${due}` : 'Just captured · Today',
    due,
    tag: priority,
    project: document.getElementById('captureProject').value || '',
  });
  persist();
  document.getElementById('captureText').value = '';
  document.getElementById('captureDate').value = '';
  closeModal();
  toast('Saved. You can sort it out later.');
  if (page === 'Tasks' || page === 'Home' || page === 'Project') render();
}
function rid() {
  return 'z' + Math.random().toString(36).slice(2, 10);
}
function todayKey() {
  let d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function toast(s) {
  let t = document.getElementById('toast');
  t.textContent = s;
  t.classList.add('show');
  clearTimeout(window.toastTimeout);
  window.toastTimeout = setTimeout(() => t.classList.remove('show'), 2200);
}
function voice() {
  if (!confirm('Use your microphone for speech-to-text? Your browser may process the audio.')) return;
  let SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    toast('Speech recognition is unavailable in this browser');
    return;
  }
  closeModal();
  openModal();
  let r = new SR();
  r.lang = navigator.language || 'en-US';
  r.interimResults = false;
  r.onresult = (e) => {
    document.getElementById('captureText').value = e.results[0][0].transcript;
    toast('Speech captured. Review before saving.');
  };
  r.onerror = () => toast('Speech capture ended. You can type instead.');
  r.start();
}
function upload() {
  document.getElementById('fileInput').click();
}
function attachFile(input) {
  let f = input.files && input.files[0];
  if (!f) return;
  tasks.unshift({
    id: rid(),
    name: `Review attachment: ${f.name}`,
    meta: `${Math.round(f.size / 1024)} KB · selected on this device`,
    tag: 'Attachment',
  });
  persist();
  input.value = '';
  toast('Added the attachment name to your tasks. File content stays on your device.');
  if (page === 'Home' || page === 'Tasks') render();
}
function setTimer(n) {
  selectedMinutes = n;
  secs = n * 60;
  render();
}
function startFive() {
  setTimer(5);
  go('Focus');
}
function startFifteen() {
  setTimer(15);
  go('Focus');
}
function timeFmt() {
  return window.MorrowTimer.formatSeconds(secs);
}
function tick() {
  if (secs > 0) {
    secs--;
    let el = document.querySelector('#timer,#watchTimer');
    if (el) el.textContent = timeFmt();
  } else {
    clearInterval(timerId);
    running = false;
    sessions.unshift({ date: new Date().toISOString(), minutes: selectedMinutes });
    persist();
    toast('Focus session complete. Take a gentle break.');
    render();
  }
}
function toggleTimer() {
  running = !running;
  clearInterval(timerId);
  if (running) timerId = setInterval(tick, 1000);
  render();
}
function resetTimer() {
  running = false;
  clearInterval(timerId);
  secs = 25 * 60;
  render();
}
function searchTasks(q) {
  let result = document.getElementById('searchResults');
  if (result) result.innerHTML = taskRows(tasks.filter((t) => t.name.toLowerCase().includes(q.toLowerCase())));
}
function chooseSound(k) {
  if (!(k in soundLabels)) return;
  soundKind = k;
  persist();
  if (soundPlaying) startSound();
  else render();
}
function teardownAudio() {
  if (audioContext) {
    try {
      soundNodes.forEach((n) => {
        try {
          n.stop?.();
        } catch (e) {}
        try {
          n.disconnect?.();
        } catch (e) {}
      });
      soundMaster?.disconnect();
      audioContext.close();
    } catch (e) {}
  }
  audioContext = null;
  soundMaster = null;
  soundNodes = [];
}
async function startSound() {
  if (soundKind === 'off') {
    soundPlaying = false;
    return;
  }
  try {
    teardownAudio();
    let C = window.AudioContext || window.webkitAudioContext;
    if (!C) {
      toast('Local soundscapes are not supported in this browser');
      return;
    }
    audioContext = new C();
    await audioContext.resume();
    soundMaster = audioContext.createGain();
    soundMaster.gain.value = soundVolume * 0.36;
    soundMaster.connect(audioContext.destination);
    if (soundKind === 'tone') {
      [174, 220].forEach((hz, i) => {
        let o = audioContext.createOscillator(),
          g = audioContext.createGain();
        o.type = i ? 'sine' : 'triangle';
        o.frequency.value = hz;
        g.gain.value = i ? 0.32 : 0.52;
        o.connect(g);
        g.connect(soundMaster);
        o.start();
        soundNodes.push(o, g);
      });
    } else {
      let len = audioContext.sampleRate * 3,
        b = audioContext.createBuffer(1, len, audioContext.sampleRate),
        d = b.getChannelData(0),
        last = 0;
      for (let i = 0; i < len; i++) {
        let w = Math.random() * 2 - 1;
        if (soundKind === 'brown') {
          last = (last + 0.025 * w) / 1.025;
          d[i] = last * 3.5;
        } else d[i] = w;
      }
      let src = audioContext.createBufferSource(),
        filter = audioContext.createBiquadFilter();
      src.buffer = b;
      src.loop = true;
      filter.type = soundKind === 'rain' ? 'bandpass' : 'lowpass';
      filter.frequency.value = soundKind === 'rain' ? 1250 : 430;
      filter.Q.value = soundKind === 'rain' ? 0.55 : 0.7;
      src.connect(filter);
      filter.connect(soundMaster);
      src.start();
      soundNodes.push(src, filter);
    }
    soundPlaying = true;
    persist();
    render();
  } catch (e) {
    teardownAudio();
    soundPlaying = false;
    toast('Sound could not start. Try again or choose a provider.');
  }
}
function stopSound() {
  soundPlaying = false;
  teardownAudio();
  persist();
  render();
}
function setSoundVolume(v) {
  soundVolume = Number(v);
  if (soundMaster) soundMaster.gain.setTargetAtTime(soundVolume * 0.36, audioContext.currentTime, 0.08);
  persist();
  let label = document.querySelector('.music-player .row span.small:last-child');
  if (label) label.textContent = Math.round(soundVolume * 100) + '%';
}
function setMusicMood(v) {
  musicMood = v;
  persist();
  render();
}
function pauseForProvider() {
  if (soundPlaying) {
    soundPlaying = false;
    teardownAudio();
    persist();
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && page === 'Music') render();
});
function dailyReelIndex() {
  let d = new Date();
  return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000) % lessons.length;
}
function loadReel(i) {
  clearInterval(reelTimer);
  reelPlaying = false;
  reelElapsed = 0;
  reelIndex = i;
  page = 'Videos';
  window.speechSynthesis?.cancel();
  persist();
  render();
}
function toggleSavedReel(i) {
  savedReels.has(i) ? savedReels.delete(i) : savedReels.add(i);
  persist();
  render();
}
function updateReel() {
  let i = reelIndex < 0 ? dailyReelIndex() : reelIndex,
    l = lessons[i],
    progress = Math.min(1, reelElapsed / l.duration),
    scene = Math.min(3, Math.floor(progress * 4)),
    stage = document.getElementById('reelStage');
  if (!stage) return;
  stage.dataset.scene = String(scene);
  let icon = document.getElementById('reelIcon'),
    caption = document.getElementById('reelCaption'),
    bar = document.getElementById('reelProgress'),
    btn = document.getElementById('reelPlayButton');
  if (icon) icon.textContent = l.icon[scene];
  if (caption) caption.textContent = l.scenes[scene];
  if (bar) bar.dataset.progress = String(Math.round(progress * 100));
  if (btn) btn.textContent = reelPlaying ? 'Ⅱ Pause mini-reel' : mReelVoice ? '▶ Play with voice' : '▶ Play mini-reel';
  if (reelPlaying && progress >= 1) {
    clearInterval(reelTimer);
    reelPlaying = false;
    watchedReels.add(i);
    persist();
    if (btn) btn.textContent = '↻ Play again';
    toast('One small idea, ready when you are');
  }
}
function toggleReel() {
  if (reelPlaying) {
    reelElapsed += Date.now() - reelStartedAt;
    reelPlaying = false;
    clearInterval(reelTimer);
    updateReel();
    return;
  }
  if (reelElapsed >= lessons[reelIndex < 0 ? dailyReelIndex() : reelIndex].duration) reelElapsed = 0;
  reelStartedAt = Date.now();
  reelPlaying = true;
  updateReel();
  reelTimer = setInterval(() => {
    reelElapsed = Date.now() - reelStartedAt + reelElapsed;
    reelStartedAt = Date.now();
    updateReel();
  }, 250);
}
function replayReel() {
  clearInterval(reelTimer);
  reelElapsed = 0;
  reelPlaying = false;
  toggleReel();
}
function readReel() {
  if (!('speechSynthesis' in window)) {
    toast('Read-aloud is unavailable in this browser');
    return;
  }
  let i = reelIndex < 0 ? dailyReelIndex() : reelIndex,
    l = lessons[i];
  speechSynthesis.cancel();
  let u = new SpeechSynthesisUtterance(l.title + '. ' + l.hook + ' ' + l.scenes.join(' '));
  u.rate = 0.92;
  speechSynthesis.speak(u);
}
function runLesson() {
  let i = reelIndex < 0 ? dailyReelIndex() : reelIndex,
    action = lessons[i].run;
  clearInterval(reelTimer);
  reelPlaying = false;
  if (action === 'startFive') startFive();
  else if (action === 'startFifteen') startFifteen();
  else if (action === 'openModal') openModal();
  else if (action === 'calmScreen') {
    prefs.simple = true;
    persist();
    go('Home');
  } else if (action === 'goAssistant') go('AI Assistant');
}
function openProjectIndex(i) {
  projectName = projects[i];
  page = 'Project';
  render();
}
function addProject() {
  let n = prompt('Name your project');
  if (n && n.trim()) {
    projects.push(n.trim());
    persist();
    render();
  }
}
function addMed() {
  if (typeof mIsPrivateDataLocked === 'function' && mIsPrivateDataLocked()) {
    toast('Unlock private details in Settings before editing reminders');
    go('Settings');
    return;
  }
  let name = document.getElementById('medName').value.trim(),
    time = document.getElementById('medTime').value;
  if (!name || !time) {
    toast('Add a reminder label and time');
    return;
  }
  meds.push({ id: rid(), name, time, last: '' });
  persist();
  render();
  toast('Reminder saved on this device');
}
function removeMed(id) {
  meds = meds.filter((m) => m.id !== id);
  persist();
  render();
}
function markMed(id) {
  let m = meds.find((x) => x.id === id);
  if (m) {
    m.last = todayKey();
    persist();
    render();
    toast('Logged for today');
  }
}
function enableReminders() {
  if (!('Notification' in window)) {
    toast('Browser notifications are unavailable here');
    return;
  }
  Notification.requestPermission().then((p) => {
    toast(p === 'granted' ? 'Gentle reminders enabled' : 'Notifications were not enabled');
    if (p === 'granted') startMedChecks();
    render();
  });
}
let medCheckId = null;
function startMedChecks() {
  if (medCheckId) clearInterval(medCheckId);
  medCheckId = setInterval(() => {
    if (document.visibilityState !== 'visible' || Notification.permission !== 'granted') return;
    let now = new Date(),
      hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    meds
      .filter((m) => m.time === hm && m.notified !== todayKey() && m.last !== todayKey())
      .forEach((m) => {
        new Notification('A reminder you set', {
          body: 'Check your personal reminder in Lockin.',
          tag: `zarvora-${m.id}-${todayKey()}`,
        });
        m.notified = todayKey();
        persist();
      });
  }, 25000);
}
function createPlan() {
  let v = document.getElementById('planInput').value.trim();
  if (!v) {
    toast('Tell me one thing you want to begin');
    return;
  }
  let title = v.replace(/[.!?]+$/, '');
  planDraft = [
    `Open what you need for “${title}”`,
    `Spend five minutes on one tiny part`,
    `Pause and choose: continue, rest, or ask for help`,
  ];
  document.getElementById('planOutput').innerHTML =
    `<div class="card priority substeps"><div class="eyetag">A gentle starting plan · made on this device</div>${planDraft.map((s, i) => `<div class="substep">${i + 1}. ${esc(s)}</div>`).join('')}<button class="toggle" style="margin-top:10px" onclick="savePlan()">Add steps to my tasks</button></div>`;
}
function savePlan() {
  planDraft.forEach((s) => tasks.push({ id: rid(), name: s, meta: 'A small step · Today', tag: 'Plan' }));
  persist();
  toast('Your small steps are on your list');
  filter = 'My Tasks';
  go('Tasks');
}
function addMedReminderCheck() {
  if ('Notification' in window && Notification.permission === 'granted') startMedChecks();
}
function setPref(k) {
  prefs[k] = !prefs[k];
  persist();
  render();
}
function setTheme(name) {
  prefs.theme = ['dark', 'light', 'low'].includes(name) ? name : 'dark';
  persist();
  render();
  toast('Appearance updated');
}
async function clearData() {
  if (
    confirm(
      'Clear Lockin tasks, reminders, private details, settings, and local backups from this browser? This cannot be undone.',
    )
  ) {
    await window.MorrowStorage.clearMorrowStorage();
    location.reload();
  }
}
function download(text, name, type) {
  let a = document.createElement('a'),
    u = URL.createObjectURL(new Blob([text], { type }));
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
function exportBackup() {
  download(
    JSON.stringify(
      {
        version: 1,
        tasks,
        completed: [...done],
        medicationReminders: meds,
        focusSessions: sessions,
        projects,
        routineDate: todayKey(),
        routineDone: [...routineDone],
      },
      null,
      2,
    ),
    'zarvora-lockin-backup.json',
    'application/json',
  );
  toast('Backup downloaded');
}
function restoreBackup(input) {
  let f = input.files && input.files[0];
  if (!f) return;
  let reader = new FileReader();
  reader.onload = () => {
    try {
      let d = JSON.parse(reader.result);
      if (!Array.isArray(d.tasks)) throw Error();
      if (!confirm('Replace this browser’s Zarvora data with the selected backup?')) return;
      let idMap = new Map();
      tasks = d.tasks.map((t) => {
        let id = rid();
        idMap.set(t.id, id);
        return {
          id,
          name: String(t.name || 'Untitled task'),
          meta: String(t.meta || ''),
          tag: String(t.tag || 'Task'),
          project: String(t.project || ''),
          due: String(t.due || ''),
        };
      });
      done = new Set((d.completed || []).map((id) => idMap.get(id)).filter(Boolean));
      meds = (Array.isArray(d.medicationReminders) ? d.medicationReminders : []).map((m) => ({
        id: rid(),
        name: String(m.name || 'Reminder'),
        time: /^\d{2}:\d{2}$/.test(m.time) ? m.time : '08:00',
        last: '',
      }));
      sessions = d.focusSessions || [];
      projects = d.projects || projects;
      persist();
      render();
      toast('Backup restored on this device');
    } catch (e) {
      toast('That file is not a Zarvora backup');
    }
  };
  reader.readAsText(f);
  input.value = '';
}
let installPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installPrompt = e;
});
async function installApp() {
  if (installPrompt) {
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
  } else toast('Use your browser menu → Add to Home Screen');
}
function icsEscape(v) {
  return String(v || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}
function exportCalendar() {
  let now = new Date(),
    ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Lockin//Focus Companion//EN',
      ...tasks
        .filter((t) => !done.has(t.id))
        .map(
          (t) =>
            `BEGIN:VTODO\nUID:${t.id}@morrow.local\nDTSTAMP:${now
              .toISOString()
              .replace(/[-:]/g, '')
              .replace(
                /\.\d+Z/,
                'Z',
              )}\nSUMMARY:${icsEscape(t.name)}${t.due ? `\nDUE;VALUE=DATE:${t.due.replace(/-/g, '')}` : ''}\nDESCRIPTION:${icsEscape(t.meta || '')}\nEND:VTODO`,
        ),
      'END:VCALENDAR',
    ].join('\n');
  download(ics, 'zarvora-lockin-tasks.ics', 'text/calendar');
  toast('Calendar file exported');
}
async function shareTasks() {
  let text =
    'My next steps:\n' +
    tasks
      .filter((t) => !done.has(t.id))
      .map((t) => '• ' + t.name)
      .join('\n');
  if (navigator.share) {
    try {
      await navigator.share({ title: 'My Lockin list', text });
    } catch (e) {}
  } else if (navigator.clipboard) {
    await navigator.clipboard.writeText(text);
    toast('Copied your list to clipboard');
  } else toast('Sharing is not available in this browser');
}
function updateClock() {
  let e = document.getElementById('clockNow');
  if (e) e.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
updateClock();
setInterval(updateClock, 30000);

/* Lockin product layer — personalized focus and ADHD support, powered by Zarvora. */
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

  const top = `<div class="toprow m-home-top"><img class="m-home-mark" src="./icon.svg" alt="" width="37" height="37"><div class="m-home-brand">ZARVORA LOCKIN</div><div class="spacer"></div><button class="m-home-tools" aria-label="Open Tools and options" onclick="go('More')">${mIcon('grid')}Tools</button><button class="circle" aria-label="Medication reminders" onclick="go('Medication')">${mIcon('meds')}</button><button class="m-home-avatar" aria-label="Profile and settings" onclick="go('Profile')">${mProfile.name ? mEsc(mProfile.name.charAt(0).toUpperCase()) : '✳'}</button></div>`;
  const focusCard = `<section class="m-home-focus" aria-label="Your next step">
      <div class="m-home-focus-top"><span class="m-home-label"><i></i> YOUR NEXT SMALL WIN</span><span class="m-home-focus-count">${openTasks.length} open</span></div>
      <div class="m-home-focus-copy"><div class="m-home-overline">START HERE</div><h2>${taskTitle}</h2><p>${taskMeta}</p></div>
      <div class="m-home-focus-actions"><button class="m-home-start" onclick="go('Focus')"><span class="m-home-play">${mIcon('play')}</span><span>Set up focus</span><span class="m-home-arrow">${mIcon('arrow')}</span></button><button class="m-home-plan" onclick="go('Helper')">Make it smaller <span>✦</span></button></div>
      ${firstTask ? `<button class="m-home-done" onclick="toggle('${mEsc(firstTask.id)}')">Mark this step done <span>○</span></button>` : ''}
      <div class="m-home-glow" aria-hidden="true"></div><div class="m-home-orbit" aria-hidden="true"><i></i><b></b><span>✦</span></div>
    </section>`;
  const capture = `<button class="m-home-capture" onclick="openModal()"><span>${mIcon('plus')}</span><span>Catch a thought before it wanders</span><b>↗</b></button>`;

  // Simple mode: only the next step, capture and focus (spec §4.2).
  if (prefs.simple) return `<div class="m-home m-home--simple">${top}${focusCard}${mHomeToolsHTML()}${capture}</div>`;

  return `<div class="m-home">
    ${top}
    <header class="m-home-heading"><div><div class="m-home-date">${mEsc(date)} <span>·</span> ${mEsc(mRoleLabel())}</div><h1>${greeting},<br><span>${name}.</span></h1><p>Let’s make the next thing easier to begin.</p></div><div class="m-home-spark" aria-hidden="true"><i></i><b></b><span>✳</span></div></header>
    ${focusCard}
    ${mHomeToolsHTML()}
    <section class="m-home-stats" aria-label="Today at a glance"><div class="m-home-stat"><span class="m-home-stat-icon">${mIcon('check')}</span><div><strong>${completed}<span>/${tasks.length}</span></strong><small>steps moved</small></div><div class="m-home-mini-progress" style="--m-progress:${progress}%"><i></i></div></div><div class="m-home-stat m-home-stat-right"><span class="m-home-stat-icon">${mIcon('focus')}</span><div><strong>${weeklyMinutes()}<span>m</span></strong><small>focus this week</small></div><button class="m-home-stat-link" onclick="go('History')" aria-label="View focus history">↗</button></div></section>
    <section class="m-home-steps"><div class="m-home-section-head"><div><div class="m-home-overline">KEEP IT LIGHT</div><h2>Your next steps</h2></div><button onclick="go('Tasks')">See all <span>↗</span></button></div><div class="m-home-task-list">${taskList}</div>${capture}</section>
    <section class="m-home-lift"><div class="m-home-lift-icon" aria-hidden="true">✳</div><div><div class="m-home-overline">A LITTLE LIFT</div><strong>${mEsc(mPersonalQuote())}</strong></div><button aria-label="Open Daily Lift mini-reels" onclick="go('Videos')">↗</button></section>
    <div class="m-home-shortcuts"><button onclick="go('Videos')">${mIcon('lift')}Daily Lift</button><button onclick="go('Tomorrow')">${mIcon('routine')}Tomorrow</button><button onclick="go('Music')">${mIcon('music')}Focus sounds</button></div>
  </div>`;
}
function mProEntryCard() {
  const plan = window.MorrowPlan;
  if (!plan) return '';
  const pro = plan.isPro();
  return `<div class="morrow-plan m-pro-entry"><div><div class="eyetag">${pro ? 'YOUR PLAN · PRO' : 'LOCKIN PRO'}</div><strong>${pro ? 'Everything is unlocked' : 'Unlock everything for ' + mEsc(plan.priceLine)}</strong></div><div class="m-pro-entry-actions"><button class="toggle" onclick="go('Membership')">${pro ? 'Your plan' : 'See Pro'}</button><button class="toggle" onclick="go('Account')">Sign in</button></div></div>`;
}
function mRoleLabel() {
  return mProfile.role || 'Everyday focus';
}
function mPage(title, sub, body) {
  return `<div class="morrow-page morrow-animated">${header(title, sub)}${body}</div>`;
}
function mActionCard(iconText, title, desc, route) {
  return `<button type="button" class="suggestion morrow-action" onclick="go('${route}')"><span class="symbol">${mIconPaths[iconText] ? mIcon(iconText) : iconText}</span><b>${title}</b><span>${desc}</span></button>`;
}
function mSetupHTML() {
  const steps = ['Your day', 'Your goal', 'Your reason', 'Your screen'];
  let fields = '';
  if (mSetupStep === 0)
    fields = `<label for="mSetupName">What should we call you? <span class="small">(optional)</span></label><input id="mSetupName" class="morrow-field" maxlength="32" placeholder="Your name" value="${mEsc(mProfile.name || '')}"><label for="mSetupRole">What does most of your week look like?</label><select id="mSetupRole" class="morrow-field">${['A bit of everything', 'Work', 'University / college', 'USMLE / professional exams', 'Caregiving / home'].map((x) => `<option ${mProfile.role === x ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
  if (mSetupStep === 1)
    fields = `<label for="mSetupGoal">What would you like help with first?</label><select id="mSetupGoal" class="morrow-field">${['Start tasks more easily', 'Study with a steadier rhythm', 'Plan a predictable workday', 'Build routines that fit', 'Sleep and morning rhythm', 'Make room for life outside work'].map((x) => `<option ${mProfile.goal === x ? 'selected' : ''}>${x}</option>`).join('')}</select><p class="morrow-footnote">You can change this any time. Lockin adapts suggestions to your chosen track.</p>`;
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
    `<div class="morrow-hero"><span class="morrow-brand">${window.MorrowBrand.name}</span><div class="setup-stepper" role="group" aria-label="Setup progress">${steps.map((label, i) => `<span class="setup-step ${i <= mSetupStep ? 'complete' : ''}" aria-hidden="true"></span>`).join('')}</div><h2>${['Start with your week', 'Choose a useful direction', 'Keep your reason close', 'Set a comfortable feel'][mSetupStep]}</h2><p>${['Study, work, caregiving, or a little of everything.', 'We will use this to make your starting point feel relevant.', 'A kind reminder of why this matters, only if you want one.', 'Pick a visual theme and the sound you want for focus.'][mSetupStep]}</p></div><div class="card priority morrow-fields setup-card">${fields}<div class="setup-actions">${mSetupStep > 0 ? '<button class="toggle" onclick="mSetupBack()">Back</button>' : '<button class="toggle" onclick="mSkipSetup()">Set up later</button>'}<button class="primary-wide" onclick="${mSetupStep === 3 ? 'mCompleteSetup()' : 'mSetupNext()'}">${mSetupStep === 3 ? 'Start with one small step' : 'Continue'}</button></div><p class="morrow-footnote">Lockin offers planning and learning tools, not diagnosis or treatment. Your answers stay on this device.</p></div>`,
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
    markup += `${mProEntryCard()}<div class="morrow-kicker">Everyday tools</div><div class="morrow-grid">${mActionCard('circle', 'Work together', 'Body doubling: focus alongside others.', 'Together')}${mActionCard('sparkle', 'AI helper', 'Break down, sort, plan, write, study.', 'Helper')}${mActionCard('reset', 'I’m overwhelmed', 'Three small steps back to one thing.', 'Reset')}${mActionCard('doctor', 'Talk to a psychiatrist', 'Request an appointment, online or in person.', 'Doctors')}${mActionCard('notes', 'Appointment notes', 'Never blank in the doctor’s room again.', 'Prep')}${mActionCard('menu', 'Energy menu', 'Your own list for flat or restless moments.', 'Energy')}${mActionCard('hourglass', 'Time check', 'Guess, measure, learn your real number.', 'TimeCheck')}</div><div class="morrow-kicker">Build your Lockin workspace</div><div class="morrow-grid">${mActionCard('focus', 'Focus', 'Choose a method and a voice.', 'Focus')}${mActionCard('course', '30-day course', 'Learn one practical tool at a time.', 'Course')}${mActionCard('video', 'Video lessons', 'Short animated lessons with a voice.', 'Lessons')}${mActionCard('games', 'Focus games', 'Two-minute warm-ups before a task.', 'Games')}${mActionCard('workday', 'Workday map', 'Make the day less blank.', 'Workday')}${mActionCard('sleep', 'Sleep rhythm', 'Set your own wind-down and wake reminders.', 'Sleep')}${mActionCard('circle', 'Accountability circle', 'Share only what you choose.', 'Circle')}${mActionCard('care', 'Care & safety', 'Your trusted contact and local support.', 'Care')}${mActionCard('profile', 'Profile & goals', 'Tune Lockin to your life.', 'Profile')}${mActionCard('membership', 'Membership', 'Plans, free week and what Pro adds.', 'Membership')}</div><div class="morrow-banner"><strong>Make the app feel right</strong><p>Choose Sunlit, Rain Room, Golden Hour, or Night Sky in settings. Each scene changes the workspace light and atmosphere. It is a visual mood, not live weather.</p></div>`;
  }
  if (page === 'Settings')
    markup += `${mProEntryCard()}<div class="morrow-kicker">Lockin workspace</div><button class="card med-row" style="width:100%;text-align:left;color:inherit;cursor:pointer" onclick="go('Profile')"><div><div class="taskname">Personal details and goals</div><div class="meta">${mEsc(mRoleLabel())} · ${mEsc(mFriendlyGoal())}</div></div><span class="lime">↗</span></button><div class="card priority m-weather-settings"><div class="taskname">Set the atmosphere</div><div class="meta">Choose a light-and-motion scene for every screen. It is a visual mood, not live weather, and it stays still in quiet or low-stimulation mode.</div><div class="m-weather-picker" role="group" aria-label="Choose your visual atmosphere">${[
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
      )}</div></div><div class="morrow-banner"><strong>Focus lock and Do Not Disturb</strong><p>Focus lock can hide Lockin’s navigation while a timer runs. A browser app cannot turn on your phone’s system Do Not Disturb or block other apps; set those in your device controls.</p><button class="toggle" onclick="go('Focus')">Open Focus Lock</button></div><button class="toggle" style="width:100%" onclick="go('Membership')">Free and Plus options</button>`;
  if (page === 'Medication' && mIsPrivateDataLocked())
    markup = `${header('Medication reminders', 'Your prescribed reminder labels are protected on this device.')}<div class="morrow-plan"><p>Unlock private details in Settings to view or update reminders.</p><button class="toggle" onclick="go('Settings')">Unlock private details</button></div>`;
  if (page === 'Settings') {
    const enabled = window.MorrowStorage.isPrivateVaultEnabled(),
      unlocked = window.MorrowStorage.isPrivateVaultUnlocked();
    if (!enabled)
      markup += `<div class="morrow-plan morrow-fields"><div class="eyetag">OPTIONAL · ON THIS DEVICE</div><h3>Protect private details</h3><p>Encrypt medication labels, care contacts, and your accountability contact with a passcode. Your data remains on this device. Lockin cannot recover a forgotten passcode. Turning this on replaces the temporary migration safety copy with the encrypted current data.</p><label for="mVaultPassword">Passcode · at least 8 characters</label><input class="morrow-field" id="mVaultPassword" type="password" autocomplete="new-password" minlength="8"><label for="mVaultConfirm">Confirm passcode</label><input class="morrow-field" id="mVaultConfirm" type="password" autocomplete="new-password" minlength="8"><button class="primary-wide" onclick="mEnablePrivateProtection()">Turn on private protection</button></div>`;
    else if (!unlocked)
      markup += `<div class="morrow-plan morrow-fields"><div class="eyetag">PRIVATE DETAILS ARE LOCKED</div><h3>Unlock on this device</h3><p>Your medication labels and care and accountability contacts are encrypted. Enter your passcode to use them.</p><label for="mVaultPassword">Passcode</label><input class="morrow-field" id="mVaultPassword" type="password" autocomplete="current-password"><button class="primary-wide" onclick="mUnlockPrivateProtection()">Unlock private details</button></div>`;
    else
      markup += `<div class="morrow-plan morrow-fields"><div class="eyetag">PRIVATE DETAILS PROTECTED</div><h3>Your passcode is active</h3><p>Medication labels, care contacts, and your accountability contact are encrypted in local storage. Exports include the encrypted bundle. Lock it before you leave this shared device.</p><button class="toggle" onclick="mLockPrivateProtection()">Lock private details now</button><details><summary class="small">Turn off encryption</summary><label for="mVaultPassword">Enter your current passcode</label><input class="morrow-field" id="mVaultPassword" type="password" autocomplete="current-password"><button class="toggle" onclick="mDisablePrivateProtection()">Turn off private protection</button></details></div>`;
  }
  if (page === 'Connections')
    markup += `<div class="morrow-kicker">Health and work connections</div><div class="morrow-plan"><h3>Sleep data, with your permission</h3><p>Apple Health and Android Health Connect require native app capabilities and a separate, explicit permission for sleep data. This browser preview has no access to either health store.</p><div class="morrow-grid"><a class="toggle" href="https://developer.apple.com/documentation/healthkit/authorizing-access-to-health-data" target="_blank" rel="noopener">HealthKit details</a><a class="toggle" href="https://developer.android.com/health-and-fitness/health-connect/features/sleep-sessions" target="_blank" rel="noopener">Health Connect details</a></div><button class="toggle" onclick="go('Sleep')">Set a local sleep rhythm</button></div><div class="morrow-plan"><h3>ChatGPT planning handoff</h3><p>Use a private, user-initiated copy-and-paste handoff from the planner. There is no API key in the browser and no background data sharing.</p><button class="toggle" onclick="go('AI Assistant')">Open the planner</button></div>`;
  if (page === 'Videos') {
    markup = markup.replace('ZARVORA ORIGINAL ·', 'LOCKIN MINI-REEL ·');
    markup = markup.replace('PICK YOUR NEXT MINI-REEL', 'ADHD MINI-REELS · FILTER BY WHAT YOU NEED');
    const topics = ['All', 'Start', 'Study', 'Work', 'Time', 'Reset', 'Sleep', 'Strengths'];
    const filters = `<div class="morrow-pillrow" role="group" aria-label="Filter ADHD mini-reels by topic">${topics.map((x) => `<button class="toggle morrow-topic ${mReelTopic === x ? 'active' : ''}" aria-pressed="${mReelTopic === x}" onclick="mSetReelTopic('${x}')">${x === 'All' ? 'All reels' : x}</button>`).join('')}</div>`;
    markup = markup.replace('<div class="lesson-list">', filters + '<div class="lesson-list">');
  }
  if (page === 'Watch') markup = markup.replace('ZARVORA · RIGHT NOW', 'LOCKIN · RIGHT NOW');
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
      `<div class="morrow-lockbar"><span class="small">FOCUS LOCK · APP ONLY</span><button class="toggle" onclick="mToggleFocusLock()">Unlock Lockin</button></div>`;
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
  toast('Your Lockin setup is updated');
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
    `<div class="morrow-course"><span class="eyetag">LOCKIN LEARNING PATH · WEEK ${week} OF 6</span><h2>Day ${day}: ${mEsc(lesson.title)}</h2><p>${mEsc(lesson.action)}</p><div class="morrow-progress" data-progress="${progress}"><i></i></div><div class="row"><span class="small">${mCourseDone.size} of 30 experiments explored</span><span class="small">${progress}%</span></div><button class="primary-wide" style="width:100%;margin-top:12px" onclick="mCompleteCourseDay(${day})">${mCourseDone.has(day) ? '✓ Completed · choose next' : 'Try this today'}</button><button class="toggle" style="width:100%;margin-top:8px" onclick="mSetCourseDay(${Math.max(1, day - 1)})">← Previous lesson</button></div><div class="morrow-kicker">30 flexible lessons</div><div class="morrow-days">${mCourse.map((x, i) => `<button aria-label="Day ${x.day}: ${mEsc(x.title)}" class="morrow-daydot ${x.day === day ? 'active' : ''} ${mCourseDone.has(x.day) ? 'done' : ''}" onclick="mSetCourseDay(${x.day})">${x.day}</button>`).join('')}</div><div class="morrow-banner"><strong>How to use this course</strong><p>Try one idea, change it, or skip it. Practical supports such as routines, small steps, sound choices, and written reminders appear in NHS ADHD guidance; individual fit varies. Lockin is educational, not clinical care.</p></div><a class="small" href="https://www.leicspart.nhs.uk/while-you-wait/adhd/strategies-and-support/" target="_blank" rel="noopener">Read practical ADHD strategies from the NHS ↗</a>`,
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
    }<div class="morrow-banner"><strong>Designed for fewer surprises</strong><p>Lockin gives you a preview, not a rigid schedule. Add buffer time and revise it when meetings, energy, or priorities change.</p></div>`,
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
    `<div class="morrow-hero"><span class="eyetag">TODAY’S MAP</span><h1>${list.length ? `${list.length} open anchors` : 'Room to choose'}</h1><p>${mEsc(mProfile.role || 'Your day')} · ${focusMinutes} focus minutes logged today.</p></div><div class="morrow-kicker">Next useful steps</div><div class="morrow-timeline">${items}</div><div class="morrow-grid">${mActionCard('＋', 'Catch a thought', 'Capture it without sorting now.', 'Quick Capture')}${mActionCard('◷', 'Start one block', 'Choose a focus method and voice.', 'Focus')}${mActionCard('▤', 'Plan tomorrow', 'Make a gentle outline for the next day.', 'Tomorrow')}${mActionCard('⇧', 'Share progress', 'A private, manual update.', 'Circle')}</div><div class="morrow-banner"><strong>What we can’t predict yet</strong><p>Without calendar access, Lockin cannot see meetings or outside changes. Import a calendar file or add the three most important anchors manually to make this view useful.</p><button class="toggle" onclick="go('Connections')">Calendar and health connections ↗</button></div>`,
  );
}
function mSleepHTML() {
  const bed = mSleep.bed || '22:30',
    wake = mSleep.wake || '07:00',
    mins = Number(mSleep.windDown || 30);
  return mPage(
    'Sleep rhythm',
    'Choose reminders that fit you. Lockin does not measure sleep in this browser.',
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
      toast('The reminder you chose is enabled while Lockin is open');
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
    `<div class="morrow-plan morrow-fields"><div class="eyetag">ONE PERSON, ON YOUR TERMS</div><label for="mCircleRelation">They are my…</label><select class="morrow-field" id="mCircleRelation">${['Partner', 'Parent or family', 'Friend', 'Coach', 'Study partner', 'Other'].map((x) => `<option ${relation === x ? 'selected' : ''}>${x}</option>`).join('')}</select><label for="mCircleName">Name <span class="small">(optional)</span></label><input class="morrow-field" id="mCircleName" maxlength="48" value="${mEsc(name)}" placeholder="What should we call them?"><label for="mCirclePhone">Phone for text sharing <span class="small">(optional)</span></label><input class="morrow-field" id="mCirclePhone" type="tel" value="${mEsc(phone)}" placeholder="Use country code if needed"><label for="mCircleEmail">Email <span class="small">(optional)</span></label><input class="morrow-field" id="mCircleEmail" type="email" value="${mEsc(email)}" placeholder="name@example.com"><label for="mShareTime">A reminder for me to share</label><input class="morrow-field" id="mShareTime" type="time" value="${mEsc(mCircle.time || '18:00')}"><label class="small" style="display:flex;gap:8px;align-items:flex-start"><input id="mIncludeTask" type="checkbox" ${mCircle.includeTask ? 'checked' : ''}>Include one next task in the report I choose to send</label><button class="primary-wide" style="width:100%;margin-top:8px" onclick="mSaveCircle()">Save my circle</button></div><div class="morrow-plan"><div class="eyetag">TODAY’S SHARE PREVIEW</div><h3>${mEsc(mCircle.name || 'Your person')} · ${mins} focus minutes</h3><p>${done.size} completed step${done.size === 1 ? '' : 's'} marked · ${tasks.filter((t) => !done.has(t.id)).length} open. Your report leaves task names and medication details out unless you choose the checkbox above.</p><div class="morrow-grid"><button class="primary-wide" onclick="mShareReport('share')">Share now ↗</button><button class="toggle" onclick="mShareReport('copy')">Copy report</button></div>${email ? `<a class="toggle" style="display:block;text-align:center;text-decoration:none" href="mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('A small Lockin progress update')}&body=${encodeURIComponent(mReportText())}">Email ${mEsc(mCircle.name || 'my person')} ↗</a>` : ''}${phone ? `<a class="toggle" style="display:block;text-align:center;margin-top:8px;text-decoration:none" href="sms:${encodeURIComponent(phone)}?body=${encodeURIComponent(mReportText())}">Text ${mEsc(mCircle.name || 'my person')} ↗</a>` : ''}<button class="toggle" style="width:100%;margin-top:10px" onclick="mEnableNotifications('circle')">${mCircle.nudges ? '✓ Daily share reminder enabled' : 'Remind me to share this report'}</button><p class="morrow-footnote">The reminder nudges you; it does not message your person automatically. Notifications require permission and Lockin to stay open and visible.</p></div><div class="morrow-banner"><strong>Healthy accountability</strong><p>Ask what kind of support feels helpful to you. You can edit or remove this contact at any time; details stay on this device.</p></div>`,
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
  let s = `A small Lockin check-in: I marked ${done.size} of ${tasks.length} current steps complete and logged ${mins} focus minutes today. I’m taking the day at my pace.`;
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
      await navigator.share({ title: 'A Lockin progress check-in', text });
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
    `<div class="morrow-safe"><strong>If you may be in immediate danger</strong><p>Call your local emergency number now, go to the nearest emergency department, or ask a trusted person to stay with you. Do not wait for an app response.</p></div><div class="morrow-plan morrow-fields"><div class="eyetag">YOUR OWN TRUSTED CONTACT</div><label for="mEmergencyName">Person you choose</label><input id="mEmergencyName" class="morrow-field" maxlength="48" value="${mEsc(mCare.name || '')}" placeholder="Name"><label for="mEmergencyPhone">Their phone number</label><input id="mEmergencyPhone" class="morrow-field" type="tel" value="${mEsc(mCare.phone || '')}" placeholder="Include country code"><label for="mClinician">My clinician / clinic <span class="small">(optional)</span></label><input id="mClinician" class="morrow-field" maxlength="70" value="${mEsc(mCare.clinician || '')}" placeholder="Name or service"><label for="mClinicianPhone">Clinic phone <span class="small">(optional)</span></label><input id="mClinicianPhone" class="morrow-field" type="tel" value="${mEsc(mCare.clinicianPhone || '')}" placeholder="Phone number"><button class="primary-wide" style="width:100%;margin-top:9px" onclick="mSaveCare()">Save my care contacts</button>${mCare.phone ? `<a class="toggle" style="display:block;text-align:center;margin-top:9px;text-decoration:none" href="tel:${encodeURIComponent(mCare.phone)}">Call ${mEsc(mCare.name || 'my trusted person')} ↗</a>` : ''}${mCare.clinicianPhone ? `<a class="toggle" style="display:block;text-align:center;margin-top:8px;text-decoration:none" href="tel:${encodeURIComponent(mCare.clinicianPhone)}">Call my clinic ↗</a>` : ''}</div><div class="morrow-plan"><h3>Find a licensed professional</h3><p>Search and verify local ADHD or mental health clinicians yourself. Lockin does not have a psychiatrist network, book appointments, or collect consultation fees in this preview.</p><a class="primary-wide" style="display:block;text-align:center;text-decoration:none" href="https://www.google.com/maps/search/?api=1&query=ADHD+psychiatrist+near+me" target="_blank" rel="noopener">Search for care near me ↗</a><p class="morrow-footnote">Check the professional’s license, location, fees, privacy terms, and emergency coverage directly before booking.</p></div><div class="morrow-plan"><h3>Find emotional support in your country</h3><p>Choose your location and situation to see services maintained by local helpline organizations.</p><a class="primary-wide" style="display:block;text-align:center;text-decoration:none" href="https://findahelpline.com/" target="_blank" rel="noopener">Open Find A Helpline ↗</a></div><p class="morrow-footnote">Contact details are kept in this browser’s local storage without encryption. Avoid saving sensitive information on a shared device.</p>`,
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
      )}</select><button class="toggle" onclick="mStartBreak()">Start a ${method.rest}-minute reset</button><button class="toggle" style="margin-left:6px" onclick="mToggleFocusLock()">${mFocusLocked ? 'Unlock Lockin' : 'Enter app focus lock'}</button></div><div class="morrow-voice"><div class="row"><div><div class="eyetag">FOCUS VOICE</div><div class="meta">Uses voices available on this device; no voice recording is uploaded.</div></div><span class="lime">♫</span></div><select class="morrow-field" id="mVoiceSelect" onchange="mChooseVoice(this.value)"><option value="">Device default voice</option>${options}</select><label class="small" style="display:flex;gap:8px;align-items:center"><input type="checkbox" ${mVoicePrompts ? 'checked' : ''} onchange="mToggleVoicePrompts(this.checked)">Speak a short cue at the start and end</label><button class="toggle" style="margin-top:8px" onclick="mPreviewVoice()">Preview focus voice</button><p class="morrow-footnote">Voice availability and sound vary by browser and operating system. Install additional system voices in device settings where supported.</p></div>${typeof soundControls === 'function' ? soundControls() : ''}<div class="morrow-banner"><strong>Lock-in stays gentle</strong><p>App focus lock hides Lockin navigation only. It cannot block other apps or enable system Do Not Disturb.</p></div>`,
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
    'Lockin planning guide',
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
      cues.push(['sleep', 'Your chosen wind-down cue', 'A reminder you set in Lockin.']);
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
  download(JSON.stringify(root, null, 2), 'zarvora-lockin-backup.json', 'application/json');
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
          `Replace this browser’s Lockin data with this backup?\n\n${count.tasks} tasks · ${count.projects} projects · ${count.meds} medication reminders\n\nThe full file is validated before it is applied.`,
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
      toast('Lockin backup restored on this device');
    } catch (e) {
      toast(e.message || 'That file is not a valid Lockin backup');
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

/* Focus start, task planning, and voice controls. */
let mPlanDraft = mSaved.planDraft || null;
let mCurrentFocusTaskId = mSaved.currentFocusTaskId || '';
const mOriginalMWrite = mWrite;
mWrite = function () {
  mOriginalMWrite();
  try {
    const root = mRootRead();
    root.morrow = Object.assign({}, root.morrow || {}, {
      planDraft: mPlanDraft,
      currentFocusTaskId: mCurrentFocusTaskId,
      voiceExperienceV2: true,
    });
    window.MorrowStorage.syncLegacyRoot(root);
  } catch (e) {}
};
if (!mSaved.voiceExperienceV2) {
  mVoiceURI = '';
  mVoicePrompts = false;
  mSaved.voiceExperienceV2 = true;
  mWrite();
}

function mMakeTaskSteps(title, barrier) {
  return window.MorrowPlanner.planSteps(title, barrier);
}
function mPlanMarkup() {
  if (!mPlanDraft) return '';
  return (
    '<div class="morrow-plan-result"><div class="eyetag">YOUR NEXT THREE MOVES · SAVED ON THIS DEVICE</div>' +
    '<h3>' +
    mEsc(mPlanDraft.title) +
    '</h3>' +
    '<div class="mPlanSteps">' +
    mPlanDraft.steps
      .map(function (step, i) {
        return (
          '<div class="mPlanStep"><span class="mPlanNumber">' +
          (i + 1) +
          '</span><span>' +
          mEsc(step) +
          '</span><small>' +
          (i === 0 ? '5 min' : i === 1 ? '5–10 min' : '5 min') +
          '</small></div>'
        );
      })
      .join('') +
    '</div>' +
    '<button class="primary-wide" onclick="mStartPlanFocus()">▶ Start the first step · 5 min</button>' +
    '<button class="toggle" style="width:100%;margin-top:8px" onclick="savePlan()">Save all 3 steps to Tasks</button>' +
    '<button class="mPlanClear" onclick="mClearPlanDraft()">Clear this plan</button>' +
    '<p class="morrow-footnote">A practical draft, not a perfect schedule. Adjust any step to fit your real day.</p></div>'
  );
}
function mClearPlanDraft() {
  mPlanDraft = null;
  mWrite();
  const input = document.getElementById('planInput');
  const output = document.getElementById('planOutput');
  if (input) input.value = '';
  if (output) output.innerHTML = '';
  toast('Plan cleared. Start fresh whenever you’re ready.');
}
createPlan = function () {
  const input = document.getElementById('planInput');
  const title = input ? input.value.trim() : '';
  const barrierEl = document.getElementById('planBarrier');
  const output = document.getElementById('planOutput');
  if (!title) {
    toast('Write the task you want help starting');
    if (input) input.focus();
    return;
  }
  mPlanDraft = {
    title: title.slice(0, 180),
    barrier: barrierEl ? barrierEl.value : 'Too big',
    steps: mMakeTaskSteps(title, barrierEl ? barrierEl.value : 'Too big'),
  };
  mWrite();
  if (output) output.innerHTML = mPlanMarkup();
};
function mStorePlan() {
  if (!mPlanDraft || !mPlanDraft.steps || !mPlanDraft.steps.length) {
    toast('Make a plan first');
    return [];
  }
  const draft = mPlanDraft;
  const inserted = draft.steps.map(function (name, i) {
    return { id: rid(), name: name, meta: 'Plan step ' + (i + 1) + ' of 3 · ' + draft.title, tag: 'Plan' };
  });
  tasks = inserted.concat(tasks);
  mCurrentFocusTaskId = inserted[0].id;
  mPlanDraft = null;
  persist();
  mWrite();
  return inserted;
}
savePlan = function () {
  const inserted = mStorePlan();
  if (!inserted.length) return;
  filter = 'My Tasks';
  go('Tasks');
  toast('Three clear steps added to the top of your task list');
};
function mStartPlanFocus() {
  const inserted = mStorePlan();
  if (!inserted.length) return;
  mSetFocusMethod('Quick start · 5 / 2');
  go('Focus');
  toggleTimer();
  toast('Your first plan step is up. The 5-minute focus session has started.');
}
mAIHTML = function () {
  const barrier = mPlanDraft ? mPlanDraft.barrier : 'Too big';
  return mPage(
    'Make the task make sense',
    'Turn a vague or heavy task into a first move, then build momentum from there.',
    '<div class="morrow-plan mPlanner">' +
      '<div class="eyetag">LOCAL TASK PLANNER</div><h3>What are you trying to get done?</h3>' +
      '<p>Describe one task. Lockin will shape the first three actions around the kind of work and what is making it hard to start.</p>' +
      '<label class="small" for="planInput">Task to make easier to start</label><input id="planInput" class="morrow-field" maxlength="180" placeholder="e.g. Review renal physiology for my exam" value="' +
      mEsc(mPlanDraft ? mPlanDraft.title : '') +
      '" onkeydown="if(event.key===\'Enter\')createPlan()">' +
      '<label class="mPlannerLabel" for="planBarrier">What is getting in the way?</label>' +
      '<select id="planBarrier" class="morrow-field">' +
      ['Too big', 'Not clear', 'Low energy', 'Easily distracted', 'Feels boring']
        .map(function (x) {
          return '<option' + (x === barrier ? ' selected' : '') + '>' + x + '</option>';
        })
        .join('') +
      '</select><button class="primary-wide" onclick="createPlan()">Build my next steps ↗</button>' +
      '<div id="planOutput">' +
      mPlanMarkup() +
      '</div></div>' +
      '<div class="morrow-plan"><h3>Want more help shaping it?</h3><p>Choose the optional ChatGPT handoff to copy this task into a prompt you can review and send yourself.</p>' +
      '<button class="toggle" onclick="mOpenChatGPT()">Copy task prompt &amp; open ChatGPT ↗</button>' +
      '<textarea id="mChatPrompt" class="morrow-field" style="height:82px;margin-top:10px" readonly aria-label="Prompt to copy"></textarea>' +
      '<p class="morrow-footnote">This local planner works without an account or internet connection. The optional handoff opens ChatGPT separately.</p></div>' +
      '<div class="morrow-grid">' +
      mActionCard('◷', 'Choose a focus method', 'Pomodoro, short sprint, or deep work.', 'Focus') +
      mActionCard('▤', 'Plan tomorrow', 'Leave buffer for the unexpected.', 'Tomorrow') +
      '</div>',
  );
};
chooseSound = function (kind) {
  if (!Object.prototype.hasOwnProperty.call(soundLabels, kind)) return;
  if (kind === soundKind) return;
  soundKind = kind;
  persist();
  if (soundPlaying) {
    // Give the current ambience a short, gentle fade before replacing it.
    const oldContext = audioContext;
    const oldMaster = soundMaster;
    if (oldContext && oldMaster) {
      oldMaster.gain.cancelScheduledValues(oldContext.currentTime);
      oldMaster.gain.setTargetAtTime(0, oldContext.currentTime, 0.075);
      window.setTimeout(() => {
        if (soundPlaying && soundKind === kind && audioContext === oldContext) startSound();
      }, 260);
    } else startSound();
  } else render();
};
mToggleVoicePrompts = function (on) {
  if (on && !mVoiceURI) {
    mVoicePrompts = false;
    toast('Choose and preview a voice first. Your focus can stay silent.');
  } else {
    mVoicePrompts = !!on;
    toast(mVoicePrompts ? 'Voice cues enabled' : 'Voice cues off');
  }
  mWrite();
  render();
};
mSpeak = function (text) {
  if (!('speechSynthesis' in window) || !text) {
    toast('Speech is not available in this browser');
    return;
  }
  const voice = mVoiceList().find(function (v) {
    return v.voiceURI === mVoiceURI;
  });
  if (!voice) {
    toast('Choose an installed voice before previewing');
    return;
  }
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.rate = 0.96;
  utterance.pitch = 1;
  speechSynthesis.speak(utterance);
};
mPreviewVoice = function () {
  mSpeak('One small step. Take it at your own pace.');
};
const mTimerToggleBeforeScene = toggleTimer;
toggleTimer = function () {
  const wasRunning = running;
  mTimerToggleBeforeScene();
  if (!wasRunning && running && !mIsBreak) {
    document.body.dataset.weather = mWeather;
    if (!soundPlaying) startSound();
  } else if (wasRunning && !running && soundPlaying) {
    soundPlaying = false;
    teardownAudio();
    persist();
  }
};
const mTimerResetBeforeScene = resetTimer;
resetTimer = function () {
  if (soundPlaying) {
    soundPlaying = false;
    teardownAudio();
  }
  mTimerResetBeforeScene();
  persist();
};
const mBreakBeforeScene = mStartBreak;
mStartBreak = function () {
  if (soundPlaying) {
    soundPlaying = false;
    teardownAudio();
  }
  mBreakBeforeScene();
};
const mTickBeforeScene = tick;
tick = function () {
  const wasRunning = running;
  mTickBeforeScene();
  mUpdateFocusCoachDisplay();
  if (wasRunning && !running && !mIsBreak && soundPlaying) {
    soundPlaying = false;
    teardownAudio();
    persist();
  }
};

let mFocusAnchorCue = '';
let mFocusAnchorUntil = 0;

function mFocusTask() {
  return (
    tasks.find((task) => task.id === mCurrentFocusTaskId && !done.has(task.id)) ||
    tasks.find((task) => !done.has(task.id))
  );
}

function mFocusProgressPercent() {
  const total = Math.max(1, (Number(selectedMinutes) || 15) * 60);
  const remaining = Math.max(0, Number(secs) || 0);
  return Math.max(0, Math.min(100, Math.round(((total - remaining) / total) * 100)));
}

// "Sam, choose one…" rather than "Sam, Choose one…" (keeps a leading "I" capital).
function mNameCase(text) {
  const prefix = mProfile.name ? `${mProfile.name}, ` : '';
  if (!prefix || !text.startsWith(prefix)) return text;
  const rest = text.slice(prefix.length);
  return /^I\b/.test(rest) ? text : prefix + rest.charAt(0).toLowerCase() + rest.slice(1);
}
function mFocusCoachCue() {
  return mNameCase(mFocusCoachCueText());
}
function mFocusCoachCueText() {
  const name = mProfile.name ? `${mProfile.name}, ` : '';
  const motivation = String(mProfile.motivation || '').trim();
  const task = mFocusTask();

  if (mFocusAnchorUntil > Date.now()) return mFocusAnchorCue;
  if (mIsBreak) {
    return running
      ? `${name}This is your reset. Step away from the task, stretch, drink some water, or rest your eyes.`
      : `${name}A gentle reset is ready. Choose water, movement, or a few quiet breaths.`;
  }
  if (!running && secs <= 0) {
    return `${name}This block is complete. Notice what moved, then choose what would help next.`;
  }
  if (!running) {
    const reason = motivation ? ` Keep your reason close: “${motivation}.”` : '';
    return `${name}Choose one visible action. You can begin before you feel ready.${reason}`;
  }

  const progress = mFocusProgressPercent();
  if (secs <= 60) return `${name}Final minute. Keep it gentle; one small move is enough.`;
  if (progress >= 75) return `${name}You’re in the final stretch. Decide what “enough for this block” looks like.`;
  if (progress >= 45) return `${name}You’re well into it. Take one breath, then stay with this step.`;
  return task
    ? `${name}Stay with “${task.name}.” If another thought appears, park it and come back.`
    : `${name}One task, one next move. If another thought appears, park it and come back.`;
}

function mUpdateFocusCoachDisplay() {
  const progress = mFocusProgressPercent();
  const timer = document.getElementById('timer');
  const progressBar = document.getElementById('mFocusProgress');
  const progressValue = document.getElementById('mFocusProgressValue');
  const phase = document.getElementById('mFocusPhaseLabel');
  const cue = document.getElementById('mFocusCoachCue');

  if (timer) timer.textContent = timeFmt();
  if (progressBar) progressBar.value = progress;
  if (progressValue) progressValue.textContent = `${progress}%`;
  if (phase)
    phase.textContent = mIsBreak
      ? running
        ? 'RESET IN PROGRESS'
        : 'RESET READY'
      : running
        ? 'FOCUS IN PROGRESS'
        : 'READY WHEN YOU ARE';
  if (cue) {
    const nextCue = mFocusCoachCue();
    if (cue.textContent !== nextCue) cue.textContent = nextCue;
  }
}

function mFocusAnchor() {
  const name = mProfile.name ? `${mProfile.name}, ` : '';
  mFocusAnchorCue = mNameCase(
    `${name}No guilt. Noticing the drift is your return. Choose one visible action and continue gently.`,
  );
  mFocusAnchorUntil = Date.now() + 45000;
  mUpdateFocusCoachDisplay();
  if (mVoicePrompts) mSpeak('You noticed the drift. That is your return. Choose one small action.');
}

function mFocusStartOrResume() {
  mFocusAnchorCue = '';
  mFocusAnchorUntil = 0;
  if (!running && secs <= 0) {
    const method = mMethods[mFocusMethod] || mMethods['Gentle · 15 / 3'];
    mIsBreak = false;
    selectedMinutes = method.focus;
    secs = selectedMinutes * 60;
  }
  toggleTimer();
}

function mFocusSessionMarkup(task, locked) {
  const method = mMethods[mFocusMethod] || mMethods['Gentle · 15 / 3'];
  const themes = { clear: 'Sunlit', rain: 'Rain room', dusk: 'Golden hour', night: 'Night sky' };
  const progress = mFocusProgressPercent();
  const phase = mIsBreak ? 'RESET' : 'FOCUS';
  const startLabel = running
    ? `Pause ${mIsBreak ? 'reset' : 'focus'}`
    : secs <= 0
      ? 'Start another block'
      : `Start ${mIsBreak ? 'reset' : 'focus'}`;

  return `<section class="m-focus-session ${locked ? 'is-locked' : ''}">
    ${locked ? `<div class="m-focus-lock-top"><span><i></i> FOCUS LOCK · ACTIVE</span><button class="m-focus-end-lock" onclick="mToggleFocusLock()">End lock</button></div>` : ''}
    <div class="m-focus-clock-card">
      <div class="m-focus-clock-top"><div><div class="eyetag">${mIsBreak ? 'A SMALL RESET' : locked ? 'YOUR FOCUS SPACE' : 'ONE THING AT A TIME'}</div><span class="m-focus-method">${mEsc(mFocusMethod)} · ${method.rest} min reset</span></div><span class="m-focus-atmosphere">♫ ${mEsc(soundLabels[soundKind])} · ${mEsc(themes[mWeather] || 'Sunlit')}</span></div>
      <div class="m-focus-clock-face ${running ? 'is-running' : ''}"><div class="m-focus-clock-orbit" aria-hidden="true"><i></i><b></b></div><div class="m-focus-clock-center"><span id="mFocusPhaseLabel">${mIsBreak ? (running ? 'RESET IN PROGRESS' : 'RESET READY') : running ? 'FOCUS IN PROGRESS' : 'READY WHEN YOU ARE'}</span><h2 id="timer" role="timer" aria-live="off">${timeFmt()}</h2><small>${mIsBreak ? 'TIME TO RESET' : 'TIME LEFT IN THIS BLOCK'}</small></div></div>
      <progress id="mFocusProgress" class="m-focus-progress" max="100" value="${progress}" aria-label="Focus block progress"></progress><div class="m-focus-progress-label"><span>${phase} BLOCK</span><strong id="mFocusProgressValue">${progress}%</strong></div>
      <div class="m-focus-coach" aria-live="polite"><div class="m-focus-coach-mark" aria-hidden="true">✦</div><div class="m-focus-coach-copy"><span>YOUR COACH</span><p id="mFocusCoachCue">${mEsc(mFocusCoachCue())}</p></div><button class="m-focus-anchor" onclick="mFocusAnchor()">I lost my place</button></div>
      <div class="m-focus-actions"><button class="control primary" onclick="mFocusStartOrResume()">${startLabel}</button>${locked ? '' : '<button class="control m-focus-lock-button" onclick="mToggleFocusLock()">Lock in</button>'}</div>
    </div>
    <div class="m-focus-task-card"><div><span class="eyetag">YOUR ONE THING</span><h2>${task ? mEsc(task.name) : 'An open focus block'}</h2><p>${task ? mEsc(task.meta || task.tag || 'Stay with this one step.') : 'No task is selected. Choose one simple action, or begin with a blank page.'}</p></div><div class="m-focus-task-actions">${task ? `<button class="m-focus-complete" onclick="toggle('${mEsc(task.id)}')">✓ I finished this step</button>` : ''}<button class="m-focus-park" onclick="openModal()">＋ Park a thought</button></div></div>
    ${locked ? '<p class="m-focus-lock-note">Lockin stays on this screen. Device Do Not Disturb is controlled in your device settings.</p>' : ''}
  </section>`;
}

mFocusHTML = function () {
  const method = mMethods[mFocusMethod] || mMethods['Gentle · 15 / 3'];
  const voices = mVoiceList();
  const options = voices.length
    ? voices
        .map(
          (voice) =>
            `<option value="${mEsc(voice.voiceURI)}" ${mVoiceURI === voice.voiceURI ? 'selected' : ''}>${mEsc(voice.name)} · ${mEsc(voice.lang)}</option>`,
        )
        .join('')
    : '<option value="">Use the device default</option>';
  const current = mFocusTask();
  const session = mFocusSessionMarkup(current, mFocusLocked);

  if (mFocusLocked) return `<div class="morrow-page mFocusLockedPage morrow-animated">${session}</div>`;

  const themes = [
    ['clear', 'Sunlit'],
    ['rain', 'Rain room'],
    ['dusk', 'Golden hour'],
    ['night', 'Night sky'],
  ];
  return mPage(
    'Focus, in your own rhythm',
    'Your timer, one next step, and a coach cue that changes with your session.',
    `${session}
      <div class="morrow-plan mFocusChoices m-focus-settings"><div class="eyetag">SET UP YOUR SESSION</div><h3>Choose your rhythm</h3><p>Start short, use a classic Pomodoro, or make a longer block. Your choice can change anytime.</p><label class="small" for="mTechnique">Focus rhythm</label><select class="morrow-field" id="mTechnique" onchange="mSetFocusMethod(this.value)">${Object.keys(
        mMethods,
      )
        .map((name) => `<option ${name === mFocusMethod ? 'selected' : ''}>${mEsc(name)}</option>`)
        .join(
          '',
        )}</select><button class="toggle" onclick="mStartBreak()">Start a ${method.rest}-minute reset</button></div>
      <div class="morrow-plan mFocusChoices"><div class="eyetag">SOUND + ATMOSPHERE</div><h3>Your session feel</h3><p>Your chosen sound and visual atmosphere start with the timer.</p><div class="soundrow">${Object.keys(
        soundLabels,
      )
        .map(
          (key) =>
            `<button class="soundchip ${soundKind === key ? 'selected' : ''}" aria-pressed="${soundKind === key}" onclick="chooseSound('${key}')">${mEsc(soundLabels[key])}</button>`,
        )
        .join(
          '',
        )}</div><div class="mThemeRow"><span>App atmosphere</span><div>${themes.map(([key, label]) => `<button class="toggle mThemeChip ${mWeather === key ? 'active' : ''}" aria-pressed="${mWeather === key}" onclick="mSetWeather('${key}')">${label}</button>`).join('')}</div></div><div class="mFocusVolume"><label for="mFocusVolume">Sound level</label><span>${Math.round(soundVolume * 100)}%</span></div><input id="mFocusVolume" class="volume" aria-label="Soundscape volume" type="range" min="0" max="0.55" step="0.01" value="${soundVolume}" oninput="setSoundVolume(this.value)"><button class="toggle" style="margin-top:10px;width:100%" onclick="go('Music')">Connect a music app ↗</button></div>
      ${mVoiceCardHTML()}`,
  );
};

// ---- High-quality soundscapes (replaces the old 3-second noise loop) -------------------------
// Scenes are rendered on the device by window.MorrowSounds (tested module) into long seamless
// stereo loops, played through a soft room reverb with a gentle fade in. Loads before pro.js so
// the Pro gate still wraps startSound.

var mSoundCache = {}; // kind -> [left, right] at a sample rate
(function mUpgradeSoundLabels() {
  Object.keys(soundLabels).forEach((k) => delete soundLabels[k]);
  Object.assign(soundLabels, window.MorrowSounds.SOUNDS);
  if (!(soundKind in soundLabels)) soundKind = 'rain';
})();

// Rendered at up to 32 kHz (plenty for these sounds) in a background worker, then kept in memory.
async function mSoundData(kind, rate) {
  const r = Math.min(rate, 32000);
  const key = `${kind}@${r}`;
  if (!mSoundCache[key])
    mSoundCache[key] = window.MorrowSounds.renderSoundscapeAsync(kind, r, kind === 'tone' ? 16 : 24).then((d) => [
      ...d,
      r,
    ]);
  return mSoundCache[key];
}

startSound = async function () {
  if (soundKind === 'off') {
    soundPlaying = false;
    teardownAudio();
    persist();
    render();
    return;
  }
  try {
    teardownAudio();
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) {
      toast('Soundscapes are not supported in this browser');
      return;
    }
    const kind = soundKind;
    audioContext = new C();
    const ctx = audioContext;
    await ctx.resume();
    const [left, right, dataRate] = await mSoundData(kind, ctx.sampleRate);
    if (audioContext !== ctx || soundKind !== kind) return; // changed while preparing
    const rate = ctx.sampleRate;
    const buffer = audioContext.createBuffer(2, left.length, dataRate);
    buffer.copyToChannel(left, 0);
    buffer.copyToChannel(right, 1);

    soundMaster = audioContext.createGain();
    soundMaster.gain.setValueAtTime(0, audioContext.currentTime);
    soundMaster.gain.linearRampToValueAtTime(soundVolume * 0.9, audioContext.currentTime + 1.8);
    soundMaster.connect(audioContext.destination);

    const src = audioContext.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const dry = audioContext.createGain();
    src.connect(dry);
    dry.connect(soundMaster);
    soundNodes.push(src, dry);

    const wetLevel = window.MorrowSounds.REVERB[soundKind] || 0;
    if (wetLevel) {
      const [irL, irR] = window.MorrowSounds.roomImpulse(rate);
      const ir = audioContext.createBuffer(2, irL.length, rate);
      ir.copyToChannel(irL, 0);
      ir.copyToChannel(irR, 1);
      const verb = audioContext.createConvolver();
      verb.buffer = ir;
      const wet = audioContext.createGain();
      wet.gain.value = wetLevel;
      dry.gain.value = 1 - wetLevel * 0.5;
      src.connect(verb);
      verb.connect(wet);
      wet.connect(soundMaster);
      soundNodes.push(verb, wet);
    }
    // Start at a random point so the loop never begins the same way twice.
    src.start(0, Math.random() * buffer.duration);
    soundPlaying = true;
    persist();
    render();
  } catch (e) {
    teardownAudio();
    soundPlaying = false;
    toast('Sound could not start. Tap play to try again.');
  }
};

setSoundVolume = function (v) {
  soundVolume = Number(v);
  if (soundMaster && audioContext) soundMaster.gain.setTargetAtTime(soundVolume * 0.9, audioContext.currentTime, 0.08);
  persist();
  const label = document.querySelector('.music-player .row span.small:last-child, .mFocusVolume span');
  if (label) label.textContent = Math.round(soundVolume * 100) + '%';
};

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

/* Lockin voice: a natural narrator, mini-reels spoken in step with their captions, spoken course
   lessons with a live transcript, and gentle time checks during focus. All speech is on-device. */
// `var` so screens rendered while this file is still loading never hit an uninitialised binding.
var mVoiceRate = window.MorrowVoice.clampRate(mSaved.voiceRate ?? window.MorrowVoice.DEFAULT_RATE);
var mReelVoice = mSaved.reelVoice !== false;
var mTimeChecks = mSaved.timeChecks !== false;
var mVoiceOwner = ''; // 'reel' | 'lecture' | 'coach': who is using the narrator right now
var mVoiceLine = -1;
var mLectureDay = 0;
const M_VOICE_RATES = [0.85, 0.95, 1.1, 1.25];

const mVoiceBaseWrite = mWrite;
mWrite = function () {
  mVoiceBaseWrite();
  try {
    const root = mRootRead();
    root.morrow = Object.assign({}, root.morrow || {}, {
      voiceRate: mVoiceRate,
      reelVoice: mReelVoice,
      timeChecks: mTimeChecks,
      naturalVoice: mNaturalVoice,
      naturalSpeaker: mNaturalSpeaker,
    });
    window.MorrowStorage.syncLegacyRoot(root);
  } catch (e) {}
};

function mAllVoices() {
  return 'speechSynthesis' in window ? speechSynthesis.getVoices() : [];
}
function mVoiceLang() {
  return navigator.language || 'en-US';
}
function mActiveVoice() {
  return window.MorrowVoice.pickVoice(mAllVoices(), { lang: mVoiceLang(), preferredURI: mVoiceURI });
}
// Natural voice (Pro, when the server has it switched on): studio-quality lines, cached on the device
// for this session; any failure falls back to the device voice for that line.
var mNaturalVoice = mSaved.naturalVoice !== false;
var mNaturalSpeaker = window.MorrowVoice.NATURAL_VOICES.some((v) => v.id === mSaved.naturalSpeaker)
  ? mSaved.naturalSpeaker
  : 'luna';
const mClipCache = new Map(); // `${speaker}|${text}` -> object URL
function mNaturalOn() {
  const s = window.MorrowAccount?.state();
  return !!(mNaturalVoice && s?.tts && s.profile && !mProGated());
}
async function mNaturalClip(text) {
  if (!mNaturalOn() || typeof Audio !== 'function') return null;
  const key = `${mNaturalSpeaker}|${text}`;
  let url = mClipCache.get(key);
  if (!url) {
    const blob = await window.MorrowAccount.tts(text, mNaturalSpeaker);
    if (!blob) return null;
    url = URL.createObjectURL(blob);
    mClipCache.set(key, url);
    if (mClipCache.size > 120) {
      const [oldKey, oldUrl] = mClipCache.entries().next().value;
      URL.revokeObjectURL(oldUrl);
      mClipCache.delete(oldKey);
    }
  }
  const audio = new Audio(url);
  return {
    play(rate) {
      audio.playbackRate = Math.min(1.25, Math.max(0.8, rate / window.MorrowVoice.DEFAULT_RATE));
      audio.preservesPitch = true;
      return new Promise((resolve, reject) => {
        audio.onended = resolve;
        audio.onerror = reject;
        audio.play().catch(reject);
      });
    },
    stop() {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
    },
  };
}
const mNarrator = window.MorrowVoice.createNarrator({
  synth: 'speechSynthesis' in window ? window.speechSynthesis : null,
  Utterance: window.SpeechSynthesisUtterance || null,
  getVoice: mActiveVoice,
  getRate: () => mVoiceRate,
  getAudio: (text) => mNaturalClip(text),
});
function mToggleNaturalVoice(on) {
  if (on && mProGated()) {
    mProOpen('focusVoice');
    render();
    return;
  }
  mNaturalVoice = !!on;
  mWrite();
  render();
}
function mChooseNaturalSpeaker(id) {
  if (!window.MorrowVoice.NATURAL_VOICES.some((v) => v.id === id)) return;
  mNaturalSpeaker = id;
  mWrite();
  mPreviewVoice();
}
if ('speechSynthesis' in window && speechSynthesis.addEventListener) {
  // Chrome and Android load their voice list a moment after start-up.
  speechSynthesis.addEventListener('voiceschanged', () => {
    const select = document.getElementById('mVoiceSelect');
    if (select && document.activeElement !== select && !running) render();
  });
}

mVoiceList = function () {
  return window.MorrowVoice.rankVoices(mAllVoices(), mVoiceLang());
};

function mStopNarration() {
  mNarrator.stop();
  mVoiceOwner = '';
  mVoiceLine = -1;
}

mSpeak = function (text) {
  if (!text) return;
  if (!mNarrator.available()) {
    toast('Speech is not available on this device');
    return;
  }
  if (mVoiceOwner === 'reel') reelPlaying = false;
  mVoiceOwner = 'coach';
  mVoiceLine = -1;
  mNarrator.play(window.MorrowVoice.splitIntoLines(text), {
    onEnd: () => {
      if (mVoiceOwner === 'coach') mVoiceOwner = '';
    },
  });
};
mPreviewVoice = function () {
  mSpeak('Hi, I am your Lockin coach. One small step is enough to begin. You can pause whenever you need.');
};
mToggleVoicePrompts = function (on) {
  mVoicePrompts = !!on;
  mWrite();
  toast(mVoicePrompts ? 'Spoken cues are on' : 'Spoken cues are off');
  if (mVoicePrompts) mSpeak('Spoken cues are on. Choose one next step.');
  render();
};
function mToggleTimeChecks(on) {
  mTimeChecks = !!on;
  mWrite();
  toast(mTimeChecks ? 'Time checks are on' : 'Time checks are off');
}
function mRateLabel(rate = mVoiceRate) {
  return `${Number(rate).toFixed(2).replace(/0$/, '')}×`;
}
function mSetVoiceRate(value) {
  mVoiceRate = window.MorrowVoice.clampRate(value);
  mWrite();
  document.querySelectorAll('[data-voice-rate]').forEach((el) => (el.textContent = mRateLabel()));
}
function mCycleVoiceRate() {
  const next = M_VOICE_RATES.find((r) => r > mVoiceRate + 0.001) || M_VOICE_RATES[0];
  mSetVoiceRate(next);
  toast(`Voice speed ${mRateLabel()}`);
  if (mNarrator.playing) {
    // Apply the new speed from the current line.
    mNarrator.pause();
    mNarrator.resume();
  }
}

/** The coach voice card on the Focus screen. */
function mNaturalCardHTML() {
  const s = window.MorrowAccount?.state();
  if (!s?.tts) return '';
  const choices = window.MorrowVoice.NATURAL_VOICES.map(
    (v) => `<option value="${v.id}" ${v.id === mNaturalSpeaker ? 'selected' : ''}>${mEsc(v.label)}</option>`,
  ).join('');
  const note = !s.profile
    ? 'Sign in with Pro to use the studio voice.'
    : mProGated()
      ? 'The studio voice is part of Lockin Pro.'
      : 'A studio-quality voice reads your cues and lessons. Only the words being read are sent to make the audio.';
  return `<div class="m-natural"><label class="small mVoiceToggle"><input type="checkbox" role="switch" ${mNaturalVoice && !mProGated() ? 'checked' : ''} onchange="mToggleNaturalVoice(this.checked)"> Studio voice <span class="m-pro-tag">PRO</span></label>
    <p class="morrow-footnote">${note}</p>
    ${mNaturalOn() ? `<label class="small" for="mNaturalSpeaker">Studio voice</label><select class="morrow-field" id="mNaturalSpeaker" onchange="mChooseNaturalSpeaker(this.value)">${choices}</select>` : ''}</div>`;
}
function mVoiceCardHTML() {
  const voices = mVoiceList();
  const auto = window.MorrowVoice.pickVoice(voices, { lang: mVoiceLang() });
  const natural = (v) => (window.MorrowVoice.isNaturalVoice(v) ? '★ ' : '');
  const options = voices
    .map(
      (v) =>
        `<option value="${mEsc(v.voiceURI)}" ${mVoiceURI === v.voiceURI ? 'selected' : ''}>${natural(v)}${mEsc(v.name)} · ${mEsc(v.lang)}</option>`,
    )
    .join('');
  return `<div class="morrow-voice m-voice-card"><div class="row"><div><div class="eyetag">COACH VOICE</div><div class="meta">${mNaturalOn() ? 'Studio voice is on. If you are offline, the best voice on this device takes over.' : 'Lockin picks the most natural voice on this device. Everything is spoken on your device.'}</div></div><span class="lime">♫</span></div>
    ${mNaturalCardHTML()}
    <label class="small" for="mVoiceSelect">${mNaturalOn() ? 'Device voice (used offline)' : 'Voice'}</label><select class="morrow-field" id="mVoiceSelect" onchange="mChooseVoice(this.value)"><option value="">${auto ? `Best available · ${mEsc(auto.name)}` : 'Device default voice'}</option>${options}</select>
    <div class="m-voice-rate"><label class="small" for="mVoiceRate">Speaking speed</label><output class="small" data-voice-rate>${mRateLabel()}</output></div>
    <input id="mVoiceRate" class="volume" type="range" min="${window.MorrowVoice.RATE_MIN}" max="${window.MorrowVoice.RATE_MAX}" step="0.05" value="${mVoiceRate}" oninput="mSetVoiceRate(this.value)">
    <label class="small mVoiceToggle"><input type="checkbox" ${mVoicePrompts ? 'checked' : ''} onchange="mToggleVoicePrompts(this.checked)"> Speak start, return and finish cues</label>
    <label class="small mVoiceToggle"><input type="checkbox" ${mTimeChecks ? 'checked' : ''} onchange="mToggleTimeChecks(this.checked)"> Time checks: halfway, 5 minutes and 1 minute left</label>
    <button class="toggle m-voice-preview" onclick="mPreviewVoice()">▶ Hear this voice</button>
    <p class="morrow-footnote">★ marks natural-sounding voices. For more, add a voice in your device settings (iPhone and Mac: Spoken Content; Android: Text-to-speech; Windows: Speech). Lockin will use it automatically.</p></div>`;
}

/* Time checks: a toast (and a spoken cue when cues are on) at halfway, 5 and 1 minute left. */
const mVoiceBaseTick = tick;
tick = function () {
  const wasRunning = running,
    wasBreak = mIsBreak;
  mVoiceBaseTick();
  if (!mTimeChecks || wasBreak || !wasRunning || !running) return;
  const cue = window.MorrowTimeChecks.timeCheckFor((Number(selectedMinutes) || 0) * 60, secs);
  if (!cue) return;
  toast(`⏱ ${cue.text}`);
  if (mVoicePrompts) mSpeak(cue.text);
};

/* Mini-reels: the voice reads the hook and each scene, and the picture and captions follow it. */
function mReelLines(l) {
  return [`${l.title}. ${l.hook}`, ...l.scenes];
}
function mReelShowLine(i, idx, total) {
  const l = lessons[i],
    stage = document.getElementById('reelStage');
  if (!stage) return;
  const scene = Math.max(0, Math.min(3, idx - 1));
  stage.dataset.scene = String(scene);
  const icon = document.getElementById('reelIcon'),
    caption = document.getElementById('reelCaption'),
    bar = document.getElementById('reelProgress'),
    btn = document.getElementById('reelPlayButton');
  if (icon) icon.textContent = l.icon[scene];
  if (caption) caption.textContent = mReelLines(l)[idx] || l.hook;
  if (bar) bar.dataset.progress = String(Math.round(((idx + 1) / total) * 100));
  if (btn) btn.textContent = reelPlaying ? 'Ⅱ Pause' : '▶ Continue';
}
const mVoiceBaseToggleReel = toggleReel;
toggleReel = function () {
  if (!mReelVoice || !mNarrator.available()) {
    mVoiceBaseToggleReel();
    return;
  }
  const i = reelIndex < 0 ? dailyReelIndex() : reelIndex,
    lines = mReelLines(lessons[i]);
  clearInterval(reelTimer);
  if (mVoiceOwner === 'reel' && mNarrator.playing) {
    reelPlaying = false;
    mNarrator.pause();
    mReelShowLine(i, mNarrator.index, lines.length);
    return;
  }
  reelPlaying = true;
  if (mVoiceOwner === 'reel' && mNarrator.length && mNarrator.resume()) return;
  mVoiceOwner = 'reel';
  mNarrator.play(lines, {
    onLine: (idx) => {
      mVoiceLine = idx;
      mReelShowLine(i, idx, lines.length);
    },
    onEnd: () => {
      reelPlaying = false;
      mVoiceOwner = '';
      watchedReels.add(i);
      persist();
      const btn = document.getElementById('reelPlayButton'),
        bar = document.getElementById('reelProgress');
      if (bar) bar.dataset.progress = '100';
      if (btn) btn.textContent = '↻ Play again';
      toast('One small idea, ready when you are');
    },
    onError: () => {
      reelPlaying = false;
      mVoiceOwner = '';
      toast('The voice stopped. Captions still work: try Voice off.');
    },
  });
};
const mVoiceBaseReplayReel = replayReel;
replayReel = function () {
  if (!mReelVoice || !mNarrator.available()) {
    mVoiceBaseReplayReel();
    return;
  }
  mStopNarration();
  reelPlaying = false;
  toggleReel();
};
readReel = function () {
  if (!mReelVoice) mToggleReelVoice();
  replayReel();
};
function mToggleReelVoice() {
  mReelVoice = !mReelVoice;
  if (mVoiceOwner === 'reel') mStopNarration();
  reelPlaying = false;
  clearInterval(reelTimer);
  mWrite();
  render();
  toast(mReelVoice ? 'Mini-reels will be spoken' : 'Mini-reels play silently with captions');
}
function mReelVoiceButton() {
  return `<button class="toggle" aria-pressed="${mReelVoice}" onclick="mToggleReelVoice()">${mReelVoice ? '🔊 Voice on' : '🔇 Voice off'}</button><button class="toggle" onclick="mCycleVoiceRate()">Speed <span data-voice-rate>${mRateLabel()}</span></button>`;
}
const mVoiceBaseLoadReel = loadReel;
loadReel = function (i) {
  mStopNarration();
  mVoiceBaseLoadReel(i);
};

/* Course lessons: a short spoken lesson per day with the full transcript on screen. */
function mLectureLines(day) {
  const lesson = mCourse[day - 1];
  return lesson ? window.MorrowLectures.lectureLines(day, lesson.title, lesson.action) : [];
}
function mLectureHTML(day) {
  const lines = mLectureLines(day);
  if (!lines.length) return '';
  const mine = mVoiceOwner === 'lecture' && mLectureDay === day;
  const label =
    mine && mNarrator.playing ? 'Ⅱ Pause' : mine && mVoiceLine > 0 ? '▶ Continue' : '▶ Listen to this lesson';
  const minutes = Math.max(1, Math.round(lines.join(' ').split(/\s+/).length / 150));
  return `<section class="m-lecture" aria-label="Day ${day} lesson"><div class="row"><span class="eyetag">TODAY’S LESSON · ABOUT ${minutes} MIN</span><button class="toggle" onclick="mCycleVoiceRate()">Speed <span data-voice-rate>${mRateLabel()}</span></button></div>
    <ol class="m-lecture-lines">${lines
      .map(
        (line, i) =>
          `<li id="mLectureLine${i}" class="${mine && i === mVoiceLine ? 'is-speaking' : mine && i < mVoiceLine ? 'is-done' : ''}">${mEsc(line)}</li>`,
      )
      .join('')}</ol>
    <div class="m-lecture-controls"><button class="primary-wide" id="mLectureButton" onclick="mLectureToggle(${day})">${label}</button><button class="toggle" onclick="mLectureRestart(${day})">↺ Start over</button></div>
    <p class="morrow-footnote">Spoken by a voice on your device. The full text stays on screen, so you can read along or read instead.</p></section>`;
}
function mLectureShow(idx) {
  document.querySelectorAll('.m-lecture-lines li').forEach((li, i) => {
    li.classList.toggle('is-speaking', i === idx);
    li.classList.toggle('is-done', i < idx);
  });
  const line = document.getElementById(`mLectureLine${idx}`);
  if (line && typeof line.scrollIntoView === 'function') line.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  const btn = document.getElementById('mLectureButton');
  if (btn) btn.textContent = mNarrator.playing ? 'Ⅱ Pause' : '▶ Continue';
}
function mLectureToggle(day) {
  if (!mNarrator.available()) {
    toast('Speech is not available on this device. The lesson text is on screen.');
    return;
  }
  if (mVoiceOwner === 'lecture' && mLectureDay === day) {
    if (mNarrator.playing) {
      mNarrator.pause();
      mLectureShow(mVoiceLine);
      return;
    }
    if (mNarrator.resume()) {
      mLectureShow(mVoiceLine);
      return;
    }
  }
  mLectureRestart(day);
}
function mLectureRestart(day) {
  if (!mLectureAllowed(day)) return;
  if (!mNarrator.available()) {
    toast('Speech is not available on this device. The lesson text is on screen.');
    return;
  }
  mVoiceOwner = 'lecture';
  mLectureDay = day;
  mNarrator.play(mLectureLines(day), {
    onLine: (idx) => {
      mVoiceLine = idx;
      mLectureShow(idx);
    },
    onEnd: () => {
      mVoiceOwner = '';
      mVoiceLine = -1;
      document.querySelectorAll('.m-lecture-lines li').forEach((li) => {
        li.classList.remove('is-speaking');
        li.classList.add('is-done');
      });
      const btn = document.getElementById('mLectureButton');
      if (btn) btn.textContent = '↻ Listen again';
      toast('Lesson finished. Try the experiment when it suits you.');
    },
    onError: () => {
      mVoiceOwner = '';
      toast('The voice stopped. The lesson text is still on screen.');
    },
  });
}
const mVoiceBaseCourseHTML = mCourseHTML;
mCourseHTML = function () {
  const html = mVoiceBaseCourseHTML();
  const day = mCourseSelected || mNextCourseDay();
  const marker = '<div class="morrow-kicker">30 flexible lessons</div>';
  if (!html.includes(marker)) return html;
  if (!mCourseDayLocked(day)) return html.replace(marker, mLectureHTML(day) + marker);
  // Free: show what the lesson is about, then offer the free week or Pro.
  const free = mPlan.FREE_LIMITS.courseDays;
  let out = html.replace(/<button class="primary-wide"[^>]*onclick="mCompleteCourseDay\(\d+\)">[^<]*<\/button>/, '');
  out = out.replace(
    marker,
    `<div class="m-course-locked"><span class="eyetag">LESSON ${day} · PRO</span><h3>You have heard ${free} lessons free. ${30 - free} more are ready.</h3><p>Each one is a short spoken lesson with captions and one small experiment for the day.</p>${
      mTrialAvailable()
        ? `<button class="primary-wide" onclick="mProStartTrial()">Try Pro free for ${mTrialDays()} days</button>`
        : `<button class="primary-wide" onclick="go('Membership')">See Lockin Pro</button>`
    }<button class="toggle" onclick="mSetCourseDay(1)">Back to lesson 1</button></div>` + marker,
  );
  return out.replace(/(class="morrow-daydot[^"]*)("[^>]*onclick="mSetCourseDay\((\d+)\))/g, (m, a, b, d) =>
    Number(d) > free ? `${a} is-locked${b}` : m,
  );
};
function mCourseDayLocked(day) {
  return mProGated() && day > mPlan.FREE_LIMITS.courseDays;
}
const mVoiceBaseCompleteCourseDay = mCompleteCourseDay;
mCompleteCourseDay = function (day) {
  if (mCourseDayLocked(day)) {
    mProOpen('Course');
    return;
  }
  mVoiceBaseCompleteCourseDay(day);
};
function mLectureAllowed(day) {
  if (!mCourseDayLocked(day)) return true;
  mProOpen('Course');
  return false;
}
const mVoiceBaseSetCourseDay = mSetCourseDay;
mSetCourseDay = function (day) {
  if (mVoiceOwner === 'lecture') mStopNarration();
  mVoiceBaseSetCourseDay(day);
};

/* Leaving a screen stops its narration; coach cues carry on. */
const mVoiceBaseGo = go;
go = function (next) {
  if ((mVoiceOwner === 'reel' && next !== 'Videos') || (mVoiceOwner === 'lecture' && next !== 'Course')) {
    mStopNarration();
    reelPlaying = false;
  }
  return mVoiceBaseGo(next);
};

// ---- Focus games and video lessons ----------------------------------------------------------
// Rules and content come from window.MorrowGames and window.MorrowVideos (tested modules);
// this file draws the screens. Two screens: 'Games' and 'Lessons'. Free users get two games and
// the first video lesson; the rest open the Pro sheet.

var mGames = window.MorrowGames;
var mVideos = window.MorrowVideos;
var mGameView = ''; // '' = list, otherwise a game id
var mGameState = null; // live state of the open game
var mGameTimers = [];
var mVideoView = ''; // '' = list, otherwise a video id
var mVideoState = null; // { scene, line, playing, timer }

function mPlayStorage() {
  try {
    return JSON.parse(localStorage.getItem('lockin:play') || '{}') || {};
  } catch {
    return {};
  }
}
function mPlaySave(data) {
  try {
    localStorage.setItem('lockin:play', JSON.stringify(data));
  } catch {
    /* storage full or blocked: scores are a bonus */
  }
}
var mPlayData = mPlayStorage(); // { bests: {}, played: n, watched: [] }

function mPlayLater(fn, ms) {
  const id = setTimeout(fn, ms);
  mGameTimers.push(id);
  return id;
}
function mGameStop() {
  mGameTimers.forEach((id) => {
    clearTimeout(id);
    clearInterval(id);
  });
  mGameTimers = [];
  mGameState = null;
}

// ---------------------------------------------------------------------------------- games list
function mGameLocked(id) {
  const game = mGames.gameById(id);
  return !!game && !game.free && mProGated();
}

function mGamesListHTML() {
  const bests = mPlayData.bests || {};
  const cards = mGames.GAMES.map((game) => {
    const locked = mGameLocked(game.id);
    return `<article class="m-game-card${locked ? ' is-locked' : ''}">
      <div class="m-game-icon m-game-icon-${game.id}" aria-hidden="true"></div>
      <div class="m-game-text"><b>${game.title}</b><span class="m-game-skill">${game.skill}</span><span>${game.blurb}</span>
      <span class="m-game-best">Best: ${mGames.formatScore(game.id, bests[game.id])}</span></div>
      <button class="${locked ? 'toggle' : 'primary-wide'} m-game-play" onclick="mGameOpen('${game.id}')">${locked ? 'Pro' : 'Play'}</button>
    </article>`;
  }).join('');
  return mPage(
    'Focus games',
    'Two-minute warm-ups to get your attention moving.',
    `<div class="m-game-list">${cards}</div>
    <div class="card m-game-note"><b>What the research says</b><p class="small">Brain-training games mostly make you better at the game itself; studies find little effect on everyday ADHD symptoms. So use these as a short, fun warm-up before a real task, not as treatment. Moving your body has stronger evidence: see the video lesson "Move first, focus after".</p></div>`,
  );
}

function mGameOpen(id) {
  if (!mGames.gameById(id)) return;
  if (mGameLocked(id)) {
    mProOpen('games');
    return;
  }
  mGameStop();
  mGameView = id;
  mGameState = { id, phase: 'ready' };
  render();
}
function mGameBack() {
  mGameStop();
  mGameView = '';
  render();
}

function mGameFrame(title, body, hint = '') {
  return `<div class="morrow-page morrow-animated m-game">${header(title, hint)}
    <div class="m-game-top"><button class="toggle" onclick="mGameBack()">‹ All games</button><span class="m-game-status" id="mGameStatus" aria-live="polite"></span></div>
    <div class="m-game-board" id="mGameBoard">${body}</div></div>`;
}

function mGameStartButton(label = 'Start') {
  return `<div class="m-game-ready"><button class="primary-wide" onclick="mGameStart()">${label}</button></div>`;
}

function mGameStatus(text) {
  const el = document.getElementById('mGameStatus');
  if (el) el.textContent = text;
}

function mGameFinish(score, summary) {
  const id = mGameState?.id;
  if (!id) return;
  const result = mGames.recordScore(mPlayData.bests || {}, id, score);
  mPlayData = { ...mPlayData, bests: result.bests, played: (mPlayData.played || 0) + 1 };
  mPlaySave(mPlayData);
  mGameTimers.forEach((t) => {
    clearTimeout(t);
    clearInterval(t);
  });
  mGameTimers = [];
  mGameState = { id, phase: 'done' };
  const board = document.getElementById('mGameBoard');
  if (board)
    board.innerHTML = `<div class="m-game-result"><div class="m-game-score">${mGames.formatScore(id, score)}</div>
      <p>${summary}</p>${result.improved ? '<p class="m-game-new">New personal best</p>' : ''}
      <div class="m-game-actions"><button class="primary-wide" onclick="mGameOpen('${id}')">Play again</button><button class="toggle" onclick="go('Focus')">Start a focus session</button></div></div>`;
  mGameStatus('');
  if (result.improved) toast('New personal best');
}

function mGameStart() {
  if (!mGameState) return;
  const id = mGameState.id;
  if (id === 'path') mPathStart();
  else if (id === 'spot') mSpotStart();
  else if (id === 'wait') mWaitStart();
  else if (id === 'echo') mEchoStart();
  else if (id === 'breath') mBreathStart();
}

function mGameHTML() {
  const game = mGames.gameById(mGameView);
  const intros = {
    path: 'Tap the numbers from 1 to 16 in order. The clock starts on your first tap.',
    spot: 'Each round, one tile is different. Tap it. You have 45 seconds; rounds get trickier.',
    wait: 'A circle appears. Tap it fast when it is green. When it is red, do nothing.',
    echo: 'Watch the tiles light up, then tap them in the same order. Each level adds one.',
    breath: 'Breathe in as the circle grows, hold, and breathe out as it shrinks. One minute.',
  };
  return mGameFrame(game.title, `<p class="m-game-intro">${intros[game.id]}</p>${mGameStartButton()}`, game.skill);
}

// ------------------------------------------------------------------------------- Number Path
function mPathStart() {
  const order = mGames.numberGrid(16);
  mGameState = { id: 'path', phase: 'play', next: 1, started: 0 };
  document.getElementById('mGameBoard').innerHTML =
    `<div class="m-grid m-grid-4">${order.map((n) => `<button class="m-cell" onclick="mPathTap(this, ${n})">${n}</button>`).join('')}</div>`;
  mGameStatus('Find 1');
}
function mPathTap(el, n) {
  const s = mGameState;
  if (!s || s.id !== 'path' || s.phase !== 'play') return;
  if (n !== s.next) {
    el.classList.remove('is-wrong');
    void el.offsetWidth;
    el.classList.add('is-wrong');
    return;
  }
  if (n === 1) s.started = performance.now();
  el.classList.add('is-done');
  el.disabled = true;
  s.next += 1;
  if (s.next > 16) {
    const seconds = Math.round((performance.now() - s.started) / 100) / 10;
    mGameFinish(seconds, 'Smooth scanning. A fast warm-up like this can make the first step of a task feel lighter.');
  } else mGameStatus(`Find ${s.next}`);
}

// ---------------------------------------------------------------------------- Spot the Odd One
function mSpotStart() {
  mGameState = { id: 'spot', phase: 'play', round: 1, points: 0, ends: Date.now() + 45000 };
  mSpotDraw();
  const tick = setInterval(() => {
    const left = Math.max(0, Math.ceil((mGameState.ends - Date.now()) / 1000));
    mGameStatus(`${left}s · ${mGameState.points} pts`);
    if (left <= 0) mGameFinish(mGameState.points, `You reached round ${mGameState.round}.`);
  }, 250);
  mGameTimers.push(tick);
}
function mSpotDraw() {
  const s = mGameState;
  const round = mGames.spotRound(s.round);
  s.odd = round.oddIndex;
  s.shown = Date.now();
  document.getElementById('mGameBoard').innerHTML =
    `<div class="m-grid m-grid-${round.side}">${round.cells.map((c, i) => `<button class="m-cell m-cell-symbol" aria-label="Tile ${i + 1}" onclick="mSpotTap(this, ${i})">${c}</button>`).join('')}</div>`;
}
function mSpotTap(el, i) {
  const s = mGameState;
  if (!s || s.id !== 'spot' || s.phase !== 'play') return;
  if (i !== s.odd) {
    el.classList.remove('is-wrong');
    void el.offsetWidth;
    el.classList.add('is-wrong');
    s.points = Math.max(0, s.points - 5);
    return;
  }
  const quick = Math.max(0, 30 - Math.floor((Date.now() - s.shown) / 100));
  s.points += 10 + quick;
  s.round += 1;
  mSpotDraw();
}

// ----------------------------------------------------------------------------- Wait for Green
function mWaitStart() {
  mGameState = { id: 'wait', phase: 'play', trials: mGames.goNoGoTrials(24), index: -1, results: [], current: null };
  document.getElementById('mGameBoard').innerHTML =
    `<button class="m-wait-pad" id="mWaitPad" onclick="mWaitTap()" aria-label="Tap when green"><span class="m-wait-dot" id="mWaitDot"></span></button>`;
  mWaitNext();
}
function mWaitNext() {
  const s = mGameState;
  if (!s || s.id !== 'wait') return;
  const dot = document.getElementById('mWaitDot');
  if (dot) dot.className = 'm-wait-dot';
  s.current = null;
  s.index += 1;
  if (s.index >= s.trials.length) {
    const score = mGames.scoreGoNoGo(s.results);
    mGameFinish(
      score.points,
      `${score.accuracy}% right · average ${score.averageMs || '—'} ms on green · ${score.falseTaps} early taps on red.`,
    );
    return;
  }
  mGameStatus(`${s.index + 1} of ${s.trials.length}`);
  mPlayLater(
    () => {
      const kind = s.trials[s.index];
      s.current = { kind, tapped: false, shownAt: performance.now() };
      const d = document.getElementById('mWaitDot');
      if (d) d.className = `m-wait-dot is-${kind}`;
      mPlayLater(() => {
        if (s.current) s.results.push({ kind: s.current.kind, tapped: s.current.tapped, ms: s.current.ms });
        mWaitNext();
      }, 900);
    },
    500 + Math.floor(Math.random() * 700),
  );
}
function mWaitTap() {
  const s = mGameState;
  if (!s || s.id !== 'wait' || !s.current || s.current.tapped) return;
  s.current.tapped = true;
  s.current.ms = Math.round(performance.now() - s.current.shownAt);
  const d = document.getElementById('mWaitDot');
  if (d) d.classList.add(s.current.kind === 'go' ? 'is-hit' : 'is-miss');
}

// ------------------------------------------------------------------------------- Echo Pattern
function mEchoStart() {
  mGameState = { id: 'echo', phase: 'play', level: 1, seq: [], input: [], listening: false };
  document.getElementById('mGameBoard').innerHTML =
    `<div class="m-grid m-grid-2 m-echo">${[0, 1, 2, 3].map((t) => `<button class="m-cell m-echo-${t}" id="mEcho${t}" aria-label="Tile ${t + 1}" onclick="mEchoTap(${t})"></button>`).join('')}</div>`;
  mEchoRound();
}
function mEchoRound() {
  const s = mGameState;
  s.seq = mGames.echoSequence(s.level + 2);
  s.input = [];
  s.listening = false;
  mGameStatus(`Level ${s.level} · watch`);
  s.seq.forEach((tile, i) => {
    mPlayLater(() => mEchoFlash(tile), 700 + i * 650);
  });
  mPlayLater(
    () => {
      s.listening = true;
      mGameStatus(`Level ${s.level} · your turn`);
    },
    700 + s.seq.length * 650,
  );
}
function mEchoFlash(tile) {
  const el = document.getElementById('mEcho' + tile);
  if (!el) return;
  el.classList.add('is-lit');
  mPlayLater(() => el.classList.remove('is-lit'), 380);
}
function mEchoTap(tile) {
  const s = mGameState;
  if (!s || s.id !== 'echo' || !s.listening) return;
  mEchoFlash(tile);
  s.input.push(tile);
  const i = s.input.length - 1;
  if (s.input[i] !== s.seq[i]) {
    s.listening = false;
    mGameFinish(
      s.level - 1,
      `You held ${s.level + 1} steps in mind at your best. Writing steps down frees that space for thinking.`,
    );
    return;
  }
  if (s.input.length === s.seq.length) {
    s.listening = false;
    s.level += 1;
    mPlayLater(mEchoRound, 600);
  }
}

// ------------------------------------------------------------------------------ Steady Breath
function mBreathStart() {
  mGameState = { id: 'breath', phase: 'play', started: Date.now() };
  document.getElementById('mGameBoard').innerHTML =
    `<div class="m-breath"><div class="m-breath-orb is-in" id="mBreathOrb"></div><p class="m-breath-word" id="mBreathWord">Breathe in</p></div>`;
  const words = { in: 'Breathe in', hold: 'Hold', out: 'Breathe out' };
  let last = '';
  const tick = setInterval(() => {
    const elapsed = (Date.now() - mGameState.started) / 1000;
    const phase = mGames.breathPhase(elapsed);
    if (phase !== last) {
      last = phase;
      const orb = document.getElementById('mBreathOrb');
      const word = document.getElementById('mBreathWord');
      if (orb) orb.className = `m-breath-orb is-${phase}`;
      if (word) word.textContent = words[phase];
    }
    mGameStatus(`${Math.max(0, 60 - Math.floor(elapsed))}s`);
    if (elapsed >= 60) {
      const breaths = Math.floor(60 / mGames.breathCycleSeconds());
      mGameFinish(breaths, 'A calmer body makes it easier to choose one next step.');
    }
  }, 200);
  mGameTimers.push(tick);
}

// ------------------------------------------------------------------------------ video lessons
function mVideoLocked(id) {
  const video = mVideos.videoById(id);
  return !!video && !video.free && mProGated();
}

function mVideoVisual(kind) {
  // Simple drawn scenes; motion comes from CSS classes on the stage.
  const art = {
    start:
      '<rect class="v-wall" x="120" y="30" width="22" height="120" rx="6"/><circle class="v-dot v-bob" cx="70" cy="120" r="16"/>',
    steps:
      '<rect class="v-step s1" x="40" y="120" width="50" height="22" rx="5"/><rect class="v-step s2" x="95" y="96" width="50" height="46" rx="5"/><rect class="v-step s3" x="150" y="72" width="50" height="70" rx="5"/><circle class="v-dot v-climb" cx="65" cy="104" r="11"/>',
    clock:
      '<circle class="v-ring" cx="120" cy="90" r="58"/><line class="v-hand v-spin" x1="120" y1="90" x2="120" y2="48"/><line class="v-hand short" x1="120" y1="90" x2="150" y2="90"/>',
    timer:
      '<circle class="v-ring dim" cx="120" cy="90" r="56"/><circle class="v-ring v-drain" cx="120" cy="90" r="56"/><text class="v-label" x="120" y="98">2:00</text>',
    cue: '<rect class="v-card" x="50" y="50" width="62" height="80" rx="10"/><path class="v-arrow v-pulse" d="M122 90 h40 m-12 -12 l12 12 l-12 12"/><circle class="v-dot" cx="185" cy="90" r="16"/>',
    box: '<rect class="v-card" x="60" y="70" width="120" height="70" rx="10"/><circle class="v-dot v-drop d1" cx="95" cy="40" r="9"/><circle class="v-dot v-drop d2" cx="120" cy="30" r="9"/><circle class="v-dot v-drop d3" cx="145" cy="40" r="9"/>',
    people:
      '<circle class="v-dot" cx="85" cy="70" r="18"/><rect class="v-card" x="62" y="94" width="46" height="50" rx="14"/><circle class="v-dot v-bob" cx="155" cy="70" r="18"/><rect class="v-card" x="132" y="94" width="46" height="50" rx="14"/>',
    move: '<circle class="v-dot v-jump" cx="120" cy="60" r="16"/><path class="v-limb v-jump" d="M120 78 v34 m0 -24 l-22 14 m22 -14 l22 14 m-22 10 l-16 26 m16 -26 l16 26"/>',
    calendar:
      '<rect class="v-card" x="55" y="40" width="130" height="105" rx="10"/><line class="v-hand short" x1="55" y1="66" x2="185" y2="66"/><circle class="v-dot v-pulse" cx="150" cy="105" r="12"/>',
    spark:
      '<path class="v-star v-spin-slow" d="M120 40 l12 34 l36 2 l-28 22 l10 34 l-30 -20 l-30 20 l10 -34 l-28 -22 l36 -2z"/>',
    check: '<circle class="v-ring" cx="120" cy="90" r="56"/><path class="v-tick" d="M92 92 l20 20 l38 -42"/>',
  };
  return `<svg class="m-video-art" viewBox="0 0 240 180" role="img" aria-hidden="true">${art[kind] || art.spark}</svg>`;
}

function mVideosListHTML() {
  const watched = new Set(mPlayData.watched || []);
  const cards = mVideos.VIDEOS.map((video, index) => {
    const locked = mVideoLocked(video.id);
    return `<button class="m-video-card${locked ? ' is-locked' : ''}" onclick="mVideoOpen('${video.id}')">
      <span class="m-video-thumb">${mVideoVisual(video.scenes[0].visual)}<span class="m-video-play" aria-hidden="true">▶</span></span>
      <span class="m-video-meta"><b>${index + 1}. ${video.title}</b><span>${video.minutes} min · ${video.scenes.length} scenes${watched.has(video.id) ? ' · watched' : ''}</span>${locked ? '<span class="m-video-pro">Pro</span>' : video.free ? '<span class="m-video-free">Free</span>' : ''}</span>
    </button>`;
  }).join('');
  return mPage(
    'Video lessons',
    'Short animated lessons with a voice and captions. New ones arrive over time.',
    `<div class="m-video-list">${cards}</div><p class="morrow-footnote">Lessons share practical strategies, not medical advice. Speak with your clinician about diagnosis and treatment.</p>`,
  );
}

function mVideoOpen(id) {
  if (!mVideos.videoById(id)) return;
  if (mVideoLocked(id)) {
    mProOpen('videoLessons');
    return;
  }
  mVideoStop();
  mVideoView = id;
  mVideoState = { scene: 0, line: 0, playing: false };
  render();
}
function mVideoBack() {
  mVideoStop();
  mVideoView = '';
  render();
}

function mVideoHTML() {
  const video = mVideos.videoById(mVideoView);
  const scene = video.scenes[mVideoState.scene];
  const dots = video.scenes
    .map(
      (_, i) =>
        `<span class="m-video-dot${i === mVideoState.scene ? ' is-on' : i < mVideoState.scene ? ' is-done' : ''}"></span>`,
    )
    .join('');
  return `<div class="morrow-page morrow-animated m-video">${header(video.title, `${video.minutes} min lesson`)}
    <div class="m-game-top"><button class="toggle" onclick="mVideoBack()">‹ All lessons</button></div>
    <div class="m-video-stage scene-${scene.visual}" id="mVideoStage">
      ${mVideoVisual(scene.visual)}
      <h3 class="m-video-heading" id="mVideoHeading">${scene.heading}</h3>
      <p class="m-video-caption" id="mVideoCaption" aria-live="polite">${scene.lines[0]}</p>
    </div>
    <div class="m-video-dots" aria-hidden="true">${dots}</div>
    <div class="m-video-controls"><button class="primary-wide" id="mVideoButton" onclick="mVideoToggle()">${mVideoState.playing ? '❚❚ Pause' : '▶ Play lesson'}</button><button class="toggle" onclick="mVideoRestart()">↺ Start over</button></div>
    <details class="card m-video-transcript"><summary>Read the full lesson</summary>${video.scenes.map((s) => `<h4>${s.heading}</h4><p>${s.lines.join(' ')}</p>`).join('')}</details>
  </div>`;
}

function mVideoShowLine(globalIndex) {
  const video = mVideos.videoById(mVideoView);
  if (!video || !mVideoState) return;
  const script = mVideos.videoScript(video);
  const sceneIndex = script.sceneOf[globalIndex] ?? 0;
  const sceneChanged = sceneIndex !== mVideoState.scene;
  mVideoState.scene = sceneIndex;
  mVideoState.line = globalIndex;
  if (sceneChanged) {
    const content = document.getElementById('content');
    if (content) content.innerHTML = mVideoHTML();
  }
  const caption = document.getElementById('mVideoCaption');
  if (caption) caption.textContent = script.lines[globalIndex] || '';
}

function mVideoFinished() {
  const id = mVideoView;
  mVideoState.playing = false;
  const watched = new Set(mPlayData.watched || []);
  watched.add(id);
  mPlayData = { ...mPlayData, watched: [...watched] };
  mPlaySave(mPlayData);
  const btn = document.getElementById('mVideoButton');
  if (btn) btn.textContent = '↻ Watch again';
  toast('Lesson finished. Try the small experiment when it suits you.');
}

function mVideoPlayFrom(index) {
  const video = mVideos.videoById(mVideoView);
  const script = mVideos.videoScript(video);
  mVideoState.playing = true;
  const btn = document.getElementById('mVideoButton');
  if (btn) btn.textContent = '❚❚ Pause';
  if (mNarrator.available()) {
    mVoiceOwner = 'video';
    mNarrator.play(
      script.lines,
      {
        onLine: (i) => mVideoShowLine(i),
        onEnd: () => {
          mVoiceOwner = '';
          mVideoFinished();
        },
        onError: () => {
          mVoiceOwner = '';
          mVideoTimed(mVideoState.line);
        },
      },
      index,
    );
  } else mVideoTimed(index);
}

// No voice on this device: captions advance on their own.
function mVideoTimed(index) {
  const video = mVideos.videoById(mVideoView);
  const script = mVideos.videoScript(video);
  if (index >= script.lines.length) {
    mVideoFinished();
    return;
  }
  mVideoShowLine(index);
  mVideoState.timer = setTimeout(
    () => {
      if (mVideoState?.playing) mVideoTimed(index + 1);
    },
    mVideos.lineSeconds(script.lines[index]) * 1000,
  );
}

function mVideoToggle() {
  if (!mVideoState) return;
  const video = mVideos.videoById(mVideoView);
  const total = mVideos.videoScript(video).lines.length;
  if (mVideoState.playing) {
    mVideoState.playing = false;
    clearTimeout(mVideoState.timer);
    if (mVoiceOwner === 'video') mNarrator.pause();
    const btn = document.getElementById('mVideoButton');
    if (btn) btn.textContent = '▶ Resume';
    return;
  }
  const from =
    mVideoState.line >= total - 1 && document.getElementById('mVideoButton')?.textContent.includes('again')
      ? 0
      : mVideoState.line;
  if (from === 0) mVideoShowLine(0);
  mVideoPlayFrom(from);
}
function mVideoRestart() {
  if (!mVideoState) return;
  mVideoStop();
  mVideoState = { scene: 0, line: 0, playing: false };
  const content = document.getElementById('content');
  if (content) content.innerHTML = mVideoHTML();
  mVideoPlayFrom(0);
}
function mVideoStop() {
  if (mVideoState) {
    clearTimeout(mVideoState.timer);
    mVideoState.playing = false;
  }
  if (mVoiceOwner === 'video') {
    mNarrator.stop();
    mVoiceOwner = '';
  }
}

// ------------------------------------------------------------------------------------ routing
const mPlayBaseRender = render;
render = function () {
  if (page !== 'Games' && page !== 'Lessons') {
    mPlayBaseRender();
    return;
  }
  if (!mProfile.setup) {
    page = 'Setup';
    mPlayBaseRender();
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
  if (page === 'Games') c.innerHTML = mGameView ? mGameHTML() : mGamesListHTML();
  else c.innerHTML = mVideoView ? mVideoHTML() : mVideosListHTML();
};

const mPlayBaseGo = go;
go = function (next) {
  if (page === 'Games' && next !== 'Games') {
    mGameStop();
    mGameView = '';
  }
  if (page === 'Lessons' && next !== 'Lessons') {
    mVideoStop();
    mVideoView = '';
  }
  if (next === 'Games' && page === 'Games') (mGameStop(), (mGameView = ''));
  if (next === 'Lessons' && page === 'Lessons') (mVideoStop(), (mVideoView = ''));
  mPlayBaseGo(next);
};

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

// ---- AI helper: six planning tools (screen 'Helper') -----------------------------------------
// Calls the server (/api/ai/<task>), which uses Claude Haiku 5.5. Only the typed text is sent. When
// the helper isn't available (no key yet, signed out, free plan, offline), "Break it down" still works
// with the on-device planner, and the other tools say clearly what is needed.

var mHelperTools = [
  [
    'breakdown',
    'Break it down',
    'A big task becomes tiny steps with times.',
    'e.g. Write the methods section of my thesis',
  ],
  [
    'sort',
    'Sort my brain dump',
    'A messy list becomes today, later and drop.',
    'Paste everything on your mind, one per line',
  ],
  [
    'next',
    'What should I do now?',
    'One task picked for your energy and time.',
    'My list… I have 30 minutes and low energy',
  ],
  [
    'plan',
    'Plan my day',
    'A realistic day with breaks and buffer.',
    'It’s 2pm. I need to study, buy groceries, call mum',
  ],
  [
    'message',
    'Help me write it',
    'A draft of the message you keep avoiding.',
    'Tell my professor I need an extension, kindly',
  ],
  ['study', 'Make flashcards', 'Notes become quick quiz cards.', 'Paste your study notes'],
];
var mHelperTool = 'breakdown';
var mHelperState = { busy: false, result: null, error: '', local: false };

function mHelperHTML() {
  const [id, title, desc, hint] = mHelperTools.find((t) => t[0] === mHelperTool);
  const tabs = mHelperTools
    .map(
      ([key, label]) =>
        `<button type="button" class="m-chip ${key === mHelperTool ? 'active' : ''}" aria-pressed="${key === mHelperTool}" onclick="mHelperPick('${key}')">${label}</button>`,
    )
    .join('');
  const account = window.MorrowAccount?.state() || {};
  const note = !account.ai
    ? 'The AI helper is being switched on. “Break it down” works now on your device.'
    : account.status !== 'signed-in'
      ? 'Sign in to use the AI helper.'
      : mProGated()
        ? 'The AI helper is part of Lockin Pro. “Break it down” still works on your device.'
        : 'Only what you type here is sent to the AI. Never your health, medication or care notes.';
  return mPage(
    'AI helper',
    'Stuck? Let the helper do the thinking-about-it part.',
    `<div class="m-chip-row m-helper-tabs" role="group" aria-label="Choose a helper">${tabs}</div>
    <div class="card morrow-plan morrow-fields m-helper-card"><div class="eyetag">${mEsc(title.toUpperCase())}</div><p>${mEsc(desc)}</p>
      <label for="mHelperText" class="visually-hidden">${mEsc(title)}</label>
      <textarea id="mHelperText" class="morrow-field m-prep-field" maxlength="2000" placeholder="${mEsc(hint)}"></textarea>
      <button class="primary-wide" onclick="mHelperRun()" ${mHelperState.busy ? 'disabled' : ''}>${mHelperState.busy ? 'Thinking…' : `${mIcon('sparkle')} ${mEsc(title)}`}</button>
      <p class="morrow-footnote">${mEsc(note)}</p></div>
    <div id="mHelperOut" aria-live="polite">${mHelperResultHTML(id)}</div>`,
  );
}

function mHelperResultHTML(id) {
  const s = mHelperState;
  if (s.error) return `<div class="card m-helper-error" role="alert">${mEsc(s.error)}</div>`;
  const r = s.result;
  if (!r || r.task !== id) return '';
  const care = r.care
    ? `<div class="morrow-banner m-urgent"><strong>You don’t have to carry this alone</strong><p>If you might be in danger, contact local emergency services or a crisis line now.</p><button class="toggle" onclick="go('Care')">Get support now</button></div>`
    : '';
  const items = (arr) => arr.map((x) => `<li>${mEsc(x)}</li>`).join('');
  let body = '';
  if (id === 'breakdown')
    body = `<ol class="m-helper-steps">${r.steps.map((s) => `<li><span>${mEsc(s.step)}</span>${s.minutes ? `<b>${Number(s.minutes)} min</b>` : ''}</li>`).join('')}</ol>${r.firstNudge ? `<p class="m-helper-nudge">${mEsc(r.firstNudge)}</p>` : ''}<button class="primary-wide" onclick="mHelperSave('steps')">Add these steps to my tasks</button>`;
  if (id === 'sort')
    body = `<b>Today</b><ul>${items(r.today)}</ul><b>Later</b><ul>${items(r.later)}</ul>${r.drop.length ? `<b>You can drop</b><ul class="m-helper-drop">${items(r.drop)}</ul>` : ''}<button class="primary-wide" onclick="mHelperSave('today')">Add today’s ${r.today.length} to my tasks</button>`;
  if (id === 'next')
    body = `<h3>${mEsc(r.task)}</h3><p>${mEsc(r.why)}</p><p class="m-helper-nudge">First: ${mEsc(r.firstAction)}</p><button class="primary-wide" onclick="mHelperSave('next')">Make it my next step</button>`;
  if (id === 'plan')
    body = `<ul class="m-helper-plan">${r.blocks.map((b) => `<li><b>${mEsc(b.when)}</b><span>${mEsc(b.what)}</span></li>`).join('')}</ul>${r.tip ? `<p class="m-helper-nudge">${mEsc(r.tip)}</p>` : ''}`;
  if (id === 'message')
    body = `${r.subject ? `<b>Subject: ${mEsc(r.subject)}</b>` : ''}<pre id="mHelperDraft">${mEsc(r.draft)}</pre><button class="primary-wide" onclick="mHelperCopy()">Copy draft</button>`;
  if (id === 'study')
    body = `<div class="m-flash-list">${r.cards.map((c, i) => `<details class="m-flash"><summary>${i + 1}. ${mEsc(c.q)}</summary><p>${mEsc(c.a)}</p></details>`).join('')}</div>`;
  return `${care}<div class="card m-helper-result">${s.local ? '<span class="eyetag">MADE ON YOUR DEVICE</span>' : ''}${body}</div>`;
}

function mHelperPick(key) {
  mHelperTool = key;
  mHelperState = { busy: false, result: null, error: '', local: false };
  render();
}

async function mHelperRun() {
  const text = (document.getElementById('mHelperText')?.value || '').trim();
  if (text.length < 2) return toast('Write a few words first');
  const account = window.MorrowAccount;
  const st = account?.state() || {};
  const canAi = st.ai && st.status === 'signed-in' && !mProGated();
  if (!canAi) {
    if (mHelperTool === 'breakdown') {
      const steps = (window.MorrowPlanner?.planSteps(text) || []).map((step) => ({ step, minutes: 0 }));
      mHelperState = {
        busy: false,
        error: '',
        local: true,
        result: { task: 'breakdown', steps, firstNudge: '', care: false },
      };
      return mHelperShow(text);
    }
    if (st.ai && st.status === 'signed-in') return mProOpen('aiHelper', 'helper');
    mHelperState = {
      busy: false,
      result: null,
      local: false,
      error: !st.ai ? 'This helper is coming very soon. “Break it down” works now.' : 'Sign in first, then try again.',
    };
    return mHelperShow(text);
  }
  mHelperState = { busy: true, result: null, error: '', local: false };
  mHelperShow(text);
  const res = await account.ai(mHelperTool, text);
  mHelperState = res.ok
    ? { busy: false, result: res.data, error: '', local: false }
    : { busy: false, result: null, error: res.error, local: false };
  if (res.ok && typeof res.data.remaining === 'number' && res.data.remaining <= 3)
    toast(`${res.data.remaining} AI requests left today`);
  mHelperShow(text);
}

// Re-render but keep what the person typed.
function mHelperShow(text) {
  render();
  const box = document.getElementById('mHelperText');
  if (box) box.value = text;
}

function mHelperAddTasks(names, tag = 'Helper') {
  names
    .slice()
    .reverse()
    .forEach((name) =>
      tasks.unshift({ id: rid(), name: String(name).slice(0, 180), meta: 'From the helper · Today', tag }),
    );
  persist();
}
function mHelperSave(kind) {
  const r = mHelperState.result;
  if (!r) return;
  if (kind === 'steps') mHelperAddTasks(r.steps.map((s) => s.step));
  if (kind === 'today') mHelperAddTasks(r.today);
  if (kind === 'next') mHelperAddTasks([r.task]);
  toast('Added to the top of your tasks');
  go('Home');
}
function mHelperCopy() {
  const draft = mHelperState.result?.draft || '';
  if (navigator.clipboard?.writeText)
    navigator.clipboard.writeText(draft).then(
      () => toast('Draft copied'),
      () => toast('Select the text to copy it'),
    );
}

const mHelperBaseRender = render;
render = function () {
  if (page !== 'Helper') return mHelperBaseRender();
  if (!mProfile.setup) {
    page = 'Setup';
    return mHelperBaseRender();
  }
  document.body.classList.toggle('m-free', mProGated());
  document.body.classList.toggle('morrow-setup', false);
  document.body.dataset.weather = mWeather;
  renderNav();
  document.getElementById('content').innerHTML = mHelperHTML();
};

// ---- Work together (body doubling) — screen 'Together' ---------------------------------------
// People who are working at the same time see each other: a first name, what they're doing, and
// whether they're focusing or on a break. Nobody talks; being seen is the point. The open focus hall
// uses preset activities only; private rooms (made by Pro members, joined by code) allow a short task.

var mTogether = {
  code: '', // the room you're in, '' = lobby
  room: null,
  members: [],
  status: 'focus',
  activity: 'Studying',
  name: '',
  timer: 0,
  hallCount: null,
  error: '',
};
var mTogetherActivities = [
  'Studying',
  'Working',
  'Writing',
  'Reading',
  'Admin and email',
  'Cleaning up',
  'Creating',
  'Coding',
];

function mTogetherApi() {
  return window.MorrowAccount?.rooms;
}
function mTogetherSignedIn() {
  return window.MorrowAccount?.state().status === 'signed-in';
}

function mTogetherHTML() {
  const intro = `<div class="m-together-intro"><div class="m-together-art" aria-hidden="true"><i></i><i></i><i></i></div><p>Body doubling: working next to someone makes starting and staying on task easier for many people with ADHD. Join a room, say what you're working on, and get going together. No camera, no chat, no pressure.</p></div>`;
  if (!mTogetherSignedIn())
    return mPage(
      'Work together',
      'Focus alongside other people, right now.',
      `${intro}<div class="card m-together-card"><b>Sign in to join a room</b><p class="small">So others see a friendly name, and nobody can pretend to be you.</p><button class="primary-wide" onclick="go('Account')">Sign in with Google</button></div>`,
    );
  if (!mTogether.code)
    return mPage('Work together', 'Focus alongside other people, right now.', intro + mTogetherLobbyHTML());
  return mTogetherRoomHTML();
}

function mTogetherLobbyHTML() {
  const count =
    mTogether.hallCount === null
      ? ''
      : `<span class="m-live"><i></i>${mTogether.hallCount} ${mTogether.hallCount === 1 ? 'person' : 'people'} focusing now</span>`;
  const err = mTogether.error ? `<p class="m-form-errors" role="alert">${mEsc(mTogether.error)}</p>` : '';
  return `<div class="card m-together-card m-together-hall"><div class="row"><b>Lockin focus hall</b>${count}</div><p class="small">Open to everyone. Others see your first name and what kind of work you're doing.</p><button class="primary-wide" onclick="mTogetherJoin('HALL')">Join the focus hall</button></div>
    <div class="card m-together-card morrow-fields"><b>Private room</b><p class="small">Work with friends or classmates. Share the code; only people with it can join.</p>
      <label for="mRoomCode">Room code</label><div class="m-energy-add"><input id="mRoomCode" class="morrow-field" maxlength="8" autocapitalize="characters" placeholder="e.g. K7P2QX"><button class="toggle" onclick="mTogetherJoinCode()">Join</button></div>
      <button class="toggle m-together-make" onclick="mTogetherCreate()">Make a private room</button>${err}</div>`;
}

function mTogetherRoomHTML() {
  const room = mTogether.room || { name: 'Room', kind: 'public', code: mTogether.code };
  const others = mTogether.members.filter((m) => !m.me);
  const focusing = mTogether.members.filter((m) => m.status === 'focus').length;
  const activity =
    room.kind === 'public'
      ? `<select id="mTogetherActivity" class="morrow-field" onchange="mTogetherSet()" aria-label="What are you working on?">${mTogetherActivities.map((a) => `<option ${a === mTogether.activity ? 'selected' : ''}>${a}</option>`).join('')}</select>`
      : `<input id="mTogetherActivity" class="morrow-field" maxlength="60" value="${mEsc(mTogether.activity)}" onchange="mTogetherSet()" aria-label="What are you working on?">`;
  const people = others.length
    ? others
        .map(
          (m) =>
            `<li class="m-person ${m.status}"><span class="m-person-avatar" aria-hidden="true">${mEsc(m.name.charAt(0).toUpperCase())}</span><div><b>${mEsc(m.name)}</b><span>${mEsc(m.activity)}</span></div><em>${m.status === 'focus' ? `Focusing · ${m.minutes} min` : 'On a break'}</em></li>`,
        )
        .join('')
    : `<li class="m-person-empty">You're the first one here. Start anyway: others often join within minutes, and you're keeping the room warm for them.</li>`;
  const invite =
    room.kind === 'private'
      ? `<div class="m-together-invite"><span>Invite code</span><b>${mEsc(room.code)}</b><button class="toggle" onclick="mTogetherCopy()">Copy</button></div>`
      : '';
  return mPage(
    room.name,
    `${focusing} focusing now · updates every 20 seconds`,
    `${invite}<div class="card m-together-card morrow-fields m-together-me"><div class="eyetag">YOU</div>
      <label for="mTogetherName">Name others see</label><input id="mTogetherName" class="morrow-field" maxlength="20" value="${mEsc(mTogether.name)}" onchange="mTogetherSet()">
      <label for="mTogetherActivity">What you're working on</label>${activity}
      <div class="m-together-status" role="group" aria-label="Your status"><button class="toggle ${mTogether.status === 'focus' ? 'active' : ''}" aria-pressed="${mTogether.status === 'focus'}" onclick="mTogetherStatus('focus')">Focusing</button><button class="toggle ${mTogether.status === 'break' ? 'active' : ''}" aria-pressed="${mTogether.status === 'break'}" onclick="mTogetherStatus('break')">On a break</button></div>
      <div class="m-together-actions"><button class="primary-wide" onclick="go('Focus')">Open my focus timer</button><button class="toggle" onclick="mTogetherLeave()">Leave room</button></div>
      <p class="morrow-footnote">You stay in the room while you use other screens, until you leave.</p></div>
    <div class="card m-together-card"><b>Working with you</b><ul class="m-people" aria-live="polite">${people}</ul></div>`,
  );
}

async function mTogetherBeat() {
  const api = mTogetherApi();
  if (!api || !mTogether.code) return;
  const res = await api.beat(mTogether.code, {
    name: mTogether.name,
    activity: mTogether.activity,
    status: mTogether.status,
  });
  if (!mTogether.code) return; // left while waiting
  if (res.ok) {
    mTogether.room = res.data.room;
    mTogether.members = res.data.members;
    mTogether.error = '';
  } else if (res.status === 404 || res.status === 401) {
    mTogetherStop();
    mTogether.error = res.error;
  }
  if (page === 'Together') mTogetherRender();
}

// Re-render without losing a half-typed name: while typing, only the list and heading update.
function mTogetherRender() {
  const active = document.activeElement?.id;
  if (active !== 'mTogetherName' && active !== 'mTogetherActivity') return render();
  const fresh = document.createElement('div');
  fresh.innerHTML = mTogetherRoomHTML();
  for (const sel of ['.m-people', '.pagehead']) {
    const now = document.querySelector(`#content ${sel}`);
    const next = fresh.querySelector(sel);
    if (now && next) now.innerHTML = next.innerHTML;
  }
}

function mTogetherStop() {
  clearInterval(mTogether.timer);
  mTogether.timer = 0;
  mTogether.code = '';
  mTogether.room = null;
  mTogether.members = [];
  document.body.classList.remove('m-in-room');
}

async function mTogetherJoin(code) {
  mTogether.code = code;
  mTogether.error = '';
  mTogether.name = mTogether.name || mProfile.name || 'Friend';
  if (code === 'HALL' && !mTogetherActivities.includes(mTogether.activity)) mTogether.activity = 'Studying';
  clearInterval(mTogether.timer);
  mTogether.timer = setInterval(mTogetherBeat, 20_000);
  document.body.classList.add('m-in-room');
  render();
  await mTogetherBeat();
}
function mTogetherJoinCode() {
  const code = (document.getElementById('mRoomCode')?.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 6) {
    mTogether.error = 'Room codes have 6 letters and numbers.';
    return render();
  }
  mTogetherJoin(code);
}
async function mTogetherCreate() {
  if (mProGated()) return mProOpen('rooms', 'together');
  const res = await mTogetherApi().create(`${mTogether.name || mProfile.name || 'Our'} focus room`);
  if (!res.ok) {
    mTogether.error = res.error;
    return render();
  }
  mTogetherJoin(res.data.room.code);
}
function mTogetherSet() {
  mTogether.name = document.getElementById('mTogetherName')?.value || mTogether.name;
  mTogether.activity = document.getElementById('mTogetherActivity')?.value || mTogether.activity;
  mTogetherBeat();
}
function mTogetherStatus(status) {
  mTogether.status = status;
  render();
  mTogetherBeat();
}
async function mTogetherLeave() {
  const code = mTogether.code;
  mTogetherStop();
  render();
  if (code) await mTogetherApi()?.leave(code);
  toast('You left the room. Nice work.');
}
function mTogetherCopy() {
  const code = mTogether.room?.code || '';
  if (navigator.clipboard?.writeText)
    navigator.clipboard.writeText(code).then(
      () => toast('Code copied. Send it to a friend.'),
      () => toast(`The code is ${code}`),
    );
  else toast(`The code is ${code}`);
}
async function mTogetherPeek() {
  const res = await mTogetherApi()?.get('HALL');
  if (res?.ok && !mTogether.code) {
    mTogether.hallCount = res.data.members.filter((m) => m.status === 'focus').length;
    if (page === 'Together') render();
  }
}

const mTogetherBaseRender = render;
render = function () {
  if (page !== 'Together') return mTogetherBaseRender();
  if (!mProfile.setup) {
    page = 'Setup';
    return mTogetherBaseRender();
  }
  document.body.classList.toggle('m-free', mProGated());
  document.body.classList.toggle('morrow-setup', false);
  document.body.dataset.weather = mWeather;
  renderNav();
  document.getElementById('content').innerHTML = mTogetherHTML();
};
const mTogetherBaseGo = go;
go = function (next) {
  const entering = next === 'Together' && page !== 'Together';
  mTogetherBaseGo(next);
  if (entering && mTogetherSignedIn() && !mTogether.code) mTogetherPeek();
};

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
