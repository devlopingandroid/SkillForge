# Existing SkillForge feature restoration

The existing application at D:/work/education/SkillForge/app was inspected for its dashboard, explore library, profile, resume and interview workflows.

| Existing capability | Fresh app route | Current behavior |
| --- | --- | --- |
| Preparation dashboard | /home | Goal, company, DSA totals, learning continuation and tools |
| Company question explorer | /dsa and /explore | Search, exact company, difficulty, source timeline, solved/bookmarked filters and load more |
| Dedicated company preparation | /companies and /company | Company search, solved progress, saved target and next questions by reported level/time |
| Question detail | /coding-question | Source link, metadata, solved and bookmark actions |
| Saved problems | /bookmarks | Persisted device bookmarks |
| Resume review | /resume | PDF extraction, pasted text, five deterministic content checks, extracted skills and history |
| Mock interview | /interview | Six roles, difficulty selection, ten sample prompts, MCQ/coding/debugging/technical/behavioral response UI, timer, drafts, history, optional AI question generation and evaluation |
| Roadmap | /plan and /roadmap | Preparation sequence with company practice, assessment, revision and opportunities |
| Progress | /progress | Coding solved count, bookmarks, solve-date streak and diagnostic results |
| Account | /login /signup /account | Existing custom Python account service |
| Profile | /profile /onboarding | Persisted target role/company, time, deadline and reported level |
| Additional learning pilot | /assessment | Existing offline diagnostic → practice → revision → retest preserved |

The bottom navigation now exposes Home, DSA, Companies, Tools and Progress. Prior Jobs and Community screens remain directly available. No further new feature expansion is planned until existing preparation workflows are stable.

## Dataset

scripts/import-legacy.mjs reads the existing production export. It validates metadata, trims URLs, canonicalizes LeetCode slugs and merges company/time associations while retaining their pairs. The current import has 1,741 canonical problems from 23,297 association rows and no rejected association records. This is lower than the prior 2,705 raw URL strings because variants collapse.

The import remains a historical, unverified catalog. It inherits missing topic metadata, company quality issues and source freshness limitations. Source attribution is recorded on the question detail. Source repository licenses need review before public redistribution. No copied statements or fabricated solutions are shown.

## Operational limits

Core coding tracking, company planning, sample interviews and text resume checks work locally. PDF extraction sends a selected document to the Python backend. Live Gemini generation/evaluation needs backend GEMINI_API_KEY and GEMINI_MODEL and an authenticated account. No keys were available for a live provider check.

Interview sample questions are a fixed cross-role practice bank. Role/difficulty-specific generation requires Gemini. Feedback concerns written content only. Resume scores represent five content checks and do not establish ATS success. Streak is derived only from recorded solve dates.

Device progress remains shared on the device and is not synced to accounts. Native installation/device flows remain unverified. PostgreSQL deployment and email recovery remain pending.

