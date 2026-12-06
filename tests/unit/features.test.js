import { describe, expect, it } from 'vitest';
import { formatSeconds, remainingSeconds } from '../../src/features/focus/timer.js';
import { planSteps } from '../../src/features/planner/logic.js';

describe('focus timer and local planner', () => {
  it('formats timer values and clamps expired sessions to zero', () => {
    expect(formatSeconds(1500)).toBe('25:00');
    expect(formatSeconds(9)).toBe('00:09');
    expect(formatSeconds(-1)).toBe('00:00');
    expect(remainingSeconds(300, 85)).toBe(215);
    expect(remainingSeconds(300, 450)).toBe(0);
  });

  it('creates small steps tuned to study tasks and the selected barrier', () => {
    expect(planSteps('Review renal physiology for USMLE', 'Too big')).toHaveLength(3);
    expect(planSteps('Review renal physiology for USMLE', 'Too big')[0]).toMatch(/5-minute/);
    expect(planSteps('Write a report', 'Not clear')[0]).toMatch(/one sentence/);
    expect(planSteps('', 'Too big')).toEqual([]);
  });
});
