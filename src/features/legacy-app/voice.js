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
