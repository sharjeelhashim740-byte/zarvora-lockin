// Time checks: gentle cues during a focus block so time stays visible ("halfway", "5 minutes left",
// "1 minute left"). Only cues that fit inside the block are used, and each fires once.

/** Returns the cue for this exact second, or null. `total` and `left` are in seconds. */
export function timeCheckFor(total, left) {
  const t = Math.round(Number(total));
  const l = Math.round(Number(left));
  if (!Number.isFinite(t) || !Number.isFinite(l) || t < 240 || l <= 0 || l >= t) return null;
  const half = Math.round(t / 2);
  if (l === half && half > 300 + 60) return { key: 'half', text: 'Halfway there. Keep going, or take a breath.' };
  if (l === 300 && t >= 600) return { key: 'five', text: 'Five minutes left in this block.' };
  if (l === 60) return { key: 'one', text: 'One minute left. Start wrapping up the step you are on.' };
  return null;
}
