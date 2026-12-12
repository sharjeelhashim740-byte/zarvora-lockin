// Video lessons: short animated lessons drawn in the app (no video files to download) and narrated
// with the device voice, captions always on screen. New lessons are added to the end over time.
// Educational, practical and plain-spoken; never medical advice or treatment claims.
//
// Each scene: { visual, heading, lines[] }. Visuals are drawn by the app: start, steps, clock,
// timer, cue, box, people, move, calendar, spark, check.

export const VIDEOS = Object.freeze([
  {
    id: 'starting',
    title: 'Why starting feels so hard',
    minutes: 3,
    free: true,
    scenes: [
      {
        visual: 'start',
        heading: 'The wall before the first step',
        lines: [
          'Many people with ADHD know exactly what to do, and still cannot start.',
          'It is not laziness. Starting asks the brain to switch on without a clear reward right now.',
        ],
      },
      {
        visual: 'steps',
        heading: 'Make the first step tiny',
        lines: [
          'So we shrink the first step until it feels almost silly.',
          'Not "write the report". Just "open the document and type the title".',
        ],
      },
      {
        visual: 'timer',
        heading: 'The two-minute start',
        lines: [
          'Promise yourself only two minutes. You are allowed to stop after that.',
          'Once you are moving, continuing is usually much easier than starting was.',
        ],
      },
      {
        visual: 'cue',
        heading: 'When this, then that',
        lines: [
          'Plans written as "when this happens, I will do that" are followed more often than vague intentions.',
          'For example: when I sit down with my tea, I will open my notes.',
        ],
      },
      {
        visual: 'check',
        heading: 'Try it today',
        lines: ['Pick one task you have been avoiding. Write its smallest first step, and give it two minutes.'],
      },
    ],
  },
  {
    id: 'time',
    title: 'Time blindness: make time visible',
    minutes: 3,
    free: false,
    scenes: [
      {
        visual: 'clock',
        heading: 'Now, and not now',
        lines: [
          'For many ADHD brains there are only two times: now, and not now.',
          'Deadlines feel far away until they are suddenly here.',
        ],
      },
      {
        visual: 'timer',
        heading: 'Put time outside your head',
        lines: [
          'A visible timer turns invisible time into something you can see shrinking.',
          'That is why Lockin shows a ring that empties, and can speak at halfway and the last minutes.',
        ],
      },
      {
        visual: 'calendar',
        heading: 'Guess, then add half',
        lines: [
          'Most of us underestimate how long things take.',
          'Write your guess, then add half again. Over a week, compare guesses with reality.',
        ],
      },
      {
        visual: 'check',
        heading: 'Try it today',
        lines: ['Before your next task, guess how long it will take. Start a timer and see how close you were.'],
      },
    ],
  },
  {
    id: 'space',
    title: 'Let your space do the remembering',
    minutes: 3,
    free: false,
    scenes: [
      {
        visual: 'box',
        heading: 'Memory is a leaky bucket',
        lines: [
          'Holding many things in mind at once is hard for most people, and harder with ADHD.',
          'So we stop asking memory to do the job, and let the environment hold it.',
        ],
      },
      {
        visual: 'cue',
        heading: 'Cues where the action happens',
        lines: [
          'Put the reminder where you will do the thing. Keys by the door. Medicine next to the toothbrush.',
          'A cue you can see beats a plan you have to remember.',
        ],
      },
      {
        visual: 'steps',
        heading: 'One place for every thought',
        lines: [
          'Use one capture place for every idea and task, so nothing lives only in your head.',
          'In Lockin, that is the plus button. Capture first, sort later.',
        ],
      },
      {
        visual: 'check',
        heading: 'Try it today',
        lines: ['Choose one thing you keep forgetting. Move a visible cue to the exact place you need it.'],
      },
    ],
  },
  {
    id: 'together',
    title: 'Working alongside someone',
    minutes: 3,
    free: false,
    scenes: [
      {
        visual: 'people',
        heading: 'Body doubling',
        lines: [
          'Many people with ADHD find it easier to work when someone else is quietly working nearby.',
          'This is often called body doubling. The other person does not need to help, just be there.',
        ],
      },
      {
        visual: 'calendar',
        heading: 'Make it a plan',
        lines: [
          'Agree a time, say what each of you will work on, and check in at the end.',
          'It works in person, on a video call, or even in a study room.',
        ],
      },
      {
        visual: 'spark',
        heading: 'Gentle accountability',
        lines: [
          'Telling one kind person your next step makes it more real.',
          'Keep it light: the goal is support, never shame.',
        ],
      },
      {
        visual: 'check',
        heading: 'Try it today',
        lines: ['Message a friend: want to work side by side for thirty minutes this week?'],
      },
    ],
  },
  {
    id: 'move',
    title: 'Move first, focus after',
    minutes: 3,
    free: false,
    scenes: [
      {
        visual: 'move',
        heading: 'A short burst helps',
        lines: [
          'Research on exercise and ADHD is encouraging: moving your body is linked with better focus and planning.',
          'Even a short burst of activity can make it easier to settle into a task afterwards.',
        ],
      },
      {
        visual: 'timer',
        heading: 'Five minutes is enough to start',
        lines: [
          'Try a brisk walk, stairs, or a few jumping jacks before a hard task.',
          'Then sit down while your energy is up, and begin the first small step.',
        ],
      },
      {
        visual: 'check',
        heading: 'Try it today',
        lines: ['Before your next focus session, move for five minutes. Notice whether starting feels easier.'],
      },
    ],
  },
]);

export const videoById = (id) => VIDEOS.find((video) => video.id === id) || null;

// Flattened narration with the scene each line belongs to.
export function videoScript(video) {
  const lines = [];
  const sceneOf = [];
  video.scenes.forEach((scene, index) => {
    for (const line of scene.lines) {
      lines.push(line);
      sceneOf.push(index);
    }
  });
  return { lines, sceneOf };
}

// Fallback timing when the device has no voice: about 15 characters a second, at least 3 seconds.
export const lineSeconds = (line) => Math.max(3, Math.round(String(line).length / 15));
