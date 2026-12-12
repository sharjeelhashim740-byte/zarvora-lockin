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
