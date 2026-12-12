// Pretend AI for local runs and browser tests (AI_FAKE=1 on this computer only): canned answers in the
// same shape as the real helper, so the app can be tried without an API key or any cost.
const ANSWERS = {
  breakdown: (t) => ({
    steps: [
      { step: `Open what you need for “${t.slice(0, 40)}”`, minutes: 2 },
      { step: 'Write the first rough line', minutes: 5 },
      { step: 'Do 15 minutes, then stop', minutes: 15 },
    ],
    firstNudge: 'Only the first step. Opening it counts.',
  }),
  sort: () => ({ today: ['Reply to the landlord'], later: ['Plan the trip'], drop: ['Reorganise old photos'] }),
  next: () => ({
    task: 'Reply to the landlord',
    why: 'It is small and unblocks the rest.',
    firstAction: 'Open the email.',
  }),
  plan: () => ({
    blocks: [
      { when: 'First 25 min', what: 'Reply to emails' },
      { when: 'Then', what: '10 min break' },
    ],
    tip: 'Leave buffer.',
  }),
  message: () => ({ subject: 'Quick update', draft: 'Hi! Sorry for the slow reply. Here is where things are…' }),
  study: () => ({ cards: [{ q: 'What is ATP?', a: 'The cell’s energy currency.' }] }),
};

export function createFakeAiClient() {
  return {
    messages: {
      async parse({ messages }) {
        const text = messages[0].content;
        const task = Object.keys(ANSWERS).find((k) => text.startsWith(PREFIX[k])) || 'breakdown';
        const input =
          text
            .split('\n')
            .slice(1)
            .join(' ')
            .replace(/^Task: /, '') || text;
        return { stop_reason: 'end_turn', parsed_output: { ...ANSWERS[task](input), care: false }, content: [] };
      },
    },
  };
}

const PREFIX = {
  breakdown: 'Break this task',
  sort: 'Sort this brain dump',
  next: 'From this list',
  plan: 'Make a realistic',
  message: 'The person has been avoiding',
  study: 'Turn these study notes',
};
