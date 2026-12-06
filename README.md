# Morrow — Focus & ADHD Companion

**Powered by Zarvora.** Morrow is an installable, responsive web-app prototype for task capture, focus, study, work planning, and daily routines. The UI keeps the original obsidian-and-lime visual language while adding a lighter first-run setup and more personalized tools.

## Run it

From this folder:

```sh
python3 -m http.server 8766
```

Open `http://localhost:8766`. Serving from localhost or HTTPS enables the PWA shell and browser notification APIs. The manifest includes Focus and Quick Capture shortcuts.

## Interactive preview

- First-run setup asks about a person’s day, goals, and motivation; settings keep the profile editable.
- Home has a private, personalized encouragement line, progress, task capture, and shortcuts to today, tomorrow, learning, and accountability.
- Focus supports 5/2, 15/3, 25/5, 45/10, and 50/10 focus shapes, local session history, a gentle app-only focus lock, locally generated soundscapes, and selectable voices installed on the device. Optional voice cues speak only after the user enables them.
- Daily Lift contains 14 original, caption-first animated ADHD mini-reels, filtered by topic. Reels do not autoplay and include replay, read-aloud, a saved shelf, and practice actions. They are CSS animations, not MP4 files.
- The flexible 30-lesson course includes practical starts, time cues, study loops, work planning, transitions, breaks, sleep routines, and personal reflection. It tracks lessons locally without streaks or grades. Study choices include USMLE and other professional-exam preparation.
- The next-day planner saves up to three priorities as tasks with a light schedule. The day map is based on local tasks, not an external calendar.
- Sleep Rhythm stores chosen wind-down and wake times and can request browser reminders. Reminders work only while this page stays open and visible; they are not reliable alarms.
- Accountability Circle creates a progress summary. A person manually chooses whether to copy, share, email, or text it; Morrow never messages the contact automatically.
- Care & Safety stores an optional trusted contact and clinician phone for user-initiated calls, links to a local care search, and opens Find A Helpline. It is not a crisis service or clinician marketplace.
- Free and Plus screens illustrate an accessible tier strategy. There is no checkout or active subscription. Care visits would be separate.
- The local planning helper makes three small steps. It can copy only the task text a user entered and open ChatGPT for a manual paste. It does not send profile, health, or contact data.
- Existing task, project, medication-reminder, routine, export, backup, accessibility, and watch-preview screens remain available.

## Integration and safety boundaries

This is a single-device PWA prototype, not a production native iOS/Android/watch app. Morrow cannot toggle system Do Not Disturb or block other apps. Its Focus Lock hides Morrow navigation only. OS sleep alarms, background notifications, calendar sync, remote music playback, cloud sync, and wearable haptics require secure platform or service integrations.

HealthKit and Android Health Connect require native app capabilities and explicit health-data permissions. This preview does not read sleep data. Browser sleep notifications appear only while the app is open and visible; use a phone or watch alarm for a dependable wake-up.

ChatGPT Free is a consumer web app, not an embeddable model API. ChatGPT and API billing are separate. A production AI feature needs a secure backend and approved authentication or a user-controlled ChatGPT handoff. Never place an API key in browser code.

Morrow has no psychiatrist directory, appointment booking, diagnosis, crisis triage, or payment processing. Local clinician search and Find A Helpline open external services. Medication labels and personal details are user-entered and stay in this browser’s local storage without encryption; avoid saving sensitive information on a shared device.

## Practical references

- [NHS ADHD strategies and support](https://www.leicspart.nhs.uk/while-you-wait/adhd/strategies-and-support/)
- [NHS Every Mind Matters: tackling your to-do list](https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/tackling-your-to-do-list/)
- [NHS ADHD in adults](https://www.nhs.uk/conditions/adhd-adults/)
- [Find A Helpline](https://findahelpline.com/) — country-selected helpline directory
- [Apple HealthKit permissions](https://developer.apple.com/documentation/healthkit/authorizing-access-to-health-data)
- [Android Health Connect sleep sessions](https://developer.android.com/health-and-fitness/health-connect/features/sleep-sessions)
- [OpenAI ChatGPT and API billing](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform)
- [Spotify Web Playback SDK](https://developer.spotify.com/documentation/web-playback-sdk/)
- [ADHDadultUK video guides](https://www.adhdadult.uk/video-guides/) — linked at source rather than copied into the commercial product.
