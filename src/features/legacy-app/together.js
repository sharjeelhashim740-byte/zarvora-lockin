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
