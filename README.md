# SkillForge

Jobs and internships now use your saved target role for portal searches and include a local application tracker. Resume rater compares content with a target role or saved job description and explains the score and missing recognized skills. See CAREER_FEATURES.md. The current Android artifact is ../outputs/SkillForge-career-preview.apk; install this build to use the new career features. External searches open the original portals; there is no live job-listing API feed.

For the native Android application, use MOBILE_BUILD.md and
scripts/build-android.ps1. The mobile build includes a branded launcher icon,
offline SQLite progress, secure session storage and configurable backend
connection settings. APK assembly and device testing are separate checks.

The interface now uses responsive desktop navigation, a mobile bottom bar and
shared typography, button, form and surface tokens. See UI_UX_AUDIT.md for the
route audit, design changes, test coverage and remaining release dependencies.
Run npm run e2e for the full functional and responsive browser suite. The suite
requires the local Python backend on port 8000 and a built dist directory.
Keep port 8174 free so Playwright can start the preview server.

The existing preparation toolkit has been restored in the fresh application.
Open Home, DSA, Companies, Tools and Progress from the bottom navigation.
See FEATURE_PARITY.md for the old-to-new screen mapping and current limitations.
Import the existing coding catalog with node scripts/import-legacy.mjs.
The bundled catalog contains 1,741 canonical links from 23,297 company/time rows.
Source statements and solutions remain on LeetCode.

Resume PDF extraction uses the local Python server. Review history, coding solved/
bookmark state and interview history persist locally. For optional interview
generation/evaluation, configure GEMINI_API_KEY and GEMINI_MODEL on the server
and log into the app. No provider secret belongs in Expo configuration.
Run backend tests after installing backend/requirements-dev.txt.

Custom authentication now lives in backend/app.py. Read backend/README.md for
Python installation, running the API and PostgreSQL configuration. Start the
API on port 8000 before browser auth tests. Authentication sends credentials
to this backend and supports real signup, login, seven-day sessions and logout.
Email verification/reset delivery and account learning sync remain pending.

Android-first Expo SDK 58 pilot. Choose JavaScript or DSA, answer two questions, practice missed concepts, review and retest. The app reads bundled material and local SQLite only. No account, telemetry or network permissions are needed by the learning logic.

## Run

Use Node 26, npm, JDK 17 and Android SDK with a running emulator or USB debugging device visible in adb devices. From this folder run

    npm ci --legacy-peer-deps
    npm run import
    npx expo run:android --variant release

Use a standalone release for airplane mode. Development via npm start requires Metro. For a local web preview run

    npx expo export --platform web
    node scripts/serve.cjs

Open http://127.0.0.1:8174 in Chrome. The server supplies isolation headers for SQLite WASM. Web preview needs the server for reload. Browser storage is origin specific. Clearing app data removes progress.

## Verification commands

    npm test
    npx tsc --noEmit
    npm run lint
    npx expo export --platform web
    npm run e2e
    maestro test .maestro/learning.yaml

Stop the preview server before e2e. Playwright starts its own on 8174 and uses installed Chrome. Node tests use node:sqlite through an adapter, including reopening a file, and mock provider failures. Maestro requires its CLI and the installed Android app. Run on a disposable test profile because the flow clears app data. Switch to airplane mode before running it.

## Structure and rules

src/app uses Expo Router view parameters, src/ui.tsx contains shared controls. src/store.ts opens expo-sqlite. src/learning.ts applies ordered PRAGMA user_version migrations in a transaction. Append migrations, keep previous versions intact. The newest session for each skill resumes when selected. Answers commit immediately on submission. Unsubmitted choices are temporary.

Each exact matching answer earns one point. Each wrong check flags the question concept as a possible mix-up. Practice includes each missed tag once in catalog order, or both for a perfect check. A submitted practice counts as completed and schedules one review in 24 hours if missed or 72 hours if correct, measured by device time. Review early consumes that review. Return to Home to see due dates for the selected skill. No push notifications. The retest uses separate items and warns on later rounds. Repeating starts a new session and retains prior evidence. A single correct retest is limited evidence.

## Import and review

npm run import reads data/sample.json. npm run import -- path/to/file.json accepts the same format and replaces data/catalog.json after validation. Rebuild to ship changes. This pilot seeds immutable IDs on launch. For catalog replacements migrate existing attempts and retire old content explicitly or start a fresh test installation.

Only original sample v1 JSON arrays are supported. See src/catalog.ts. Trim text, require stable lowercase IDs, one check/practice/retest per tag with consistent skill, topic and hint, three distinct options, matching answer, explanation, easy difficulty, explicit sample source and null company/timeline. ID and stage identify the source row. Invalid records abort the entire import. Review answer keys and hints before adding content. The original items cover shared object mutation, inner let bindings, zero-based indices and LIFO order. No independent teacher review or company attribution.

The legacy SkillForgeData folder outside this project is excluded. Folder-based numbered CSVs need parent company and numbered window mapping. Slug-folder CSVs need parent slug and window filename mapping. Flat company_window exports need suffix parsing. The 2022 company files and aggregate matrices require separate readers. Markdown notes and compiled link metadata lack graded items. None qualify for this importer.

## Optional Worker

worker/index.mjs is isolated from the app. GET /health reports configuration only. POST /coach accepts a tag from references, scope, indices or stack. Configure a Cloudflare rate limit binding LIMITER, MODEL and a server-only GEMINI_KEY secret before use. Only the mapped topic goes to Gemini. Responses include an AI accuracy notice. Show it alongside the saved lesson if connecting a UI. Missing configuration, timeout or quota leaves local practice available. No live provider required.

POST /sync intentionally returns 503. Future design uses authenticated identities and Hyperdrive to external PostgreSQL over TLS. Append immutable events with device UUIDs in a SQLite outbox in the same transaction as answers. Retry with capped exponential backoff and jitter, acknowledge only after commit, enforce unique owner/event IDs and merge distinct attempts. Use revision numbers for goal conflicts and prompt on divergent edits. No cloud writes or sync client in this pilot.

## Optional student walkthrough

- Can the learner reach practice unaided?
- Can they explain why the app picked that concept?
- Can they find progress and the next review time?
- After closing and reopening offline, can they finish review and retest?

Ask for optional verbal feedback. Record only anonymous counts with permission.


## Expanded product screens

Welcome, login, signup, password recovery, onboarding, Home, plan, practice library, question study, assessment/results, progress, revision, coach, jobs, community drafts, guidelines, profile and settings are routed screens. Goal and private draft persist in migration 3. Authentication uses the custom Python backend. Recovery email delivery, Gemini chat and public community posting remain unavailable. Jobs opens a Google site-filtered search. The plan is a preparation checklist.

Playwright covers expanded pages, account creation/login/logout, goal saving and draft reload alongside the complete learning loop. Maestro flow is updated but has not run on a device.
