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
