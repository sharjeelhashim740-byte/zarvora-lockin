const STUDY = /usmle|exam|study|review|revise|flash ?card|question bank|lecture|topic/i;
const WRITING = /write|essay|report|draft|email|presentation|slides|application/i;
const RESET = /clean|tidy|laundry|organize|organise|declutter/i;
const PREP = /meeting|appointment|call|interview|prepare|prep/i;

export function planSteps(title, barrier = 'Too big') {
  const task = String(title || '')
    .trim()
    .replace(/[.!?]+$/, '')
    .slice(0, 180);
  if (!task) return [];
  let steps;
  if (STUDY.test(task))
    steps = [
      'Choose one small topic inside: ' + task,
      'Close your notes and write what you remember for 3 minutes',
      'Answer 3 practice questions, then review just one explanation',
    ];
  else if (WRITING.test(task))
    steps = [
      'Open the draft or create a blank page for: ' + task,
      'Write three rough bullets; leave polishing for later',
      'Turn just one bullet into a first paragraph or message',
    ];
  else if (RESET.test(task))
    steps = [
      'Choose one small surface or one category for: ' + task,
      'Set a 5-minute timer and gather only the items for that spot',
      'Put away what is easy, then leave a note for the next area',
    ];
  else if (PREP.test(task))
    steps = [
      'Open the invite or details for: ' + task,
      'Write the one outcome you want and one question to ask',
      'Put the needed item or link where you can reach it',
    ];
  else
    steps = [
      'Open what you need for: ' + task,
      'Write what “done for now” would look like in one sentence',
      'Work on the smallest visible piece for 5 minutes, then leave a return note',
    ];

  if (barrier === 'Too big') steps[0] = 'Shrink “' + task + '” to one 5-minute piece you can finish';
  if (barrier === 'Not clear') steps[0] = 'Write one sentence describing the result you need from: ' + task;
  if (barrier === 'Low energy')
    steps[1] = 'Do the easiest two-minute version of the first action; stopping after that is okay';
  if (barrier === 'Easily distracted') steps[0] = 'Open only the one tab, tool, or item needed for: ' + task;
  if (barrier === 'Feels boring')
    steps[1] = 'Add a small novelty: a timer, a new location, or quiet company for the first 5 minutes';
  return steps;
}
