export type Item = {
  id: string;
  skill: string;
  tag: string;
  topic: string;
  hint: string;
  stage: string;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
  company: null;
  timeline: null;
  difficulty: string;
  source: string;
};
export function normalize(raw: unknown): Item[] {
  if (!Array.isArray(raw) || !raw.length)
    throw Error("Expected nonempty sample array");
  const seen = new Set<string>();
  const rows: Item[] = raw.map((r, i) => {
    function fail(): never {
      throw Error("Invalid or duplicate sample row " + (i + 1));
    }
    const clean = (v: unknown) =>
      typeof v === "string" && v.trim() ? v.trim() : fail();
    if (
      !r ||
      r.company !== null ||
      r.timeline !== null ||
      r.source !== "SkillForge original sample v1" ||
      r.difficulty !== "easy" ||
      !Array.isArray(r.options) ||
      r.options.length !== 3
    )
      fail();
    const options: string[] = r.options.map(clean),
      answer = clean(r.answer),
      prompt = clean(r.prompt),
      tag = clean(r.tag),
      skill = clean(r.skill),
      stage = clean(r.stage),
      id = clean(r.id);
    if (
      !["JavaScript", "DSA"].includes(skill) ||
      !["check", "practice", "retest"].includes(stage) ||
      !/^[-a-z0-9]+$/.test(id) ||
      !/^[a-z]+$/.test(tag) ||
      new Set(options.map((x) => x.toLowerCase())).size !== 3 ||
      !options.includes(answer)
    )
      fail();
    for (const key of [
      "id:" + id,
      "text:" + prompt.toLowerCase().replace(/\s+/g, " "),
      tag + ":" + stage,
    ]) {
      if (seen.has(key)) fail();
      seen.add(key);
    }
    return {
      id,
      skill,
      stage,
      tag,
      prompt,
      answer,
      options,
      topic: clean(r.topic),
      hint: clean(r.hint),
      explanation: clean(r.explanation),
      company: null,
      timeline: null,
      difficulty: r.difficulty,
      source: r.source,
    };
  });
  for (const q of rows)
    if (
      rows.filter(
        (x) =>
          x.tag === q.tag &&
          x.skill === q.skill &&
          x.topic === q.topic &&
          x.hint === q.hint,
      ).length !== 3
    )
      throw Error("Incomplete or inconsistent concept " + q.tag);
  return rows;
}
