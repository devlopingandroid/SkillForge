export type JobTarget = {
  id: string;
  role: string;
  company: string;
  url: string;
  description: string;
  status: "Saved" | "Preparing" | "Applied" | "Interview";
  date: string;
};
export const portals = [
  {
    name: "Internshala",
    domain: "internshala.com",
    url: "https://internshala.com/internships/",
    note: "Internships and early career opportunities",
    color: "#087FA6",
  },
  {
    name: "Wellfound",
    domain: "wellfound.com/jobs",
    url: "https://wellfound.com/jobs",
    note: "Startup roles and remote opportunities",
    color: "#172B4D",
  },
  {
    name: "LinkedIn",
    domain: "linkedin.com/jobs",
    url: "https://www.linkedin.com/jobs/",
    note: "Explore roles across companies",
    color: "#0A66C2",
  },
  {
    name: "Unstop",
    domain: "unstop.com",
    url: "https://unstop.com",
    note: "Internships, jobs and hiring challenges",
    color: "#7252B7",
  },
  {
    name: "Naukri",
    domain: "naukri.com",
    url: "https://www.naukri.com",
    note: "Entry level and experienced roles",
    color: "#3158C8",
  },
];
export function roleSkills(role: string) {
  if (/front|react|web design/i.test(role))
    return ["JavaScript", "TypeScript", "React", "HTML", "CSS"];
  if (/data|machine learning|\bai\b/i.test(role))
    return ["Python", "SQL", "Pandas", "Machine learning"];
  if (/android|mobile|expo/i.test(role))
    return ["React Native", "TypeScript", "Java", "Kotlin"];
  if (/back|python|java developer/i.test(role))
    return ["Python", "Java", "SQL", "REST", "Git"];
  return ["JavaScript", "Python", "SQL", "Git"];
}
export const skillVocabulary = [
  "react native",
  "react",
  "typescript",
  "javascript",
  "python",
  "java",
  "c++",
  "sql",
  "postgresql",
  "postgres",
  "node.js",
  "node",
  "express",
  "docker",
  "aws",
  "git",
  "html",
  "css",
  "fastapi",
  "django",
  "kotlin",
  "pandas",
  "machine learning",
  "rest",
  "sqlite",
  "expo",
  "mongodb",
  "excel",
  "figma",
  "linux",
  "kubernetes",
  "tensorflow",
  "pytorch",
];
export function extractSkills(text: string) {
  return skillVocabulary.filter((skill) =>
    new RegExp(
      "(^|[^a-z0-9])" +
        skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
        "(?=$|[^a-z0-9])",
      "i",
    ).test(text),
  );
}
export function jobSearch(
  domain: string,
  role: string,
  location: string,
  kind: string,
  skills: string,
) {
  const query = [
    "site:" + domain,
    role.trim(),
    location.trim(),
    kind === "Any" ? "" : kind,
    skills.trim(),
  ]
    .filter(Boolean)
    .join(" ");
  return "https://www.google.com/search?q=" + encodeURIComponent(query);
}
export function safeJobUrl(value: string) {
  if (!value.trim()) return "";
  const url = new URL(value.trim());
  if (url.protocol !== "https:" || url.username || url.password)
    throw Error("Use a public HTTPS job link without login details.");
  return url.toString();
}
