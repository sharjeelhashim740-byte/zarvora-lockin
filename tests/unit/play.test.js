import { describe, expect, it } from 'vitest';
import {
  GAMES,
  breathPhase,
  echoSequence,
  formatScore,
  goNoGoTrials,
  numberGrid,
  recordScore,
  scoreGoNoGo,
  seededRandom,
  spotRound,
} from '../../src/features/games/logic.js';
import { VIDEOS, lineSeconds, videoScript } from '../../src/features/course/videos.js';
import { isProScreen, PRO_FEATURES } from '../../src/core/plan.js';

describe('focus games', () => {
  it('keeps two games free and labels the rest as Pro', () => {
    expect(GAMES.filter((g) => g.free).map((g) => g.id)).toEqual(['path', 'breath']);
    expect(PRO_FEATURES.games).toBe('All focus games');
    expect(new Set(GAMES.map((g) => g.id)).size).toBe(GAMES.length);
  });

  it('Number Path holds every number once', () => {
    const grid = numberGrid(16, seededRandom(7));
    expect([...grid].sort((a, b) => a - b)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
  });

  it('Spot the Odd One has exactly one different tile and grows with the rounds', () => {
    for (const round of [1, 5, 9]) {
      const r = spotRound(round, seededRandom(round));
      const counts = {};
      r.cells.forEach((c) => (counts[c] = (counts[c] || 0) + 1));
      expect(Object.values(counts).sort((a, b) => a - b)[0]).toBe(1);
      expect(r.cells[r.oddIndex]).not.toBe(r.cells[(r.oddIndex + 1) % r.cells.length]);
      expect(r.cells.length).toBe(r.side * r.side);
    }
    expect(spotRound(1).side).toBe(3);
    expect(spotRound(9).side).toBe(5);
  });

  it('Wait for Green is mostly green and never more than 3 reds in a row', () => {
    const trials = goNoGoTrials(200, seededRandom(3));
    expect(trials.join(',')).not.toMatch(/stop,stop,stop,stop/);
    const go = trials.filter((t) => t === 'go').length / trials.length;
    expect(go).toBeGreaterThan(0.6);
    expect(go).toBeLessThan(0.85);
  });

  it('scores patience before speed', () => {
    const patient = scoreGoNoGo([
      { kind: 'go', tapped: true, ms: 500 },
      { kind: 'stop', tapped: false },
    ]);
    const hasty = scoreGoNoGo([
      { kind: 'go', tapped: true, ms: 300 },
      { kind: 'stop', tapped: true, ms: 200 },
    ]);
    expect(patient.accuracy).toBe(100);
    expect(hasty.falseTaps).toBe(1);
    expect(patient.points).toBeGreaterThan(hasty.points);
  });

  it('Echo patterns use the four tiles', () => {
    const seq = echoSequence(12, seededRandom(9));
    expect(seq).toHaveLength(12);
    expect(seq.every((t) => t >= 0 && t < 4)).toBe(true);
  });

  it('Steady Breath runs in, hold, out', () => {
    expect([0, 3.9, 4, 5.9, 6, 11.9, 12].map(breathPhase)).toEqual(['in', 'in', 'hold', 'hold', 'out', 'out', 'in']);
  });

  it('keeps personal bests the right way round', () => {
    let { bests, improved } = recordScore({}, 'path', 14.2);
    expect(improved).toBe(true);
    ({ bests, improved } = recordScore(bests, 'path', 16));
    expect(improved).toBe(false);
    ({ bests, improved } = recordScore(bests, 'path', 11.5));
    expect(bests.path).toBe(11.5);
    expect(recordScore(bests, 'spot', 120).bests.spot).toBe(120);
    expect(recordScore(bests, 'nope', 1).improved).toBe(false);
    expect(formatScore('path', 11.5)).toBe('11.5 s');
    expect(formatScore('echo', undefined)).toBe('—');
  });
});

describe('video lessons', () => {
  it('has at least five lessons, the first free, each ending with something to try', () => {
    expect(VIDEOS.length).toBeGreaterThanOrEqual(5);
    expect(VIDEOS[0].free).toBe(true);
    expect(VIDEOS.slice(1).every((v) => !v.free)).toBe(true);
    for (const video of VIDEOS) {
      expect(video.scenes.at(-1).heading).toBe('Try it today');
      expect(video.scenes.every((s) => s.lines.length > 0 && s.heading)).toBe(true);
    }
  });

  it('never promises treatment or a cure', () => {
    const text = JSON.stringify(VIDEOS).toLowerCase();
    expect(text).not.toMatch(/\bcure|treats? adhd|fix your adhd|guarantee/);
  });

  it('maps every spoken line back to its scene', () => {
    const { lines, sceneOf } = videoScript(VIDEOS[0]);
    expect(lines).toHaveLength(sceneOf.length);
    expect(sceneOf[0]).toBe(0);
    expect(sceneOf.at(-1)).toBe(VIDEOS[0].scenes.length - 1);
    expect(lineSeconds('short')).toBe(3);
  });

  it('keeps the Games and Lessons screens reachable for free users', () => {
    expect(isProScreen('Games')).toBe(false);
    expect(isProScreen('Lessons')).toBe(false);
  });
});
