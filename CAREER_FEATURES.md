# Career preparation and resume rating

Android artifact: `../outputs/SkillForge-career-preview.apk` (28,196,006 bytes). Release assembly and signature v2 verification passed. SHA-256: `9AFA7ED70544BD63869AFB197D59616AB21D279B0079BE3C5B3CA4F335380792`. New native screens have not yet been exercised on the phone; browser checks do not establish native runtime behavior.

The jobs screen starts from the saved preparation role and offers editable location, opportunity type and suggested role keywords. Internshala, Wellfound, LinkedIn, Unstop and Naukri cards offer a clearly labelled Google search scoped to that portal, plus a direct portal link. These are external searches, not an API listing feed. Portal authentication, freshness and eligibility remain on the original site.

Save up to 50 opportunities with role, company, optional HTTPS listing URL and optional description. Statuses are Saved, Preparing, Applied and Interview. Targets persist locally in the existing SQLite preferences store. The resume action passes the target ID to the rater and loads its role and description. Saving a target or changing its status never sends an application.

The resume rater accepts pasted text locally or reuses the existing PDF extraction backend. Version 2 scores contact information (10), projects/experience (20), skills (10), education (10), measurable outcomes (15), action/ownership (10), evidence links (10), and recognized role/JD keywords (15). Each criterion shows its points and improvement advice. A limited, explicit vocabulary detects technical skills with word boundaries. A description with no recognized skills earns zero keyword points and explains why. The score is a heuristic content checklist, not an ATS simulation, factual verification, AI evaluation or hiring prediction.

Review history retains extracted skills, scores and checklist results, not raw resume text. Job descriptions are stored with saved targets. This device data currently shares the existing local preferences store across account sessions. Existing older review entries continue to display.

Validation: nine Node tests cover learning, authentication helpers, keyword boundaries, score accounting and safe URLs. TypeScript and Expo lint passed. The existing company/resume/interview browser journey and the new job-target-to-resume journey are checked separately. Native runtime validation must be reported separately from APK assembly.
