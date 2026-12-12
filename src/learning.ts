import type { Item } from "./catalog";
import type { SQLiteDatabase } from "expo-sqlite";
export type DB = Pick<
  SQLiteDatabase,
  "execAsync" | "getAllAsync" | "runAsync" | "withTransactionAsync"
>;
const schema = [
  `CREATE TABLE questions(id TEXT PRIMARY KEY, body TEXT NOT NULL);
CREATE TABLE sessions(id INTEGER PRIMARY KEY,skill TEXT NOT NULL, started INTEGER NOT NULL);
CREATE TABLE goal(id INTEGER PRIMARY KEY CHECK(id=1),session INTEGER REFERENCES sessions);
CREATE TABLE answers(session INTEGER REFERENCES sessions,stage TEXT,q TEXT REFERENCES questions,choice TEXT,correct INTEGER,at INTEGER,PRIMARY KEY(session,stage,q));
CREATE TABLE mistakes(session INTEGER,tag TEXT,PRIMARY KEY(session,tag));
CREATE TABLE practice(session INTEGER,q TEXT REFERENCES questions,choice TEXT,correct INTEGER,at INTEGER,PRIMARY KEY(session,q));
CREATE TABLE revision(session INTEGER,q TEXT,due INTEGER,completed INTEGER,PRIMARY KEY(session,q),FOREIGN KEY(session,q) REFERENCES practice(session,q));`,
  `CREATE INDEX due_dates ON revision(completed,due);
CREATE INDEX history ON sessions(skill,id);
CREATE INDEX used_questions ON answers(q);`,
  `CREATE TABLE preferences(key TEXT PRIMARY KEY,value TEXT NOT NULL);`,
];
export async function init(db: DB, items: Item[]) {
  await db.execAsync("PRAGMA foreign_keys=ON");
  await db.withTransactionAsync(async () => {
    const [{ user_version: v }] = await db.getAllAsync<{
      user_version: number;
    }>("PRAGMA user_version");
    if (v > schema.length) throw Error("Please update SkillForge");
    for (let i = v; i < schema.length; i++)
      await db.execAsync(schema[i] + "PRAGMA user_version=" + (i + 1));
    for (const item of items)
      await db.runAsync(
        "INSERT OR IGNORE INTO questions VALUES(?,?)",
        item.id,
        JSON.stringify(item),
      );
  });
}
export async function begin(db: DB, skill: string) {
  await db.withTransactionAsync(async () => {
    const saved = await db.getAllAsync<{ id: number }>(
      "SELECT id FROM sessions WHERE skill=? ORDER BY id DESC LIMIT 1",
      skill,
    );
    const id =
      saved[0]?.id ??
      (
        await db.runAsync(
          "INSERT INTO sessions(skill,started) VALUES(?,?)",
          skill,
          Date.now(),
        )
      ).lastInsertRowId;
    await db.runAsync("INSERT OR REPLACE INTO goal VALUES(1,?)", id);
  });
}
type Attempt = { stage: string; q: string; choice: string; correct: number };
type Review = { q: string; due: number; completed: number | null };
export const score = (rows: Attempt[]) => rows.filter((r) => r.correct).length;
export const dueAt = (at: number, correct: boolean) =>
  at + (correct ? 3 : 1) * 86400000;
export function recommend(items: Item[], missed: string[]) {
  return items.filter(
    (q) => q.stage === "practice" && (!missed.length || missed.includes(q.tag)),
  );
}
export async function load(db: DB) {
  const all = (
    await db.getAllAsync<{ body: string }>(
      "SELECT body FROM questions ORDER BY rowid",
    )
  ).map((x) => JSON.parse(x.body) as Item);
  const skills = Array.from(new Set(all.map((x) => x.skill)));
  const [current] = await db.getAllAsync<{ id: number; skill: string }>(
    "SELECT s.* FROM sessions s JOIN goal g ON s.id=g.session",
  );
  const id = current?.id ?? 0,
    skill = current?.skill;
  const items = all.filter((x) => x.skill === skill);
  const attempts = await db.getAllAsync<Attempt>(
    "SELECT stage,q,choice,correct FROM answers WHERE session=? UNION ALL SELECT 'practice',q,choice,correct FROM practice WHERE session=?",
    id,
    id,
  );
  const missed = (
    await db.getAllAsync<{ tag: string }>(
      "SELECT tag FROM mistakes WHERE session=?",
      id,
    )
  ).map((x) => x.tag);
  const reviews = await db.getAllAsync<Review>(
    "SELECT * FROM revision WHERE session=? ORDER BY due",
    id,
  );
  const check = items.filter((x) => x.stage === "check");
  const practice = recommend(items, missed);
  const review = reviews.map((r) => items.find((x) => x.id === r.q)!);
  const used = new Set(
    (
      await db.getAllAsync<{ q: string }>(
        "SELECT DISTINCT q FROM answers WHERE session<>?",
        id,
      )
    ).map((x) => x.q),
  );
  const retest = items
    .filter((x) => x.stage === "retest")
    .sort((a, b) => Number(used.has(a.id)) - Number(used.has(b.id)));
  const lists = { check, practice, review, retest };
  const responses = (stage: string) =>
    attempts.filter((x) => x.stage === stage);
  const pending = (stage: keyof typeof lists) =>
    lists[stage].filter((x) => !responses(stage).some((a) => a.q === x.id));
  return {
    id,
    skill,
    skills,
    items,
    lists,
    missed,
    reviews,
    responses,
    pending,
    repeated: retest.some((x) => used.has(x.id)),
  };
}
export type State = Awaited<ReturnType<typeof load>>;
export type Stage = keyof State["lists"];
export async function answer(
  db: DB,
  id: number,
  stage: Stage,
  key: string,
  choice: string,
  at = Date.now(),
) {
  await db.withTransactionAsync(async () => {
    const s = await load(db);
    const item = s.pending(stage)[0];
    if (
      !id ||
      s.id !== id ||
      !item ||
      item.id !== key ||
      !item.options.includes(choice) ||
      (stage !== "check" && s.pending("check").length) ||
      (stage === "retest" &&
        (s.pending("practice").length || s.pending("review").length))
    )
      throw Error("Please reopen the current activity.");
    const ok = choice === item.answer;
    if (stage === "practice") {
      await db.runAsync(
        "INSERT INTO practice VALUES(?,?,?,?,?)",
        id,
        key,
        choice,
        +ok,
        at,
      );
      await db.runAsync(
        "INSERT INTO revision VALUES(?,?,?,NULL)",
        id,
        key,
        dueAt(at, ok),
      );
    } else {
      await db.runAsync(
        "INSERT INTO answers VALUES(?,?,?,?,?,?)",
        id,
        stage,
        key,
        choice,
        +ok,
        at,
      );
      if (stage === "check" && !ok)
        await db.runAsync("INSERT INTO mistakes VALUES(?,?)", id, item.tag);
      if (stage === "review")
        await db.runAsync(
          "UPDATE revision SET completed=? WHERE session=? AND q=?",
          at,
          id,
          key,
        );
    }
  });
}
export async function restart(db: DB) {
  await db.withTransactionAsync(async () => {
    const s = await load(db);
    if (!s.id || s.pending("retest").length)
      throw Error("Finish this round first");
    const row = await db.runAsync(
      "INSERT INTO sessions(skill,started) VALUES(?,?)",
      s.skill,
      Date.now(),
    );
    await db.runAsync("UPDATE goal SET session=?", row.lastInsertRowId);
  });
}
