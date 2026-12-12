import test from "node:test";
import assert from "node:assert/strict";
import { normalizeLegacy, filterCoding } from "../src/legacy-catalog.ts";
import { reviewResume } from "../src/resume-review.ts";
const base = {
  title: "Two Sum",
  link: " https://leetcode.com/problems/two-sum/ ",
  company: "Amazon",
  timeline: "All Time",
  difficulty: "Easy",
};
test("legacy catalog canonicalizes URLs and preserves company-window pairs", () => {
  const r = normalizeLegacy([
    base,
    { ...base, company: "Google", timeline: "6 Months" },
    base,
    { ...base, link: "https://evil.example/problems/two-sum/" },
  ]);
  assert.equal(r.questions.length, 1);
  assert.equal(r.rejected, 1);
  assert.equal(r.questions[0].associations.length, 2);
  assert.equal(
    filterCoding(r.questions, "sum", "Amazon", "", "6 Months").length,
    0,
  );
  assert.equal(
    filterCoding(r.questions, "sum", "Google", "Easy", "6 Months").length,
    1,
  );
});
test("resume checklist is deterministic and skill tokens do not confuse Java and JavaScript", () => {
  const text = "Education Skills Projects JavaScript React reduced latency 20%";
  const r = reviewResume(text);
  assert.equal(r.score, 100);
  assert.ok(!r.skills.includes("java"));
  assert.deepEqual(reviewResume(text), r);
  assert.throws(() => reviewResume(" "));
});
