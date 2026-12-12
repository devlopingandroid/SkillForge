import test from "node:test";
import assert from "node:assert/strict";
import {
  extractSkills,
  jobSearch,
  safeJobUrl,
  roleSkills,
} from "../src/career.ts";
import { rateResume } from "../src/resume-review.ts";
test("job queries encode input and saved links reject unsafe schemes and credentials", () => {
  const q = new URL(
    jobSearch(
      "internshala.com",
      "Frontend & React",
      "Remote",
      "Internship",
      "TypeScript",
    ),
  );
  assert.match(
    q.searchParams.get("q"),
    /site:internshala.com Frontend & React Remote Internship TypeScript/,
  );
  for (const url of [
    "javascript:alert(1)",
    "http://example.com",
    "https://user:pass@example.com",
  ])
    assert.throws(() => safeJobUrl(url));
  assert.equal(
    safeJobUrl("https://wellfound.com/jobs"),
    "https://wellfound.com/jobs",
  );
  assert.ok(roleSkills("Frontend developer").includes("React"));
});
test("resume rating distinguishes keywords, exposes missing skills and limits inputs", () => {
  assert.ok(!extractSkills("JavaScript").includes("java"));
  assert.ok(extractSkills("C++ and Node.js").includes("c++"));
  const text =
    "Education Skills Projects Experience email@example.com https://github.com/demo Built a React JavaScript app that processed 200 records and improved latency 20%.";
  const r = rateResume(
    text,
    "Frontend developer",
    "React JavaScript TypeScript",
  );
  assert.equal(r.score, 95);
  assert.deepEqual(r.missing, ["typescript"]);
  assert.equal(r.keywordPoints, 10);
  assert.equal(
    r.checks.reduce((n, c) => n + c.points, 0) + r.keywordPoints,
    r.score,
  );
  assert.deepEqual(
    rateResume(text, "Frontend developer", "React JavaScript TypeScript"),
    r,
  );
  assert.equal(
    rateResume(text, "Frontend developer", "Team player").keywordAvailable,
    false,
  );
  assert.throws(() => rateResume("tiny", "Developer"));
  assert.throws(() => rateResume(text, "Developer", "a".repeat(15001)));
});
