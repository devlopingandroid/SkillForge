import { extractSkills, roleSkills } from "./career.ts";
export function rateResume(text: string, role: string, description = "") {
  if (text.trim().length < 100)
    throw Error("Add at least 100 characters of readable resume content.");
  if (text.length > 50000 || description.length > 15000)
    throw Error(
      "Use a resume up to 50,000 characters and a job description up to 15,000.",
    );
  const skills = extractSkills(text);
  const required = description.trim()
    ? extractSkills(description)
    : roleSkills(role).map((s) => s.toLowerCase());
  const matched = required.filter((s) => skills.includes(s));
  const missing = required.filter((s) => !skills.includes(s));
  const criteria = [
    {
      label: "Contact details",
      weight: 10,
      pass: /[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(text),
      tip: "Add a professional email address.",
    },
    {
      label: "Projects or experience",
      weight: 20,
      pass: /\b(projects?|experience)\b/i.test(text),
      tip: "Add a Projects or Experience section describing your own work.",
    },
    {
      label: "Skills section",
      weight: 10,
      pass: /\bskills\b/i.test(text) && skills.length > 0,
      tip: "Include a Skills section with relevant tools you can demonstrate.",
    },
    {
      label: "Education",
      weight: 10,
      pass: /\beducation\b/i.test(text),
      tip: "Include your qualification, institution and graduation date.",
    },
    {
      label: "Measurable impact",
      weight: 15,
      pass: /\d+(?:\.\d+)?\s*(%|users?\b|seconds?\b|ms\b|requests?\b|records?\b|tests?\b)/i.test(
        text,
      ),
      tip: "Include verified numbers: data processed, users served or performance measured.",
    },
    {
      label: "Ownership and action",
      weight: 10,
      pass: /\b(built|implemented|developed|designed|optimized|automated|deployed|led|created|improved)\b/i.test(
        text,
      ),
      tip: "Explain your contribution using action verbs such as built or implemented.",
    },
    {
      label: "Evidence links",
      weight: 10,
      pass: /https?:\/\/|github\.com|linkedin\.com/i.test(text),
      tip: "Include a relevant portfolio, repository or LinkedIn link.",
    },
  ];
  const fit = required.length
    ? Math.round((matched.length / required.length) * 15)
    : 0;
  const checks = criteria.map((c) => ({ ...c, points: c.pass ? c.weight : 0 }));
  const score = checks.reduce((n, c) => n + c.points, 0) + fit;
  return {
    version: 2,
    score,
    role: role.trim() || "Software developer",
    skills,
    checks,
    target: description.trim()
      ? "Job description keywords"
      : "Suggested role keywords",
    matched,
    missing,
    keywordPoints: fit,
    keywordAvailable: required.length > 0,
    verdict:
      score >= 80
        ? "Strong content foundation"
        : score >= 55
          ? "Good start, with clear improvements"
          : "Build out your evidence",
  };
}
export function reviewResume(text: string) {
  if (!text.trim())
    throw Error("Paste readable resume text or choose a text-based PDF.");
  const skills = [
    "react",
    "react native",
    "typescript",
    "javascript",
    "python",
    "java",
    "c++",
    "sql",
    "postgres",
    "node",
    "express",
    "docker",
    "aws",
  ].filter((s) =>
    new RegExp(
      "(^|[^a-z0-9])" +
        s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
        "(?=$|[^a-z0-9])",
      "i",
    ).test(text),
  );
  const checks = [
    {
      label: "Projects or experience section",
      pass: /\b(projects?|experience)\b/i.test(text),
      tip: "Describe your own contributions in a Projects or Experience section.",
    },
    {
      label: "Skills section",
      pass: /\bskills\b/i.test(text),
      tip: "Add a named Skills section with tools you can demonstrate.",
    },
    {
      label: "Education section",
      pass: /\beducation\b/i.test(text),
      tip: "Include your Education section.",
    },
    {
      label: "Quantified outcomes",
      pass: /\d+(?:\.\d+)?\s*(%|users?\b|seconds?\b|ms\b)/i.test(text),
      tip: "Where accurate, quantify outcomes or performance improvements.",
    },
    {
      label: "Technical tools",
      pass: skills.length > 0,
      tip: "State the technologies used in your projects.",
    },
  ];
  return { score: checks.filter((c) => c.pass).length * 20, skills, checks };
}
