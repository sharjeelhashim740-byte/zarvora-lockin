// Pure rules for the everyday ADHD tools: the energy menu, time-guess check, the overwhelm reset
// and the psychiatrist request / appointment prep. Screens live in legacy-app/tools.js.

// ---- Energy menu (a personal list of things that lift you, grouped by size) ----------------
export const MENU_SECTIONS = Object.freeze([
  { id: 'quick', name: 'Quick lifts', hint: 'Under 5 minutes' },
  { id: 'main', name: 'Bigger boosts', hint: 'Takes a while, fills you up' },
  { id: 'side', name: 'Add-ons', hint: 'Pair with a boring task' },
  { id: 'treat', name: 'Treats', hint: 'Lovely, but easy to overdo' },
]);

export const MENU_STARTERS = Object.freeze({
  quick: ['Stretch for one song', 'Cold glass of water', 'Step outside for 2 minutes', 'Text a friend'],
  main: ['Walk around the block', 'Cook something simple', 'Call someone you like'],
  side: ['Favourite playlist', 'A podcast while tidying', 'Work next to someone'],
  treat: ['One episode', 'Scroll for 10 minutes with a timer'],
});

export function cleanMenuItem(text) {
  return String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

export function addMenuItem(menu, section, text) {
  const item = cleanMenuItem(text);
  if (!item || !MENU_SECTIONS.some((s) => s.id === section)) return menu;
  const list = menu[section] || [];
  if (list.some((x) => x.toLowerCase() === item.toLowerCase())) return menu;
  return { ...menu, [section]: [...list, item].slice(0, 30) };
}

export function removeMenuItem(menu, section, index) {
  const list = (menu[section] || []).filter((_, i) => i !== index);
  return { ...menu, [section]: list };
}

// Pick from quick lifts and add-ons first: treats only when asked, since they are easy to overdo.
export function pickFromMenu(menu, random = Math.random, section = '') {
  const pool = section ? menu[section] || [] : [...(menu.quick || []), ...(menu.side || [])];
  if (!pool.length) return '';
  return pool[Math.floor(random() * pool.length) % pool.length];
}

// ---- Time check (time blindness: guess, then measure) --------------------------------------
export function recordTimeCheck(history, guessMinutes, actualSeconds, label = '') {
  const guess = Number(guessMinutes);
  const actual = Number(actualSeconds) / 60;
  if (!(guess > 0) || !(actual > 0)) return history;
  const entry = {
    label: cleanMenuItem(label) || 'A task',
    guess: Math.round(guess * 10) / 10,
    actual: Math.round(actual * 10) / 10,
  };
  return [entry, ...history].slice(0, 20);
}

// How much longer things take than you guess: a median ratio, so one odd day doesn't skew it.
export function timeMultiplier(history) {
  const ratios = history
    .filter((h) => h.guess > 0 && h.actual > 0)
    .map((h) => h.actual / h.guess)
    .sort((a, b) => a - b);
  if (ratios.length < 2) return null;
  const mid = Math.floor(ratios.length / 2);
  const median = ratios.length % 2 ? ratios[mid] : (ratios[mid - 1] + ratios[mid]) / 2;
  return Math.round(median * 10) / 10;
}

export function timeAdvice(multiplier) {
  if (multiplier === null) return 'Do two or three checks and Lockin will show your pattern.';
  if (multiplier >= 1.3)
    return `Things usually take you about ${multiplier}× your guess. Try planning with that number.`;
  if (multiplier <= 0.75) return `You tend to finish faster than you think (${multiplier}×). Nice: start sooner.`;
  return `Your guesses are close (${multiplier}×). Keep a small buffer anyway.`;
}

// ---- Overwhelm reset: three small steps -----------------------------------------------------
export const RESET_STEPS = Object.freeze([
  { title: 'Breathe out, slowly', body: 'In for 4, out for 6. Three times. Nothing else yet.' },
  { title: 'Get it out of your head', body: 'Type every worry or task below. No sorting, no order.' },
  { title: 'Choose one tiny thing', body: 'Pick the smallest thing you could do in 2 minutes. Only that.' },
]);

export function splitDump(text) {
  return String(text ?? '')
    .split(/\n|,|;/)
    .map(cleanMenuItem)
    .filter(Boolean)
    .slice(0, 25);
}

// ---- Psychiatrist care: request and appointment prep ----------------------------------------
// Psychiatrists who have joined Lockin. Empty until the first ones are onboarded; each entry:
// { name, title, city, modes: 'Online · In person', languages: 'Urdu, English' }.
export const PSYCHIATRISTS = Object.freeze([]);

export const CARE_REASONS = Object.freeze([
  'An ADHD assessment',
  'Medication review or follow-up',
  'Starting or changing medication',
  'Sleep, mood or anxiety alongside ADHD',
  'A second opinion',
  'Not sure yet',
]);

export const PREP_QUESTIONS = Object.freeze([
  'What could be causing these difficulties besides ADHD?',
  'What are my options, with and without medication?',
  'What side effects should I watch for, and when should I contact you?',
  'How will we know if the plan is working?',
  'When should we meet again?',
]);

export function careRequestErrors(req) {
  const errors = [];
  if (!cleanMenuItem(req.name)) errors.push('Add your name');
  if (!cleanMenuItem(req.city)) errors.push('Add your city');
  const contact = cleanMenuItem(req.contact);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) && !/^\+?[\d\s-]{7,}$/.test(contact))
    errors.push('Add an email or phone number we can reach you on');
  if (!CARE_REASONS.includes(req.reason)) errors.push('Choose what you would like help with');
  return errors;
}

export function careRequestText(req) {
  return [
    'Psychiatrist appointment request (Lockin)',
    '',
    `Name: ${cleanMenuItem(req.name)}`,
    `City: ${cleanMenuItem(req.city)}`,
    `Contact: ${cleanMenuItem(req.contact)}`,
    `Looking for: ${req.reason}`,
    `Prefers: ${req.mode === 'in-person' ? 'In person' : req.mode === 'either' ? 'Online or in person' : 'Online'}`,
    `Language: ${cleanMenuItem(req.language) || 'Any'}`,
    '',
    'Please reply with available psychiatrists, times and fees.',
  ].join('\n');
}

// A one-page summary people can show their doctor, so nothing important is forgotten.
export function prepSummary({ notes = {}, meds = [], focusMinutes = 0, timeX = null } = {}) {
  const line = (label, value) => (cleanText(value) ? [`${label}:`, cleanText(value), ''] : []);
  const medLines = meds.length
    ? meds.map((m) => `- ${cleanMenuItem(m.name)}${m.time ? ` at ${cleanMenuItem(m.time)}` : ''}`)
    : ['- None recorded in Lockin'];
  return [
    'My appointment notes',
    '',
    ...line('What is hardest right now', notes.hardest),
    ...line('Where it affects me (study, work, home, relationships)', notes.where),
    ...line('Since when', notes.since),
    ...line('Sleep, mood and appetite', notes.body),
    'Current medication reminders in Lockin:',
    ...medLines,
    '',
    `Focus logged this week: ${Math.round(focusMinutes)} minutes`,
    ...(timeX ? [`Tasks take me about ${timeX}x my estimate`] : []),
    '',
    ...line('My questions', notes.questions),
  ].join('\n');
}

function cleanText(value) {
  return String(value ?? '')
    .trim()
    .slice(0, 1200);
}
