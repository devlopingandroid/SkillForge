import { useEffect, useState, useRef } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { database } from "../store";
import {
  load,
  answer,
  begin,
  restart,
  score,
  type State,
  type Stage,
  type DB,
} from "../learning";
import { Button, u } from "../ui";
import { Page } from "../platform";
const titles = {
  check: "Skill check",
  practice: "Targeted practice",
  review: "Revision",
  retest: "Retest",
};
const stages = Object.keys(titles) as Stage[];
export default function Home() {
  const { view } = useLocalSearchParams<{ view?: string }>();
  const [s, set] = useState<State>();
  const [choice, pick] = useState("");
  const [error, fail] = useState(false);
  const [busy, wait] = useState(false);
  const lock = useRef(false);
  const [now, tick] = useState(Date.now);
  function go(next = "home") {
    pick("");
    router.setParams({ view: next });
  }
  async function run(action?: (db: DB) => Promise<void>, next?: string) {
    if (lock.current) return;
    lock.current = true;
    wait(true);
    fail(false);
    try {
      const db = await database();
      if (action) await action(db);
      set(await load(db));
      if (next) go(next);
    } catch {
      fail(true);
    } finally {
      wait(false);
      lock.current = false;
    }
  }
  useEffect(() => {
    void database()
      .then(load)
      .then(set)
      .catch(() => fail(true));
    const timer = setInterval(() => tick(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  if (error)
    return (
      <Page>
        <Text style={u.body}>
          Could not open or save your work. Reload your saved progress to
          continue.
        </Text>
        <Button label="Reload" click={() => void run(undefined, "home")} />
      </Page>
    );
  if (!s || busy)
    return (
      <Page>
        <Text style={u.body}>Opening your notebook…</Text>
      </Page>
    );
  if (!s.skills.length)
    return (
      <Page>
        <Text style={u.body}>No questions installed.</Text>
      </Page>
    );
  if (!s.id || view === "skills")
    return (
      <Page home={s.id ? () => go() : undefined}>
        <Text style={u.title}>What would you like to improve?</Text>
        <Text style={u.body}>
          Choose a focus. Start with two questions, then practice the concepts
          that need attention.
        </Text>
        {s.skills.map((skill) => (
          <View key={skill} style={u.card}>
            <Text style={u.label}>
              {skill === "DSA"
                ? "01   /   DATA STRUCTURES"
                : "02   /   LANGUAGE"}
            </Text>
            <Text style={u.heading}>
              {skill === "DSA"
                ? "Array boundaries & stacks"
                : "References & scope"}
            </Text>
            <Button
              label={skill}
              click={() => void run((db) => begin(db, skill), "home")}
            />
          </View>
        ))}
      </Page>
    );
  const active = stages.find((x) => s.pending(x).length);
  const scheduled = s.reviews.filter((r) => !r.completed);
  const due = scheduled.filter((x) => x.due <= now).length;
  const tried = s.responses("practice");
  const summary = (stage: Stage) =>
    score(s.responses(stage)) + " / " + s.lists[stage].length;
  const result =
    view === "results" && !s.pending("check").length
      ? "check"
      : view === "final" && !active
        ? "retest"
        : null;
  if (result)
    return (
      <Page home={() => go()}>
        <Text style={u.label}>
          {titles[result].toUpperCase()} / {s.skill}
        </Text>
        <Text style={u.title}>{summary(result)} correct</Text>
        {result === "retest" && (
          <Text style={u.body}>
            First check · {summary("check")}. This is a small sample.
            {s.repeated ? " Some items were repeated." : ""}
          </Text>
        )}
        {s
          .responses(result)
          .sort((a, b) => a.correct - b.correct)
          .map((a) => {
            const q = s.items.find((x) => x.id === a.q)!;
            return (
              <View key={a.q} style={u.card}>
                <Text style={u.label}>
                  {a.correct
                    ? result === "retest" && s.missed.includes(q.tag)
                      ? "IMPROVED ON RETEST"
                      : "CORRECT"
                    : "POSSIBLE MIX-UP"}
                </Text>
                <Text style={u.heading}>{q.topic}</Text>
                <Text style={u.body}>{q.prompt}</Text>
                <Text style={u.body}>
                  You chose {a.choice} · Answer {q.answer}
                </Text>
                <Text style={u.body}>{q.explanation}</Text>
                {!a.correct && <Text style={u.heading}>{q.hint}</Text>}
              </View>
            );
          })}
        <Button
          label={active === "practice" ? "Start practice" : "See progress"}
          click={() => go(active === "practice" ? "practice" : "home")}
        />
      </Page>
    );
  if (view === "practiceFeedback" || view === "reviewFeedback") {
    const st = view === "practiceFeedback" ? "practice" : "review";
    const a = s.responses(st).at(-1);
    const q = s.items.find((x) => x.id === a?.q);
    if (q && a)
      return (
        <Page home={() => go()}>
          <Text style={u.title}>
            {a.correct ? "Correct" : "Review the idea"}
          </Text>
          <View style={u.card}>
            <Text style={u.heading}>{q.prompt}</Text>
            <Text style={u.body}>
              You chose {a.choice} · Answer {q.answer}
            </Text>
            <Text style={u.body}>{q.explanation}</Text>
            <Text style={u.heading}>{q.hint}</Text>
          </View>
          <Button
            label={active === st ? "Next question" : "See progress"}
            click={() => go(active === st ? st : "home")}
          />
        </Page>
      );
  }
  if (active && view === active) {
    const q = s.pending(active)[0];
    return (
      <Page key={q.id} home={() => go()}>
        <Text style={u.title}>{titles[active]}</Text>
        <View style={u.card}>
          <Text style={u.label}>
            {s.skill} / {s.responses(active).length + 1} OF{" "}
            {s.lists[active].length}
          </Text>
          <Text style={u.heading}>{q.prompt}</Text>
          {q.options.map((x) => (
            <Button
              key={x}
              secondary
              active={choice === x}
              label={x}
              click={() => pick(x)}
            />
          ))}
          {choice ? (
            <Button
              label="Submit answer"
              click={() =>
                void run(
                  (db) => answer(db, s.id, active, q.id, choice),
                  active === "practice" || active === "review"
                    ? active + "Feedback"
                    : s.pending(active).length > 1
                      ? active
                      : active === "check"
                        ? "results"
                        : "final",
                )
              }
            />
          ) : (
            <Text style={u.body}>Select one answer to continue.</Text>
          )}
        </View>
      </Page>
    );
  }
  return (
    <Page>
      <Text style={u.title}>{s.skill} notebook</Text>
      <View style={[u.card, { backgroundColor: "#142f60" }]}>
        <Text style={[u.label, { color: "#acebd8" }]}>YOUR NEXT STEP</Text>
        <Text style={[u.title, { color: "white" }]}>
          {active ? titles[active] : "Round complete"}
        </Text>
        <Text style={[u.body, { color: "#e4eeff" }]}>
          {active === "check"
            ? "Answer both questions to see your results."
            : active === "practice"
              ? s.missed.length
                ? "Practice the concepts you missed."
                : "Full marks. Reinforce both concepts."
              : active === "review"
                ? due + " due now. Early review counts as completion."
                : active === "retest"
                  ? s.repeated
                    ? "Small question pool. Some retest questions repeat."
                    : "Try two unseen questions on the same concepts."
                  : "Your retest results are ready."}
        </Text>
        <Button
          secondary
          label={
            active === "review" && !due
              ? "Review early"
              : active
                ? "Continue " + titles[active]
                : "View retest"
          }
          click={() => go(active || "final")}
        />
      </View>
      <View style={u.card}>
        <Text style={u.label}>THIS ROUND</Text>
        {stages.map((st) => (
          <View key={st} style={{ gap: 7 }}>
            <Text style={u.body}>
              {titles[st]} · {s.responses(st).length} of {s.lists[st].length}{" "}
              completed
            </Text>
            <View
              style={{ backgroundColor: "#eef1fa", height: 7, borderRadius: 6 }}
            >
              <View
                style={{
                  width: ((100 * s.responses(st).length) /
                    (s.lists[st].length || 1) +
                    "%") as `${number}%`,
                  height: 7,
                  borderRadius: 6,
                  backgroundColor: "#18826f",
                }}
              />
            </View>
          </View>
        ))}
        {!!tried.length && (
          <Text style={u.body}>
            Practice · {score(tried)} correct · {tried.length - score(tried)}{" "}
            incorrect
          </Text>
        )}
        {scheduled.map((r) => (
          <Text key={r.q} style={u.body}>
            {s.items.find((q) => q.id === r.q)?.topic} ·{" "}
            {r.due <= now ? "Due now" : new Date(r.due).toLocaleString()}
          </Text>
        ))}
        {!s.pending("check").length && (
          <Button secondary label="Check results" click={() => go("results")} />
        )}
      </View>
      {!active && (
        <Button
          label="Repeat round with same questions"
          click={() => void run(restart, "home")}
        />
      )}
      <Button secondary label="Change skill" click={() => go("skills")} />
    </Page>
  );
}
