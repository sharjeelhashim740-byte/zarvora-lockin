import { describe, expect, it, vi } from 'vitest';
import { clampRate, createNarrator, pickVoice, rankVoices, splitIntoLines } from '../../src/core/narrator.js';
import { LECTURES, lectureLines } from '../../src/features/course/lectures.js';
import { timeCheckFor } from '../../src/features/focus/time-checks.js';

const voices = [
  { name: 'Albert', lang: 'en-US', voiceURI: 'albert', localService: true },
  { name: 'Samantha', lang: 'en-US', voiceURI: 'sam', localService: true },
  { name: 'Google हिन्दी', lang: 'hi-IN', voiceURI: 'hi' },
  { name: 'Microsoft Ava Online (Natural) - English (United States)', lang: 'en-US', voiceURI: 'ava' },
  { name: 'Google UK English Female', lang: 'en-GB', voiceURI: 'uk' },
];

describe('voice choice', () => {
  it('ranks natural voices in the right language first and drops novelty voices', () => {
    const names = rankVoices(voices, 'en-US').map((v) => v.voiceURI);
    expect(names[0]).toBe('ava');
    expect(names).not.toContain('albert');
    expect(names.indexOf('sam')).toBeLessThan(names.indexOf('hi'));
  });
  it('keeps a saved voice while it is installed, otherwise picks the best one', () => {
    expect(pickVoice(voices, { lang: 'en-US', preferredURI: 'uk' }).voiceURI).toBe('uk');
    expect(pickVoice(voices, { lang: 'en-US', preferredURI: 'gone' }).voiceURI).toBe('ava');
    expect(pickVoice([], { lang: 'en-US' })).toBeNull();
  });
  it('keeps speed in a comfortable range', () => {
    expect(clampRate(3)).toBe(1.3);
    expect(clampRate(0.1)).toBe(0.75);
    expect(clampRate('x')).toBe(0.95);
  });
});

describe('splitting text into spoken lines', () => {
  it('splits sentences and breaks long ones', () => {
    expect(splitIntoLines('One. Two!  Three?')).toEqual(['One.', 'Two!', 'Three?']);
    const long = splitIntoLines(`${'word '.repeat(60)}end.`);
    expect(long.length).toBeGreaterThan(1);
    expect(long.every((l) => l.length <= 180)).toBe(true);
    expect(splitIntoLines('')).toEqual([]);
  });
});

describe('narrator', () => {
  function fakeSynth() {
    const spoken = [];
    let current;
    return {
      spoken,
      speak(u) {
        current = u;
        spoken.push(u.text);
      },
      finish() {
        const u = current;
        current = null;
        u?.onend?.();
      },
      cancel() {
        const u = current;
        current = null;
        u?.onerror?.({ error: 'interrupted' });
      },
    };
  }
  function Utterance(text) {
    this.text = text;
  }

  it('reads lines in order, reports each line, and pauses and resumes on the same line', () => {
    vi.useFakeTimers();
    const synth = fakeSynth();
    const seen = [];
    const onEnd = vi.fn();
    const n = createNarrator({ synth, Utterance, getRate: () => 1 });
    n.play(['a', 'b', 'c'], { onLine: (i) => seen.push(i), onEnd });
    synth.finish();
    vi.runAllTimers();
    expect(synth.spoken).toEqual(['a', 'b']);
    n.pause();
    vi.runAllTimers();
    expect(synth.spoken).toEqual(['a', 'b']);
    n.resume();
    expect(synth.spoken.at(-1)).toBe('b');
    synth.finish();
    vi.runAllTimers();
    synth.finish();
    vi.runAllTimers();
    expect(seen).toEqual([0, 1, 1, 2]);
    expect(onEnd).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });
  it('says it is unavailable without speech support', () => {
    expect(createNarrator({}).play(['x'])).toBe(false);
  });
});

describe('course lessons', () => {
  it('has a full spoken lesson for each of the 30 days', () => {
    expect(LECTURES).toHaveLength(30);
    for (const l of LECTURES) {
      expect(l.why.length).toBeGreaterThan(40);
      expect(l.steps).toHaveLength(3);
      expect(l.reflect).toMatch(/\?$/);
    }
    const lines = lectureLines(4, 'Try a tiny start', 'Set a five minute timer.');
    expect(lines[0]).toBe('Day 4. Try a tiny start.');
    expect(lines[3]).toMatch(/^First, choose/);
    expect(lectureLines(31, 'x', 'y')).toEqual([]);
  });
  it('makes no treatment or cure claims', () => {
    const text = JSON.stringify(LECTURES).toLowerCase();
    for (const word of ['cure', 'treat', 'diagnos', 'medication', 'guarantee']) expect(text).not.toContain(word);
  });
});

describe('time checks', () => {
  it('cues halfway, five minutes and one minute left, once each', () => {
    const total = 25 * 60;
    const cues = [];
    for (let left = total - 1; left > 0; left -= 1) {
      const c = timeCheckFor(total, left);
      if (c) cues.push([left, c.key]);
    }
    expect(cues).toEqual([
      [750, 'half'],
      [300, 'five'],
      [60, 'one'],
    ]);
  });
  it('stays quiet on very short blocks and skips cues that do not fit', () => {
    expect(timeCheckFor(180, 60)).toBeNull();
    expect(timeCheckFor(300, 150)).toBeNull(); // no "halfway" so close to the 1-minute cue
    expect(timeCheckFor(300, 60)?.key).toBe('one');
    expect(timeCheckFor(600, 300)?.key).toBe('five');
  });
});

describe('natural voice in the narrator', () => {
  it('plays studio clips line by line and falls back to the device voice when a clip is missing', async () => {
    const { createNarrator: make, rankVoices: rank } = await import('../../src/core/narrator.js');
    const spoken = [];
    const synth = { speak: (u) => (spoken.push(u.text), setTimeout(() => u.onend?.(), 0)), cancel() {} };
    function Utterance(text) {
      this.text = text;
    }
    const played = [];
    const n = make({
      synth,
      Utterance,
      getAudio: async (text) => (text === 'two' ? null : { play: async () => played.push(text), stop() {} }),
    });
    let done;
    const ended = new Promise((r) => (done = r));
    n.play(['one', 'two', 'three'], { onEnd: done });
    await ended;
    expect(played).toEqual(['one', 'three']);
    expect(spoken).toEqual(['two']);
    // Better device voices rank first; compact voices sink.
    const list = rank(
      [
        { name: 'Samantha (Compact)', lang: 'en-US', voiceURI: 'c' },
        { name: 'Ava (Premium)', lang: 'en-US', voiceURI: 'p' },
        { name: 'Fred', lang: 'en-US', voiceURI: 'f' },
        { name: 'Ava (Enhanced)', lang: 'en-US', voiceURI: 'e' },
      ],
      'en-US',
    );
    expect(list.map((v) => v.voiceURI)).toEqual(['p', 'e', 'c']);
  });
});
