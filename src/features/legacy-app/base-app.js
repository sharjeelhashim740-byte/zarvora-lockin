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
