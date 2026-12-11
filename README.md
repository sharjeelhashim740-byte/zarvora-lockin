# Lockin

**Focus & ADHD Companion**

Lockin is a local-first, responsive PWA prototype for capturing tasks, planning work or study, choosing a focus rhythm, and building routines that fit the day. It uses a calm obsidian-and-lime visual system and keeps the original app’s tasks, projects, timers, learning, safety, and planning tools.

This is a product prototype, not a medical device, native watch app, crisis service, or production subscription. Read [privacy and capability limits](#privacy-safety-and-browser-limits) before using it with sensitive information.

## Run locally

Requirements: Node.js 20.19+ or 22.12+, and pnpm 10+.

```sh
pnpm install
pnpm dev
```

Open the local address Vite prints. Build and preview the production PWA with:

```sh
pnpm build
pnpm preview
```

## Features in this prototype

- Four-step, skippable setup for the kind of day, goal, motivation, screen theme, and focus sound.
- Quick capture, tasks, projects, search, today and tomorrow planning, routines, and a local three-step task planner.
- Focus rhythms (5/2, 15/3, 25/5, 45/10, and 50/10), a task-aware timer, local soundscapes, device voices, a visual atmosphere, app-only Focus Lock, and session history.
- Fourteen original caption-first animated Daily Lift mini-reels, filters, a saved shelf, and a flexible 30-lesson course with exam-study framing.
- Sleep Rhythm, medication reminders, Care & Safety, an Accountability Circle, and user-controlled reports and exports.
- Settings for dark, light, and low-stimulation appearances, reduced motion, quiet/simple modes, text size, and optional private-data encryption.
- Free/Plus concept screens and a clearly labelled watch preview.

## Quality checks

```sh
pnpm lint
pnpm test
pnpm build
pnpm e2e
pnpm lighthouse
pnpm screenshots
```

Playwright covers Chromium and WebKit at 1440 px desktop and 390 px phone sizes. It checks key flows, migration, storage backups, unsafe input, CSP, requests, offline reload, and axe serious/critical findings across the main screens and three themes. `pnpm screenshots` writes desktop and phone captures for each screen and theme under `docs/screens/`.

## Architecture map

```text
src/
  core/                 brand, state reducer, storage/migration, escaping, vault encryption
  features/focus/       focus timer calculations
  features/planner/     local plan generation
  features/legacy-app/  compatibility runtime for the preserved screen set
  ui/                   SVG icons, sanitizing render bridge, delegated actions
  main.js               startup, migration, CSP-safe event setup, update prompt
public/                 PWA manifest, generated service worker, fonts, icons, styles
scripts/                legacy bundling, style generation, service worker, audits, screenshots
tests/unit/             isolated storage, security, timer, planner, state, and vault tests
tests/e2e/              Playwright journeys and accessibility checks
```

The screen set is still hosted by a compatibility runtime under `src/features/legacy-app/`. It translates its existing templates before insertion, escapes user text, moves event attributes to a delegated action layer, and maps safe inline style values to generated CSS classes. Feature logic that is already independent lives in small modules. This keeps the preserved screens running while the remaining screen code is migrated incrementally.

## Data, privacy, and migrations

Lockin stores data in `localStorage` under versioned `morrow:v2:*` domain keys. On first launch, the migration reads the former `zarvora-v1` root plus `zarvora-*` and `zarvora:*` keys, writes a recovery copy, writes the new domains, and only then removes the old keys. Corrupt reads and storage failures show a recoverable warning instead of taking down the app.

Data stays in the current browser profile. No account, analytics, tracking pixel, or third-party runtime request is included. Fonts and app assets are self-hosted. Nothing is sent unless the user deliberately shares, copies, exports, or opens an external link. Backups are JSON files and should be kept somewhere private.

Optional private protection encrypts medication labels, a clinician phone, and trusted/accountability contact details with AES-GCM and PBKDF2-SHA-256 (310,000 iterations). It is off by default. A forgotten passphrase cannot be recovered; keep a protected backup before enabling it. Turning on encryption removes the temporary migration copy after encrypted storage succeeds. This is local browser encryption, not a substitute for a managed vault or device security.

## Privacy, safety, and browser limits

- Lockin offers organizational and learning prompts. It does not diagnose, treat, recommend medication, or advise on doses. **Your clinician’s directions come first.**
- Medication and sleep reminders run only while Lockin is open and visible. They are not dependable alarms or background notifications. Use the alarm on your phone or watch for waking.
- Focus Lock hides Lockin navigation only. A browser app cannot block other apps or toggle system Do Not Disturb.
- The built-in soundscapes use the Web Audio API. Music-provider buttons open a search in Spotify, Apple Music, or YouTube Music; direct playback control needs a separately approved integration and sign-in.
- Apple Health and Android Health Connect require a native app and separate health permissions. This prototype reads no health data and has no watch synchronization or haptics.
- The local planner is not a live model. Its optional ChatGPT handoff copies task text for review; ChatGPT Free is a consumer web app, not an embeddable API. There is no API key in the app.
- Sharing is user-initiated. Circle reports can be previewed, copied, or opened in share/email/SMS. Lockin never messages a contact on its own.
- Care screens include user-initiated calls, a local provider search, and Find A Helpline. There is no clinician marketplace, crisis triage, appointment booking, or emergency dispatch. If in immediate danger, contact your local emergency number.
- Free and Plus are preview tiers only. There is no checkout, subscription, or payment processor.

## Learning references

The short tools are editable prompts, not treatment claims. Public health guidance describes external reminders, a single capture place, routines, visible time cues, and smaller task steps as options that some people find useful; fit varies by person. See [NHS ADHD strategies and support](https://www.leicspart.nhs.uk/while-you-wait/adhd/strategies-and-support/), [NHS guidance on adult ADHD](https://www.nhs.uk/conditions/adhd-adults/), and [ADHDadultUK video guides](https://www.adhdadult.uk/video-guides/). Lockin does not copy external videos into the product.

## Hosting (Cloudflare Workers, free)

One Cloudflare Worker (`worker/`, config in `wrangler.toml`) serves the website (`site-dist/`), the app at `/app/`, and the account API. Accounts, referral codes, orders and Pro status live in Cloudflare D1. Sign-in uses Google (OpenID Connect with PKCE). No passwords are stored, and the server checks Google's signature itself.

- Local run: `pnpm build:site`, then `PORT=8787 STATIC_DIR=site-dist DEV_LOGIN=1 pnpm dev:worker`. `DEV_LOGIN` shows a stand-in Google page, on localhost only.
- In Cloudflare's own runtime, locally: `npx wrangler d1 migrations apply zarvora-lockin --local`, then `npx wrangler dev --local`.
- Tests: `pnpm test` runs the Worker against a SQLite stand-in for D1, with a pretend Google that signs real RS256 tokens. Browser tests start the local Worker on port 4174.
- Going live: see [docs/DEPLOY.md](docs/DEPLOY.md). Every deploy needs the founder's OK.
