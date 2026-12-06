export function createInitialState(saved = {}) {
  return {
    tasks: Array.isArray(saved.tasks) ? saved.tasks : [],
    done: new Set(Array.isArray(saved.done) ? saved.done : []),
    projects: Array.isArray(saved.projects) ? saved.projects : [],
    sessions: Array.isArray(saved.sessions) ? saved.sessions : [],
    preferences: saved.prefs && typeof saved.prefs === 'object' ? saved.prefs : {},
    routines: { date: saved.routineDate || '', done: new Set(saved.routineDone || []) },
  };
}

export function reduceState(state, action) {
  switch (action.type) {
    case 'task/add':
      return { ...state, tasks: [action.task, ...state.tasks] };
    case 'task/toggle': {
      const done = new Set(state.done);
      if (done.has(action.id)) done.delete(action.id);
      else done.add(action.id);
      return { ...state, done };
    }
    case 'task/remove':
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.id),
        done: new Set([...state.done].filter((id) => id !== action.id)),
      };
    case 'session/add':
      return { ...state, sessions: [action.session, ...state.sessions] };
    case 'preference/set':
      return { ...state, preferences: { ...state.preferences, [action.key]: action.value } };
    default:
      return state;
  }
}
