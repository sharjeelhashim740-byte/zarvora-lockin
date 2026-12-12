import { describe, expect, it } from 'vitest';
import * as T from '../../src/features/tools/logic.js';
import { isProScreen } from '../../src/core/plan.js';

describe('energy menu', () => {
  it('adds cleaned items once and ignores unknown sections', () => {
    let menu = T.addMenuItem({}, 'quick', '  Dance   to one song ');
    menu = T.addMenuItem(menu, 'quick', 'dance to one song');
    expect(menu.quick).toEqual(['Dance to one song']);
    expect(T.addMenuItem(menu, 'nope', 'x')).toBe(menu);
    expect(T.removeMenuItem(menu, 'quick', 0).quick).toEqual([]);
  });
  it('picks quick lifts and add-ons by default, never treats unless asked', () => {
    const menu = { quick: ['a'], side: ['b'], treat: ['t'] };
    const picks = new Set([0, 0.3, 0.6, 0.99].map((r) => T.pickFromMenu(menu, () => r)));
    expect([...picks].sort()).toEqual(['a', 'b']);
    expect(T.pickFromMenu(menu, () => 0, 'treat')).toBe('t');
    expect(T.pickFromMenu({}, () => 0)).toBe('');
  });
});

describe('time check', () => {
  it('records guesses and finds the median multiplier', () => {
    let h = T.recordTimeCheck([], 10, 20 * 60, 'Emails');
    expect(T.timeMultiplier(h)).toBeNull();
    h = T.recordTimeCheck(h, 10, 15 * 60);
    h = T.recordTimeCheck(h, 10, 100 * 60); // one odd day doesn't skew it
    expect(T.timeMultiplier(h)).toBe(2);
    expect(T.timeAdvice(2)).toMatch(/2×/);
    expect(T.recordTimeCheck(h, 0, 60)).toBe(h);
  });
});

describe('overwhelm reset', () => {
  it('splits a brain dump into items', () => {
    expect(T.splitDump('email boss\n\n laundry, call mum;')).toEqual(['email boss', 'laundry', 'call mum']);
    expect(T.RESET_STEPS).toHaveLength(3);
  });
});

describe('psychiatrist care', () => {
  const good = { name: 'Sara', city: 'Lahore', contact: 'sara@example.com', reason: T.CARE_REASONS[0], mode: 'online' };
  it('validates a request', () => {
    expect(T.careRequestErrors(good)).toEqual([]);
    expect(T.careRequestErrors({ ...good, contact: '0300 1234567' })).toEqual([]);
    expect(T.careRequestErrors({})).toHaveLength(4);
  });
  it('writes a clear request and a prep summary', () => {
    expect(T.careRequestText(good)).toMatch(/Looking for: An ADHD assessment/);
    const s = T.prepSummary({
      notes: { hardest: 'Starting' },
      meds: [{ name: 'Med A', time: '08:00' }],
      focusMinutes: 42,
      timeX: 1.5,
    });
    expect(s).toMatch(/Starting/);
    expect(s).toMatch(/Med A at 08:00/);
    expect(s).toMatch(/42 minutes/);
    expect(s).toMatch(/1.5x/);
    expect(s).not.toMatch(/My questions/);
  });
  it('keeps care and calming tools free', () => {
    for (const s of ['Doctors', 'Prep', 'Energy', 'TimeCheck', 'Reset']) expect(isProScreen(s)).toBe(false);
  });
});
