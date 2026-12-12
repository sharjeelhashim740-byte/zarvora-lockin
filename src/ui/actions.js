const ALLOWED_ACTIONS = new Set([
  'mWatchToggleAlerts',
  'mWatchTest',
  'mWatchEnter',
  'mWatchExit',
  'mWatchAddFive',
  'mProOpen',
  'mLinkApprove',
  'mLinkCancel',
  'mProStartTrial',
  'mToggleTimeChecks',
  'mToggleNaturalVoice',
  'mChooseNaturalSpeaker',
  'mSetVoiceRate',
  'mCycleVoiceRate',
  'mToggleReelVoice',
  'mLectureToggle',
  'mGameOpen',
  'mGameBack',
  'mGameStart',
  'mPathTap',
  'mSpotTap',
  'mWaitTap',
  'mEchoTap',
  'mVideoOpen',
  'mVideoBack',
  'mVideoToggle',
  'mVideoRestart',
  'mTogetherJoin',
  'mTogetherJoinCode',
  'mTogetherCreate',
  'mTogetherSet',
  'mTogetherStatus',
  'mTogetherLeave',
  'mTogetherCopy',
  'mHelperPick',
  'mHelperRun',
  'mHelperSave',
  'mHelperCopy',
  'mCareSend',
  'mCareSave',
  'mCareCopy',
  'mPrepSave',
  'mPrepAddQuestion',
  'mPrepCopy',
  'mEnergyAdd',
  'mEnergyRemove',
  'mEnergyPick',
  'mTimeStart',
  'mTimeStop',
  'mTimeCancel',
  'mResetMove',
  'mResetSave',
  'mResetChoose',
  'mLectureRestart',
  'mProClose',
  'mProCheckout',
  'mProChoose',
  'mProPlanKey',
  'mProTogglePreview',
  'mProSaveReferral',
  'mProClearReferral',
  'mAccountGoogle',
  'mAccountSignOut',
  'mAccountDelete',
  'mAccountCopyCode',
  'addMed',
  'addProject',
  'attachFile',
  'captureAction',
  'clearData',
  'closeModal',
  'completeNextTask',
  'chooseSound',
  'createPlan',
  'enableReminders',
  'exportBackup',
  'exportCalendar',
  'go',
  'installApp',
  'loadReel',
  'mChooseVoice',
  'mClearPlanDraft',
  'mCompleteCourseDay',
  'mCompleteSetup',
  'mEnableNotifications',
  'mEnablePrivateProtection',
  'mUnlockPrivateProtection',
  'mLockPrivateProtection',
  'mDisablePrivateProtection',
  'mFocusAnchor',
  'mFocusStartOrResume',
  'mOpenChatGPT',
  'mPreviewVoice',
  'mSaveCare',
  'mSaveCircle',
  'mSaveProfile',
  'mSaveSleep',
  'mSaveTomorrow',
  'mSetCourseDay',
  'mSetFocusMethod',
  'mSetReelTopic',
  'mSetWeather',
  'mShareReport',
  'mSkipSetup',
  'mSetupBack',
  'mSetupNext',
  'mStartBreak',
  'mStartPlanFocus',
  'mToggleFocusLock',
  'mToggleVoicePrompts',
  'markMed',
  'openModal',
  'openProjectIndex',
  'pauseForProvider',
  'readReel',
  'removeMed',
  'replayReel',
  'resetTimer',
  'restoreBackup',
  'runLesson',
  'saveCapture',
  'savePlan',
  'searchTasks',
  'setMusicMood',
  'setPref',
  'setSoundVolume',
  'setTheme',
  'setTimer',
  'shareTasks',
  'startSound',
  'stopSound',
  'toggle',
  'toggleReel',
  'toggleRoutine',
  'toggleSavedReel',
  'toggleTimer',
  'toast',
  'upload',
  'voice',
  'render',
]);

function splitTopLevel(source, delimiter) {
  const parts = [];
  let quote = '';
  let escaped = false;
  let depth = 0;
  let start = 0;
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === quote) quote = '';
      continue;
    }
    if (character === '"' || character === "'") quote = character;
    else if (character === '(') depth += 1;
    else if (character === ')') depth -= 1;
    else if (character === delimiter && depth === 0) {
      parts.push(source.slice(start, index).trim());
      start = index + 1;
    }
  }
  parts.push(source.slice(start).trim());
  return parts.filter(Boolean);
}

function decodeQuoted(value) {
  const quote = value[0];
  if ((quote !== "'" && quote !== '"') || value[value.length - 1] !== quote) return null;
  let output = '';
  for (let index = 1; index < value.length - 1; index += 1) {
    const character = value[index];
    if (character === '\\' && index + 1 < value.length - 1) {
      index += 1;
      const next = value[index];
      output += next === 'n' ? '\n' : next === 'r' ? '\r' : next === 't' ? '\t' : next;
    } else output += character;
  }
  return output;
}

function parseArgument(source, target, event) {
  const value = source.trim();
  if (value === 'this') return target;
  if (value === 'event') return event; // the DOM event, for keyboard handlers such as arrow-key pickers
  if (value === 'this.value') return target.value;
  if (value === 'this.checked') return !!target.checked;
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value === 'null') return null;
  if (/^-?\d+(?:\.\d+)?$/.test(value)) return Number(value);
  if (value[0] === "'" || value[0] === '"') return decodeQuoted(value);
  return undefined;
}

function invoke(expression, target, event) {
  const source = expression.trim();
  if (!source) return;
  const filter = /^filter\s*=\s*(['"])(.*?)\1$/.exec(source);
  if (filter) {
    if (typeof window.setFilterAndRender === 'function') window.setFilterAndRender(filter[2]);
    return;
  }
  const backupInput = /^document\.getElementById\(['"]backupInput['"]\)\.click\(\)$/.test(source);
  if (backupInput) {
    document.getElementById('backupInput')?.click();
    return;
  }
  const call = /^([A-Za-z_$][\w$]*)\((.*)\)$/.exec(source);
  if (!call || !ALLOWED_ACTIONS.has(call[1])) return;
  const args = call[2].trim() ? splitTopLevel(call[2], ',').map((item) => parseArgument(item, target, event)) : [];
  if (args.some((value) => value === undefined)) return;
  const action = window[call[1]];
  if (typeof action === 'function') action(...args);
}

function handle(event) {
  const target = event.target instanceof Element ? event.target : null;
  const control = target?.closest('[data-morrow-action-' + event.type + ']');
  if (!control) return;
  const expression = control.getAttribute('data-morrow-action-' + event.type);
  if (event.type === 'keydown') {
    const enterAction = /^if\s*\(event\.key\s*===\s*['"]Enter['"]\)\s*(.+)$/.exec(expression || '');
    if (enterAction) {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      invoke(enterAction[1], control, event);
      return;
    }
  }
  if (event.type === 'submit') event.preventDefault();
  splitTopLevel(expression || '', ';').forEach((item) => invoke(item, control, event));
}

export function installActions(root = document) {
  ['click', 'change', 'input', 'keydown', 'submit'].forEach((eventName) => {
    root.addEventListener(eventName, handle);
  });
}
