# SkillForge interface refinement

## Product and audience

SkillForge supports college students preparing for software internships and placements. The primary activities are choosing a goal, practicing coding questions, preparing for a company, reviewing a resume, practicing interviews and revisiting learning evidence.

## Design changes

The existing blue identity is retained with a navy goal panel, neutral canvas, white surfaces and restrained green status badges. Shared tokens cover typography, spacing, fields, buttons, selected states and boundaries.

Desktop has independently scrolling side navigation, a contextual header and wider content grids. Phone and tablet layouts use a compact bottom bar and wrapping controls. Authentication uses a split introduction/form layout on larger screens.

Home connects goals, observed progress, coding practice and tools. DSA search has compact results, clear reset actions, case-insensitive company suggestions and an advanced-filter disclosure. Company cards and the toolkit use responsive grids. Profile, roadmap, saved questions, progress and account screens use the same structure.

## Interaction and accessibility work

- One page H1, secondary headings, a main landmark and navigation landmarks.
- Password visibility, input labels, validation and guarded account/goal submissions.
- Visible keyboard focus, active navigation announcements and expanded filter state.
- Error recovery for unavailable accounts and missing questions/companies.
- Clear concept-search empty results and reset action.
- Interview drafts save automatically and on blur. Settings are locked during a session and timer pauses during pending network work.
- Local resume/interview history empty guidance and clearer PDF/text labels.
- Role validation before external job searches.
- Page-specific titles and descriptions. Personal workspace pages are marked noindex. The local web export is client rendered and is not a server-rendered SEO deployment.
- No new motion added. Web styles respect reduced-motion preferences.
- Placeholder and navigation text meet 4.5:1 against white. Input boundaries use a 3:1 contrast against white. These sampled token checks are not a formal accessibility certification.

## Verification

Automated browser audit covers 34 route/query variants at 390×844, 768×1024 and 1440×1000. It checks page headings, main landmarks, titles, runtime page errors and horizontal control overflow. Screenshots of Home, signup, DSA, company lists, resume and interview screens were reviewed.

Existing browser journeys cover real local signup/login/logout, assessment through retest, company target selection, solved/bookmark persistence, resume review and saved interview drafts/history. Additional interaction checks cover password visibility, validation, advanced filters, external link destinations, keyboard focus, empty search recovery and account-server failure. External destination tests verify URL construction with test interception and do not establish third-party availability.

Node tests cover learning rules, database operations and import/review rules. Python tests cover authentication, PDF extraction and mocked AI contracts. Web and Android exports, TypeScript and lint were run. Native installation, phone keyboards, screen-reader use and Maestro execution were not verified in this environment.

## Remaining release dependencies

The local custom backend uses SQLite. PostgreSQL deployment, production HTTPS/secure cookies, deployed migrations and distributed request quotas remain release work. Email verification/reset delivery is not configured. Live interview generation/evaluation needs backend Gemini credentials and an available model. Conversational coaching has no connected chat API. Public community posting/moderation and per-account learning sync are unavailable.

Device learning progress is currently shared within the installation. Production use with multiple accounts needs data ownership/isolation before rollout. The company dataset retains historical metadata and missing topic tags. A reviewed content bank, data-source permissions and real student pilot feedback remain required product work.

