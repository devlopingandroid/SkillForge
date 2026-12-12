import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { normalize } from "../src/catalog.ts";
import * as l from "../src/learning.ts";
import raw from "../data/sample.json" with { type: "json" };
import data from "../data/catalog.json" with { type: "json" };
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
function open(file) {
  const db = new DatabaseSync(file);
  return {
    close: () => db.close(),
    execAsync: async (sql) => db.exec(sql),
    runAsync: async (sql, ...args) => ({
      lastInsertRowId: db.prepare(sql).run(...args).lastInsertRowid,
    }),
    getAllAsync: async (sql, ...args) => db.prepare(sql).all(...args),
    withTransactionAsync: async (fn) => {
      db.exec("BEGIN");
      try {
        await fn();
        db.exec("COMMIT");
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    },
  };
}
test("sample import and rejection", () => {
  assert.deepEqual(normalize(raw), data);
  for (const v of [
    [],
    [...raw, raw[0]],
    raw.slice(1),
    [{}],
    ...[
      "company",
      "timeline",
      "difficulty",
      "answer",
      "source",
      "stage",
      "options",
      "prompt",
      "topic",
      "explanation",
    ].map((k) => [{ ...raw[0], [k]: "" }, ...raw.slice(1)]),
  ])
    assert.throws(() => normalize(v));
});
test("scores, priorities and deadlines", () => {
  assert.equal(l.score([{ correct: 1 }, { correct: 0 }]), 1);
  assert.deepEqual(
    l.recommend(data, ["scope"]).map((x) => x.id),
    ["scope-1"],
  );
  assert.equal(l.dueAt(0, true), 259200000);
  assert.equal(l.dueAt(1, false), 86400001);
});
test("migrations, recovery, targeted review and unseen retest", async () => {
  const file = mkdtempSync(tmpdir() + "/forge-") + "/test.db";
  let db = open(file);
  await l.init(db, data);
  await l.begin(db, "JavaScript");
  const submit = async (stage, wrong = false) => {
    const s = await l.load(db),
      q = s.pending(stage)[0];
    await l.answer(
      db,
      s.id,
      stage,
      q.id,
      wrong ? q.options.find((x) => x !== q.answer) : q.answer,
      100,
    );
  };
  await submit("check", true);
  db.close();
  db = open(file);
  await l.init(db, data);
  assert.equal((await l.load(db)).pending("check").length, 1);
  await submit("check");
  let s = await l.load(db);
  assert.deepEqual(s.missed, ["references"]);
  assert.equal(s.lists.practice.length, 1);
  await submit("practice");
  await assert.rejects(submit("retest"));
  await submit("review");
  s = await l.load(db);
  assert.equal(s.reviews[0].completed, 100);
  assert.equal(s.repeated, false);
  await submit("retest");
  await submit("retest");
  await l.restart(db);
  assert.equal((await l.load(db)).repeated, true);
  await l.begin(db, "DSA");
  assert.equal((await l.load(db)).responses("check").length, 0);
  db.close();
});
