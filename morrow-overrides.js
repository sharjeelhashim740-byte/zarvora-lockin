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
      voiceExperienceV2: true
    });
    localStorage.setItem('zarvora-v1', JSON.stringify(root));
  } catch (e) {}
};
if (!mSaved.voiceExperienceV2) {
  mVoiceURI = '';
  mVoicePrompts = false;
  mSaved.voiceExperienceV2 = true;
  mWrite();
}

function mMakeTaskSteps(title, barrier) {
  const words = title.trim().replace(/[.!?]+$/, '');
  const kind = /usmle|exam|study|review|revise|flash ?card|question bank|lecture|topic/i.test(words) ? 'study' :
    /write|essay|report|draft|email|presentation|slides|application/i.test(words) ? 'writing' :
    /clean|tidy|laundry|organize|organise|declutter/i.test(words) ? 'reset' :
    /meeting|appointment|call|interview|prepare|prep/i.test(words) ? 'prep' : 'general';
  let steps;
  if (kind === 'study') steps = [
    'Choose one small topic inside: ' + words,
    'Close your notes and write what you remember for 3 minutes',
    'Answer 3 practice questions, then review just one explanation'
  ];
  else if (kind === 'writing') steps = [
    'Open the draft or create a blank page for: ' + words,
    'Write three rough bullets; leave polishing for later',
    'Turn just one bullet into a first paragraph or message'
  ];
  else if (kind === 'reset') steps = [
    'Choose one small surface or one category for: ' + words,
    'Set a 5-minute timer and gather only the items for that spot',
    'Put away what is easy, then leave a note for the next area'
  ];
  else if (kind === 'prep') steps = [
    'Open the invite or details for: ' + words,
    'Write the one outcome you want and one question to ask',
    'Put the needed item or link where you can reach it'
  ];
  else steps = [
    'Open what you need for: ' + words,
    'Write what “done for now” would look like in one sentence',
    'Work on the smallest visible piece for 5 minutes, then leave a return note'
  ];
  if (barrier === 'Too big') steps[0] = 'Shrink “' + words + '” to one 5-minute piece you can finish';
  if (barrier === 'Not clear') steps[0] = 'Write one sentence describing the result you need from: ' + words;
  if (barrier === 'Low energy') steps[1] = 'Do the easiest two-minute version of the first action; stopping after that is okay';
  if (barrier === 'Easily distracted') steps[0] = 'Open only the one tab, tool, or item needed for: ' + words;
  if (barrier === 'Feels boring') steps[1] = 'Add a small novelty: a timer, a new location, or quiet company for the first 5 minutes';
  return steps;
}
function mPlanMarkup() {
  if (!mPlanDraft) return '';
  return '<div class="morrow-plan-result"><div class="eyetag">YOUR NEXT THREE MOVES · SAVED ON THIS DEVICE</div>' +
    '<h3>' + mEsc(mPlanDraft.title) + '</h3>' +
    '<div class="mPlanSteps">' + mPlanDraft.steps.map(function (step, i) {
      return '<div class="mPlanStep"><span class="mPlanNumber">' + (i + 1) + '</span><span>' + mEsc(step) + '</span><small>' + (i === 0 ? '5 min' : i === 1 ? '5–10 min' : '5 min') + '</small></div>';
    }).join('') + '</div>' +
    '<button class="primary-wide" onclick="mStartPlanFocus()">▶ Start the first step · 5 min</button>' +
    '<button class="toggle" style="width:100%;margin-top:8px" onclick="savePlan()">Save all 3 steps to Tasks</button>' +
    '<button class="mPlanClear" onclick="mClearPlanDraft()">Clear this plan</button>' +
    '<p class="morrow-footnote">A practical draft, not a perfect schedule. Adjust any step to fit your real day.</p></div>';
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
  if (!title) { toast('Write the task you want help starting'); if (input) input.focus(); return; }
  mPlanDraft = { title: title.slice(0, 180), barrier: barrierEl ? barrierEl.value : 'Too big', steps: mMakeTaskSteps(title, barrierEl ? barrierEl.value : 'Too big') };
  mWrite();
  if (output) output.innerHTML = mPlanMarkup();
};
function mStorePlan() {
  if (!mPlanDraft || !mPlanDraft.steps || !mPlanDraft.steps.length) { toast('Make a plan first'); return []; }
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
  return mPage('Make the task make sense', 'Turn a vague or heavy task into a first move, then build momentum from there.',
    '<div class="morrow-plan mPlanner">' +
      '<div class="eyetag">LOCAL TASK PLANNER</div><h3>What are you trying to get done?</h3>' +
      '<p>Describe one task. Morrow will shape the first three actions around the kind of work and what is making it hard to start.</p>' +
      '<input id="planInput" class="morrow-field" maxlength="180" placeholder="e.g. Review renal physiology for my exam" value="' + mEsc(mPlanDraft ? mPlanDraft.title : '') + '" onkeydown="if(event.key===\'Enter\')createPlan()">' +
      '<label class="mPlannerLabel" for="planBarrier">What is getting in the way?</label>' +
      '<select id="planBarrier" class="morrow-field">' +
        ['Too big', 'Not clear', 'Low energy', 'Easily distracted', 'Feels boring'].map(function (x) { return '<option' + (x === barrier ? ' selected' : '') + '>' + x + '</option>'; }).join('') +
      '</select><button class="primary-wide" onclick="createPlan()">Build my next steps ↗</button>' +
      '<div id="planOutput">' + mPlanMarkup() + '</div></div>' +
      '<div class="morrow-plan"><h3>Want more help shaping it?</h3><p>Choose the optional ChatGPT handoff to copy this task into a prompt you can review and send yourself.</p>' +
      '<button class="toggle" onclick="mOpenChatGPT()">Copy task prompt &amp; open ChatGPT ↗</button>' +
      '<textarea id="mChatPrompt" class="morrow-field" style="height:82px;margin-top:10px" readonly aria-label="Prompt to copy"></textarea>' +
      '<p class="morrow-footnote">This local planner works without an account or internet connection. The optional handoff opens ChatGPT separately.</p></div>' +
      '<div class="morrow-grid">' + mActionCard('◷', 'Choose a focus method', 'Pomodoro, short sprint, or deep work.', 'Focus') +
      mActionCard('▤', 'Plan tomorrow', 'Leave buffer for the unexpected.', 'Tomorrow') + '</div>');
};
mFocusHTML = function () {
  const method = mMethods[mFocusMethod] || mMethods['Gentle · 15 / 3'];
  const voices = mVoiceList();
  const options = voices.map(function (v) {
    return '<option value="' + mEsc(v.voiceURI) + '"' + (mVoiceURI === v.voiceURI ? ' selected' : '') + '>' + mEsc(v.name) + ' · ' + mEsc(v.lang) + '</option>';
  }).join('');
  const current = tasks.find(function (t) { return t.id === mCurrentFocusTaskId && !done.has(t.id); }) ||
    tasks.find(function (t) { return !done.has(t.id); });
  const themes = [['clear', 'Clear'], ['rain', 'Rain room'], ['dusk', 'Dusk'], ['night', 'Night']];
  return mPage('Focus, in your own rhythm', 'Your start button brings your chosen sound and visual atmosphere into the session.',
    '<div class="morrow-stage mFocusStage"><span class="eyetag">' + (mIsBreak ? 'A SMALL RESET' : 'ONE THING AT A TIME') + '</span>' +
      '<h2 id="timer">' + timeFmt() + '</h2><p>' + (current ? 'Your step: ' + mEsc(current.name) : 'Choose one task or enjoy an open focus block.') + '</p>' +
      '<div class="mFocusActions"><button class="control" onclick="resetTimer()">Reset</button><button class="control primary" onclick="toggleTimer()">' +
      (running ? 'Pause focus' : 'Start focus · sound + scene') + '</button></div>' +
      '<div class="mFocusNow">' + (running ? 'In session · ' + mEsc(soundLabels[soundKind]) + ' · ' + mEsc(themes.find(function (x) { return x[0] === mWeather; })[1]) : 'Ready · ' + mEsc(soundLabels[soundKind]) + ' + ' + mEsc(themes.find(function (x) { return x[0] === mWeather; })[1])) + '</div></div>' +
      '<div class="morrow-plan mFocusChoices"><div class="eyetag">SET THE FEEL OF THIS SESSION</div><h3>Your focus sound</h3>' +
      '<p>These are calm built-in soundscapes. Pick one before you start; it will begin with the timer.</p>' +
      '<div class="soundrow">' + Object.keys(soundLabels).map(function (key) {
        return '<button class="soundchip ' + (soundKind === key ? 'selected' : '') + '" onclick="chooseSound(\'' + key + '\')">' + mEsc(soundLabels[key]) + '</button>';
      }).join('') + '</div><div class="mThemeRow"><span>App atmosphere</span><div>' + themes.map(function (x) {
        return '<button class="toggle mThemeChip ' + (mWeather === x[0] ? 'active' : '') + '" onclick="mSetWeather(\'' + x[0] + '\')">' + x[1] + '</button>';
      }).join('') + '</div></div>' +
      '<div class="mFocusChoiceNote">Start focus plays ' + mEsc(soundLabels[soundKind]) + ' and switches to ' + mEsc(themes.find(function (x) { return x[0] === mWeather; })[1]) + '.</div>' +
      '<div class="mFocusVolume"><label for="mFocusVolume">Sound level</label><span>' + Math.round(soundVolume * 100) + '%</span></div>' +
      '<input id="mFocusVolume" class="volume" aria-label="Soundscape volume" type="range" min="0" max="0.55" step="0.01" value="' + soundVolume + '" oninput="setSoundVolume(this.value)">' +
      '<button class="toggle" style="margin-top:10px" onclick="go(\'Music\')">Connect to a music app ↗</button>' +
      '</div>' +
      '<div class="morrow-plan"><div class="eyetag">CHOOSE YOUR RHYTHM</div><div class="meta">Current: ' + mEsc(mFocusMethod) + ' · break ' + method.rest + ' min</div>' +
      '<p class="small">' + mEsc(mRecommend()) + '</p><select class="morrow-field" id="mTechnique" onchange="mSetFocusMethod(this.value)">' +
      Object.keys(mMethods).map(function (x) { return '<option' + (x === mFocusMethod ? ' selected' : '') + '>' + mEsc(x) + '</option>'; }).join('') +
      '</select><button class="toggle" onclick="mStartBreak()">Start a ' + method.rest + '-minute reset</button>' +
      '<button class="toggle" style="margin-left:6px" onclick="mToggleFocusLock()">' + (mFocusLocked ? 'Unlock Morrow' : 'Enter app focus lock') + '</button></div>' +
      '<div class="morrow-voice"><div class="row"><div><div class="eyetag">VOICE CUES · OFF BY DEFAULT</div>' +
      '<div class="meta">No spoken prompt will interrupt your session unless you choose a voice and turn cues on.</div></div><span class="lime">◌</span></div>' +
      '<select class="morrow-field" id="mVoiceSelect" onchange="mChooseVoice(this.value)"><option value="">Choose an installed voice</option>' + options + '</select>' +
      '<label class="small mVoiceToggle"><input type="checkbox" ' + (mVoicePrompts ? 'checked' : '') + ' onchange="mToggleVoicePrompts(this.checked)"> Enable brief start and finish cues</label>' +
      '<button class="toggle" style="margin-top:8px" onclick="mPreviewVoice()">Preview selected voice</button>' +
      '<p class="morrow-footnote">Voice quality depends on the voices installed on this device. If none sound good, leave cues off.</p></div>' +
      '<div class="morrow-banner"><strong>Focus stays in your control</strong><p>Pausing stops the local focus sound. A browser cannot start Spotify or Apple Music inside your account; use the music app connection to choose a track.</p></div>');
};
chooseSound = function (kind) {
  if (!Object.prototype.hasOwnProperty.call(soundLabels, kind)) return;
  soundKind = kind;
  persist();
  if (soundPlaying) startSound(); else render();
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
  if (!('speechSynthesis' in window) || !text) { toast('Speech is not available in this browser'); return; }
  const voice = mVoiceList().find(function (v) { return v.voiceURI === mVoiceURI; });
  if (!voice) { toast('Choose an installed voice before previewing'); return; }
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.rate = 0.96;
  utterance.pitch = 1;
  speechSynthesis.speak(utterance);
};
mPreviewVoice = function () { mSpeak('One small step. Take it at your own pace.'); };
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
  if (soundPlaying) { soundPlaying = false; teardownAudio(); }
  mTimerResetBeforeScene();
  persist();
};
const mBreakBeforeScene = mStartBreak;
mStartBreak = function () {
  if (soundPlaying) { soundPlaying = false; teardownAudio(); }
  mBreakBeforeScene();
};
const mTickBeforeScene = tick;
tick = function () {
  const wasRunning = running;
  mTickBeforeScene();
  if (wasRunning && !running && !mIsBreak && soundPlaying) {
    soundPlaying = false;
    teardownAudio();
    persist();
  }
};
