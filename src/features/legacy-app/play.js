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
