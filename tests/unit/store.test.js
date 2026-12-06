import { describe, expect, it } from 'vitest';
import { createInitialState, reduceState } from '../../src/core/store.js';

describe('app state reducer', () => {
  it('adds, toggles, and removes a task without mutating prior state', () => {
    const initial = createInitialState({ tasks: [], done: [] });
    const added = reduceState(initial, { type: 'task/add', task: { id: 'a', name: 'Start' } });
    const completed = reduceState(added, { type: 'task/toggle', id: 'a' });
    const removed = reduceState(completed, { type: 'task/remove', id: 'a' });
    expect(initial.tasks).toEqual([]);
    expect(added.tasks).toHaveLength(1);
    expect(completed.done.has('a')).toBe(true);
    expect(removed.tasks).toEqual([]);
    expect(removed.done.has('a')).toBe(false);
  });

  it('updates preferences and sessions immutably', () => {
    const initial = createInitialState({ prefs: { theme: 'dark' }, sessions: [] });
    const changed = reduceState(initial, { type: 'preference/set', key: 'theme', value: 'light' });
    const logged = reduceState(changed, { type: 'session/add', session: { minutes: 5 } });
    expect(initial.preferences.theme).toBe('dark');
    expect(logged.preferences.theme).toBe('light');
    expect(logged.sessions).toHaveLength(1);
  });
});
