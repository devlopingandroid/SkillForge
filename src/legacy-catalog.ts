export interface CodingQuestion {
  id: string;
  title: string;
  link: string;
  difficulty: string;
  companies: string[];
  timelines: string[];
  associations: { company: string; timeline: string }[];
  source: string;
  topics: string[];
}
export function normalizeLegacy(raw: unknown) {
  if (!Array.isArray(raw))
    throw Error("Expected compiled company metadata array");
  const map = new Map<string, CodingQuestion>();
  let rejected = 0;
  for (const row of raw) {
    try {
      const url = new URL(String(row.link).trim());
      if (
        url.protocol !== "https:" ||
        url.hostname !== "leetcode.com" ||
        url.username ||
        url.password ||
        !/^\/problems\/[a-z0-9-]+\/?$/.test(url.pathname)
      )
        throw Error();
      if (
        typeof row.title !== "string" ||
        !row.title.trim() ||
        typeof row.company !== "string" ||
        !row.company.trim() ||
        !["All Time", "6 Months", "1 Year", "2 Years"].includes(row.timeline) ||
        !["Easy", "Medium", "Hard", "Unknown"].includes(row.difficulty)
      )
        throw Error();
      const id = url.pathname.split("/")[2],
        company = row.company.trim(),
        timeline = row.timeline;
      let q = map.get(id);
      if (!q) {
        q = {
          id,
          title: row.title.trim(),
          link: "https://leetcode.com/problems/" + id + "/",
          difficulty: row.difficulty,
          companies: [],
          timelines: [],
          associations: [],
          source: "SkillForgeData / final-data/production-data.json",
          topics: [],
        };
        map.set(id, q);
      }
      if (q.difficulty !== row.difficulty) q.difficulty = "Unknown";
      if (
        !q.associations.some(
          (a) => a.company === company && a.timeline === timeline,
        )
      )
        q.associations.push({ company, timeline });
      if (!q.companies.includes(company)) q.companies.push(company);
      if (!q.timelines.includes(timeline)) q.timelines.push(timeline);
    } catch {
      rejected++;
    }
  }
  return {
    questions: [...map.values()].sort((a, b) => a.title.localeCompare(b.title)),
    rejected,
    sourceRows: raw.length,
  };
}
export function filterCoding(
  items: CodingQuestion[],
  search = "",
  company = "",
  difficulty = "",
  timeline = "",
) {
  return items.filter(
    (q) =>
      (q.title + " " + q.id).toLowerCase().includes(search.toLowerCase()) &&
      (!difficulty || q.difficulty === difficulty) &&
      q.associations.some(
        (a) =>
          (!company || a.company === company) &&
          (!timeline || a.timeline === timeline),
      ),
  );
}
