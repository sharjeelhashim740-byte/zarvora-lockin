// Focus games: the rules, kept apart from the screens so they can be tested.
//
// Honest framing (shown in the app): research finds brain-training games mostly improve the
// game itself, with little proven effect on everyday ADHD symptoms. Lockin uses them as short,
// fun warm-ups that get attention moving before a real task, never as treatment.

export const GAMES = Object.freeze([
  Object.freeze({
    id: 'path',
    title: 'Number Path',
    skill: 'Steady scanning',
    blurb: 'Tap 1 to 16 in order, as fast as you can.',
    free: true,
    better: 'lower', // seconds
  }),
  Object.freeze({
    id: 'breath',
    title: 'Steady Breath',
    skill: 'Calm reset',
    blurb: 'Follow the circle for one minute before you start.',
    free: true,
    better: 'higher', // breaths completed
  }),
  Object.freeze({
    id: 'spot',
    title: 'Spot the Odd One',
    skill: 'Picking out what matters',
    blurb: 'One tile is different. Find it before the next round.',
    free: false,
    better: 'higher',
  }),
  Object.freeze({
    id: 'wait',
    title: 'Wait for Green',
    skill: 'Pausing before acting',
    blurb: 'Tap on green, hold back on red. Speed and patience.',
    free: false,
    better: 'higher',
  }),
  Object.freeze({
    id: 'echo',
    title: 'Echo Pattern',
    skill: 'Holding things in mind',
    blurb: 'Watch the tiles light up, then repeat the pattern.',
    free: false,
    better: 'higher',
  }),
]);

export const gameById = (id) => GAMES.find((game) => game.id === id) || null;

// Small seeded generator so rounds can be replayed in tests.
export function seededRandom(seed = 1) {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function shuffle(items, random = Math.random) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// ---- Number Path: 1..n in a shuffled grid.
export function numberGrid(count = 16, random = Math.random) {
  return shuffle(
    Array.from({ length: count }, (_, i) => i + 1),
    random,
  );
}

// ---- Spot the Odd One: every tile is the same symbol except one. Later rounds use closer pairs.
const SPOT_PAIRS = [
  ['●', '■'],
  ['▲', '▼'],
  ['◆', '◇'],
  ['○', '◎'],
  ['◐', '◑'],
  ['▣', '▢'],
  ['☾', '☽'],
  ['⬢', '⬡'],
];

export function spotRound(round = 1, random = Math.random) {
  const side = round < 4 ? 3 : round < 8 ? 4 : 5;
  const count = side * side;
  const pool = SPOT_PAIRS.slice(0, Math.min(SPOT_PAIRS.length, 2 + Math.floor(round / 2)));
  const [common, odd] = shuffle(pool[Math.floor(random() * pool.length)], random);
  const oddIndex = Math.floor(random() * count);
  return { side, oddIndex, cells: Array.from({ length: count }, (_, i) => (i === oddIndex ? odd : common)) };
}

// ---- Wait for Green: about 70% "go" trials, never more than 3 "stop" trials in a row.
export function goNoGoTrials(count = 30, random = Math.random, goShare = 0.7) {
  const trials = [];
  let stopsInRow = 0;
  for (let i = 0; i < count; i += 1) {
    const stop = stopsInRow < 3 && random() >= goShare;
    trials.push(stop ? 'stop' : 'go');
    stopsInRow = stop ? stopsInRow + 1 : 0;
  }
  return trials;
}

// results: [{ kind: 'go'|'stop', tapped: boolean, ms?: number }]
export function scoreGoNoGo(results) {
  const hits = results.filter((r) => r.kind === 'go' && r.tapped);
  const correct = results.filter((r) => (r.kind === 'go' ? r.tapped : !r.tapped)).length;
  const falseTaps = results.filter((r) => r.kind === 'stop' && r.tapped).length;
  const accuracy = results.length ? Math.round((correct / results.length) * 100) : 0;
  const averageMs = hits.length ? Math.round(hits.reduce((sum, r) => sum + (r.ms || 0), 0) / hits.length) : 0;
  // Points reward patience first, then speed: a tap on red costs more than speed can win back.
  const speedBonus = hits.length ? Math.max(0, Math.round((900 - averageMs) / 20)) : 0;
  return { accuracy, averageMs, falseTaps, points: Math.max(0, correct * 20 + speedBonus - falseTaps * 15) };
}

// ---- Echo Pattern: tiles 0..3; each level adds one step.
export function echoSequence(length, random = Math.random, tiles = 4) {
  return Array.from({ length }, () => Math.floor(random() * tiles));
}

// ---- Steady Breath: in, hold, out (seconds). One full cycle is a "breath".
export const BREATH = Object.freeze({ inhale: 4, hold: 2, exhale: 6 });
export const breathCycleSeconds = () => BREATH.inhale + BREATH.hold + BREATH.exhale;
export function breathPhase(elapsedSeconds) {
  const t = elapsedSeconds % breathCycleSeconds();
  if (t < BREATH.inhale) return 'in';
  if (t < BREATH.inhale + BREATH.hold) return 'hold';
  return 'out';
}

// ---- Personal bests. Returns { bests, improved }.
export function recordScore(bests, gameId, score) {
  const game = gameById(gameId);
  if (!game || !Number.isFinite(score)) return { bests, improved: false };
  const previous = bests?.[gameId];
  const improved = previous === undefined || (game.better === 'lower' ? score < previous : score > previous);
  return { bests: improved ? { ...bests, [gameId]: score } : { ...bests }, improved };
}

export function formatScore(gameId, score) {
  if (score === undefined || score === null) return '—';
  if (gameId === 'path') return `${score.toFixed(1)} s`;
  if (gameId === 'breath') return `${score} breaths`;
  if (gameId === 'echo') return `level ${score}`;
  return `${score} pts`;
}
