# Morrow v2 implementation report

## What changed

Morrow is now a responsive, installable, local-first focus companion branded **Morrow · Focus & ADHD Companion · Powered by Zarvora**. The supplied image is stored as a review reference at `docs/screens/reference-before.jpeg`; it is not used in the application.

The rebuild adds a four-step personalized setup, task capture and planning, Today/Tomorrow outlines, project and task views, focus timers and selectable built-in soundscapes, an app atmosphere that starts with a focus session, device voice cues, a 30-lesson learning path, 14 short Daily Lift lessons, sleep and medication reminders, routines, privacy controls, accountability sharing, care and safety contacts, backup/import, and a watch concept screen. All existing prototype areas are retained in the compatibility runtime.

## Verification

The following commands were run locally on the final code. The Lighthouse LCP target is variable under Lighthouse's simulated mobile throttling and is not consistently met.

| Check                         | Command                   | Result                                                                                                                                                                                                                                                                   |
| ----------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Unit suite                    | `pnpm test`               | 5 files, 14 tests passed                                                                                                                                                                                                                                                 |
| Lint                          | `pnpm lint`               | Passed                                                                                                                                                                                                                                                                   |
| Formatting                    | `pnpm format:check`       | Passed                                                                                                                                                                                                                                                                   |
| Production build              | `pnpm build`              | Passed; 22 local assets in the offline shell                                                                                                                                                                                                                             |
| Chromium and WebKit journeys  | `pnpm e2e --workers=2`    | 35 passed, 5 skipped by design across desktop and phone projects                                                                                                                                                                                                         |
| Accessibility                 | Included in the E2E suite | axe found no serious or critical issues on the audited routes across dark, light, and low-stimulation themes                                                                                                                                                             |
| Security and privacy journeys | Included in the E2E suite | Migration, unsafe user text, CSP, third-party requests, vault, export/import, and offline reload checks passed                                                                                                                                                           |
| Screen captures               | `pnpm screenshots`        | 174 production screen states captured: 28 screens plus Quick Capture, 3 themes, desktop and phone                                                                                                                                                                        |
| Mobile Lighthouse             | `pnpm lighthouse`         | Scores ranged 99–100 Performance, 100 Accessibility, 100 Best Practices, and 100 SEO. Final run: 99 / 100 / 100 / 100, LCP 1,936 ms. Two runs on the final loading configuration measured 1,772 ms and 1,936 ms; therefore the required `< 1.8 s` LCP is not stable yet. |

The GitHub Actions workflow is included but has not run because the branch could not be pushed. The local HTTPS remote has no configured Git credential, and the connected GitHub tool returned “Repository not found” for the configured `yw4vb9t9w5-commits/adhd-app` owner/repository.

The Vite entry is about 8.4 KB gzipped; the separately loaded compatibility runtime is about 40 KB gzipped, below the 120 KB first-load JavaScript budget together. Lighthouse output is generated at `work/lighthouse-mobile.json` and is not committed.

## Architecture and migration boundary

Core storage, migration, encryption, state helpers, security helpers, SVG icons, delegated actions, and timing/planner logic live under `src/`. Existing screens remain in `src/features/legacy-app/` and are concatenated into `public/js/morrow-app.js` at build time. The render bridge converts legacy event attributes into delegated actions and sanitizes markup before insertion; it does not patch another screen's DOM after rendering. Some legacy screens still use Unicode decorative/action glyphs, and the source is not yet split into an independently owned module for every feature. These are the main maintainability and visual consistency items to address in a later migration.

Storage migrates the old `zarvora-v1`, `zarvora-*`, and `zarvora:*` values to versioned `morrow:v2:*` domains after writing a recovery copy. Unit and browser fixtures verify the migration path. Optional medication/contact encryption uses WebCrypto AES-GCM with PBKDF2 at 310,000 iterations. A forgotten passcode cannot be recovered.

## Product boundaries and safety

- Morrow is an educational planning tool, not a medical device, diagnostic tool, treatment, or crisis response service.
- Medication labels and times are user-entered reminders only; clinician instructions come first. Morrow does not suggest medicines, doses, or schedules.
- Emergency and helpline actions are user initiated. Morrow does not send information to contacts automatically.
- Data stays in this browser unless the user explicitly shares, copies, exports, or follows an external link. The app has no account, analytics, cloud sync, live ChatGPT API, or API key.
- Focus soundscapes are generated locally. Music-app links open provider searches; Morrow does not control playback or OAuth sessions.
- Browser reminders work only while the app is open and visible. Reliable alarms, system Do Not Disturb, app blocking, and HealthKit / Health Connect access need native integrations.
- The watch screen is a concept preview; there is no Apple Watch or Wear OS app.
- Free and Plus are product previews only; no payment, subscription, or psychiatrist marketplace is wired up.

## Open product decisions

- Confirm the production name, public domain, support contact, privacy notice, and hosting.
- Decide whether to fund native iOS, Android, and watch apps with platform-approved health and music integrations.
- Finalize any Free/Plus split and price only after privacy, accessibility, and safety review.
- Decide whether a secure server-side AI handoff or user-owned provider connection is appropriate.
- Continue replacing the compatibility runtime with feature-owned modules and stabilize Lighthouse LCP below 1.8 s on repeated mobile runs.
