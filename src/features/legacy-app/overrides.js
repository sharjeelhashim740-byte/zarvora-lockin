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
      '<p>Describe one task. Morrow will shape the first three actions around the kind of work and what is making it hard to start.</p>' +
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
mFocusHTML = function () {
  const method = mMethods[mFocusMethod] || mMethods['Gentle · 15 / 3'];
  const voices = mVoiceList();
  const options = voices
    .map(function (v) {
      return (
        '<option value="' +
        mEsc(v.voiceURI) +
        '"' +
        (mVoiceURI === v.voiceURI ? ' selected' : '') +
        '>' +
        mEsc(v.name) +
        ' · ' +
        mEsc(v.lang) +
        '</option>'
      );
    })
    .join('');
  const current =
    tasks.find(function (t) {
      return t.id === mCurrentFocusTaskId && !done.has(t.id);
    }) ||
    tasks.find(function (t) {
      return !done.has(t.id);
    });
  const themes = [
    ['clear', 'Sunlit'],
    ['rain', 'Rain room'],
    ['dusk', 'Golden hour'],
    ['night', 'Night sky'],
  ];
  return mPage(
    'Focus, in your own rhythm',
    'Your start button brings your chosen sound and visual atmosphere into the session.',
    '<div class="morrow-stage mFocusStage"><span class="eyetag">' +
      (mIsBreak ? 'A SMALL RESET' : 'ONE THING AT A TIME') +
      '</span>' +
      '<h2 id="timer">' +
      timeFmt() +
      '</h2><p>' +
      (current ? 'Your step: ' + mEsc(current.name) : 'Choose one task or enjoy an open focus block.') +
      '</p>' +
      '<div class="mFocusActions"><button class="control" onclick="resetTimer()">Reset</button><button class="control primary" onclick="toggleTimer()">' +
      (running ? 'Pause focus' : 'Start focus · sound + scene') +
      '</button></div>' +
      '<div class="mFocusNow">' +
      (running
        ? 'In session · ' +
          mEsc(soundLabels[soundKind]) +
          ' · ' +
          mEsc(
            themes.find(function (x) {
              return x[0] === mWeather;
            })[1],
          )
        : 'Ready · ' +
          mEsc(soundLabels[soundKind]) +
          ' + ' +
          mEsc(
            themes.find(function (x) {
              return x[0] === mWeather;
            })[1],
          )) +
      '</div></div>' +
      '<div class="morrow-plan mFocusChoices"><div class="eyetag">SET THE FEEL OF THIS SESSION</div><h3>Your focus sound</h3>' +
      '<p>These are calm built-in soundscapes. Pick one before you start; it will begin with the timer.</p>' +
      '<div class="soundrow">' +
      Object.keys(soundLabels)
        .map(function (key) {
          return (
            '<button class="soundchip ' +
            (soundKind === key ? 'selected' : '') +
            '" onclick="chooseSound(\'' +
            key +
            '\')">' +
            mEsc(soundLabels[key]) +
            '</button>'
          );
        })
        .join('') +
      '</div><div class="mThemeRow"><span>App atmosphere</span><div>' +
      themes
        .map(function (x) {
          return (
            '<button class="toggle mThemeChip ' +
            (mWeather === x[0] ? 'active' : '') +
            '" aria-pressed="' +
            (mWeather === x[0] ? 'true' : 'false') +
            '" onclick="mSetWeather(\'' +
            x[0] +
            '\')">' +
            x[1] +
            '</button>'
          );
        })
        .join('') +
      '</div></div>' +
      '<div class="mFocusChoiceNote">Start focus plays ' +
      mEsc(soundLabels[soundKind]) +
      ' and switches to ' +
      mEsc(
        themes.find(function (x) {
          return x[0] === mWeather;
        })[1],
      ) +
      '.</div>' +
      '<div class="mFocusVolume"><label for="mFocusVolume">Sound level</label><span>' +
      Math.round(soundVolume * 100) +
      '%</span></div>' +
      '<input id="mFocusVolume" class="volume" aria-label="Soundscape volume" type="range" min="0" max="0.55" step="0.01" value="' +
      soundVolume +
      '" oninput="setSoundVolume(this.value)">' +
      '<button class="toggle" style="margin-top:10px" onclick="go(\'Music\')">Connect to a music app ↗</button>' +
      '</div>' +
      '<div class="morrow-plan"><div class="eyetag">CHOOSE YOUR RHYTHM</div><div class="meta">Current: ' +
      mEsc(mFocusMethod) +
      ' · break ' +
      method.rest +
      ' min</div>' +
      '<p class="small">' +
      mEsc(mRecommend()) +
      '</p><label class="small" for="mTechnique">Focus rhythm</label><select class="morrow-field" id="mTechnique" onchange="mSetFocusMethod(this.value)">' +
      Object.keys(mMethods)
        .map(function (x) {
          return '<option' + (x === mFocusMethod ? ' selected' : '') + '>' + mEsc(x) + '</option>';
        })
        .join('') +
      '</select><button class="toggle" onclick="mStartBreak()">Start a ' +
      method.rest +
      '-minute reset</button>' +
      '<button class="toggle" style="margin-left:6px" onclick="mToggleFocusLock()">' +
      (mFocusLocked ? 'Unlock Morrow' : 'Enter app focus lock') +
      '</button></div>' +
      '<div class="morrow-voice"><div class="row"><div><div class="eyetag">VOICE CUES · OFF BY DEFAULT</div>' +
      '<div class="meta">No spoken prompt will interrupt your session unless you choose a voice and turn cues on.</div></div><span class="lime">◌</span></div>' +
      '<label class="small" for="mVoiceSelect">Installed focus voice</label><select class="morrow-field" id="mVoiceSelect" onchange="mChooseVoice(this.value)"><option value="">Choose an installed voice</option>' +
      options +
      '</select>' +
      '<label class="small mVoiceToggle"><input type="checkbox" ' +
      (mVoicePrompts ? 'checked' : '') +
      ' onchange="mToggleVoicePrompts(this.checked)"> Enable brief start and finish cues</label>' +
      '<button class="toggle" style="margin-top:8px" onclick="mPreviewVoice()">Preview selected voice</button>' +
      '<p class="morrow-footnote">Voice quality depends on the voices installed on this device. If none sound good, leave cues off.</p></div>' +
      '<div class="morrow-banner"><strong>Focus stays in your control</strong><p>Pausing stops the local focus sound. A browser cannot start Spotify or Apple Music inside your account; use the music app connection to choose a track.</p></div>',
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

function mFocusCoachCue() {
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
  mFocusAnchorCue = `${name}No guilt. Noticing the drift is your return. Choose one visible action and continue gently.`;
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
    ${locked ? '<p class="m-focus-lock-note">Morrow stays on this screen. Device Do Not Disturb is controlled in your device settings.</p>' : ''}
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
      <div class="morrow-voice"><div class="row"><div><div class="eyetag">OPTIONAL COACH VOICE</div><div class="meta">Choose a device voice. Spoken cues stay off unless you turn them on.</div></div><span class="lime">♫</span></div><label class="small" for="mVoiceSelect">Focus voice</label><select class="morrow-field" id="mVoiceSelect" onchange="mChooseVoice(this.value)"><option value="">Device default voice</option>${options}</select><label class="small mVoiceToggle"><input type="checkbox" ${mVoicePrompts ? 'checked' : ''} onchange="mToggleVoicePrompts(this.checked)"> Speak brief start, return, and finish cues</label><button class="toggle" style="margin-top:8px" onclick="mPreviewVoice()">Preview selected voice</button></div>`,
  );
};
