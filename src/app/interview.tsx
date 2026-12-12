import { useState, useEffect } from "react";
import { Text, TextInput, View } from "react-native";
import { Shell, Card, useSaved, save } from "../platform";
import { Button, u } from "../ui";
import {
  interviewRoles,
  interviewPrompts,
  type InterviewPrompt,
} from "../interview-content";
import { account } from "../account";
type Draft = {
  role: string;
  difficulty: string;
  answers: Record<string, string>;
  questions?: InterviewPrompt[];
};
type RecordItem = {
  date: string;
  role: string;
  difficulty: string;
  answers: Record<string, string>;
  feedback: string | null;
  questions?: InterviewPrompt[];
};
export default function Screen() {
  const draft = useSaved<Draft>("interview-draft", {
      role: interviewRoles[0],
      difficulty: "Medium",
      answers: {},
    }),
    history = useSaved<RecordItem[]>("interview-history", []),
    [index, set] = useState(0),
    [started, start] = useState(false),
    [seconds, tick] = useState(120),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [feedback, setFeedback] = useState<string | null>(null);
  useEffect(() => {
    if (!started || busy) return;
    const id = setInterval(() => tick((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(id);
  }, [started, index, busy]);
  useEffect(() => {
    if (!draft.ready) return;
    const timer = setTimeout(() => {
      void save("interview-draft", draft.value).catch(() =>
        fail("Draft could not be saved. Use Save answer draft to retry."),
      );
    }, 600);
    return () => clearTimeout(timer);
  }, [draft.ready, draft.value]);
  const prompts = draft.value.questions || interviewPrompts;
  const q = prompts[index] || prompts[0];
  async function generate() {
    if (busy) return;
    wait(true);
    try {
      const result = await account("/interview/generate", {
        role: draft.value.role,
        difficulty: draft.value.difficulty,
      });
      const next = {
        ...draft.value,
        questions: result.questions as InterviewPrompt[],
        answers: {},
      };
      await save("interview-draft", next);
      draft.set(next);
      set(0);
      setFeedback(null);
      fail("");
    } catch (e) {
      fail(e instanceof Error ? e.message : "Generation failed.");
    } finally {
      wait(false);
    }
  }
  async function finish() {
    if (busy || !history.ready) return;
    wait(true);
    try {
      await save("interview-draft", draft.value);
      const record = {
        ...draft.value,
        date: new Date().toISOString(),
        feedback,
      };
      const next = [record, ...history.value].slice(0, 20);
      await save("interview-history", next);
      history.set(next);
      start(false);
      fail("");
    } catch {
      fail("Could not save interview. Try again.");
    } finally {
      wait(false);
    }
  }
  async function ai() {
    if (busy) return;
    wait(true);
    try {
      const result = await account("/interview/evaluate", {
        role: draft.value.role,
        difficulty: draft.value.difficulty,
        answers: prompts.map((p) => ({
          prompt: p.prompt,
          answer: draft.value.answers[p.id] || "",
        })),
      });
      setFeedback(result.message);
      fail("");
    } catch (e) {
      fail(e instanceof Error ? e.message : "AI feedback unavailable.");
    } finally {
      wait(false);
    }
  }
  return (
    <Shell title="Mock interview studio." kicker="PRACTICE · EXPLAIN · REFLECT">
      <Text style={u.body}>
        Written technical interview practice with role, difficulty, a two-minute
        question timer, saved drafts and history. Start with sample questions or
        generate role/difficulty-specific AI questions after signing in.
      </Text>
      {!draft.ready ? (
        <Text>{draft.error || "Loading…"}</Text>
      ) : (
        <Card>
          <Text style={u.heading}>Your session</Text>
          <Text style={u.label}>INTERVIEW ROLE</Text>
          <View style={u.row}>
            {interviewRoles.map((role) => (
              <Button
                key={role}
                secondary
                compact
                disabled={started || busy}
                active={draft.value.role === role}
                label={role}
                click={() => {
                  if (role === draft.value.role) return;
                  draft.set({
                    ...draft.value,
                    role,
                    questions: undefined,
                    answers: {},
                  });
                  set(0);
                  setFeedback(null);
                  start(false);
                }}
              />
            ))}
          </View>
          <Text style={u.label}>DIFFICULTY</Text>
          <View style={u.row}>
            {["Easy", "Medium", "Hard"].map((difficulty) => (
              <Button
                key={difficulty}
                secondary
                compact
                disabled={started || busy}
                active={draft.value.difficulty === difficulty}
                label={difficulty}
                click={() => {
                  if (difficulty === draft.value.difficulty) return;
                  draft.set({
                    ...draft.value,
                    difficulty,
                    questions: undefined,
                    answers: {},
                  });
                  set(0);
                  setFeedback(null);
                  start(false);
                }}
              />
            ))}
          </View>
          {!started && (
            <Text style={[u.body, { fontSize: 12 }]}>
              Changing settings starts a new draft. Previous completed
              interviews remain in history.
            </Text>
          )}
          {!started && (
            <Button
              secondary
              label={busy ? "Please wait…" : "Generate AI interview questions"}
              disabled={busy}
              click={() => void generate()}
            />
          )}
          {!started ? (
            <Button
              label="Start or resume interview"
              click={() => {
                start(true);
                tick(120);
              }}
            />
          ) : (
            <>
              <Text style={u.label}>
                QUESTION {index + 1}/{prompts.length} · {q.type || "technical"}{" "}
                · {seconds}s remaining
              </Text>
              <Text style={u.heading}>{q.prompt}</Text>
              {seconds === 0 && (
                <Text accessibilityLiveRegion="polite" style={u.body}>
                  Time is up. Finish your answer or continue to the next
                  question when ready.
                </Text>
              )}
              {q.type === "mcq" && q.options ? (
                <View style={{ gap: 8 }}>
                  {q.options.map((option) => (
                    <Button
                      key={option}
                      secondary
                      active={draft.value.answers[q.id] === option}
                      label={option}
                      click={() =>
                        draft.set({
                          ...draft.value,
                          answers: { ...draft.value.answers, [q.id]: option },
                        })
                      }
                    />
                  ))}
                </View>
              ) : (
                <TextInput
                  accessibilityLabel="Interview answer"
                  value={draft.value.answers[q.id] || ""}
                  onChangeText={(answer) =>
                    draft.set({
                      ...draft.value,
                      answers: { ...draft.value.answers, [q.id]: answer },
                    })
                  }
                  multiline
                  maxLength={5000}
                  onBlur={() => {
                    void save("interview-draft", draft.value).catch(() =>
                      fail("Could not save your draft."),
                    );
                  }}
                  style={[
                    u.input,
                    {
                      minHeight: 150,
                      borderWidth: 1,
                      borderColor: "#ccd4df",
                      padding: 12,
                    },
                  ]}
                />
              )}
              <Button
                secondary
                label="Save answer draft"
                click={() =>
                  save("interview-draft", draft.value)
                    .then(() => fail("Draft saved."))
                    .catch(() => fail("Could not save."))
                }
              />
              <Text style={u.body}>Self-review guide · {q.rubric}</Text>
              <Button
                secondary
                label="Previous question"
                click={() => {
                  set(Math.max(0, index - 1));
                  tick(120);
                }}
              />
              <Button
                label={
                  index === prompts.length - 1
                    ? "Return to first question"
                    : "Next interview question"
                }
                click={() => {
                  set((index + 1) % prompts.length);
                  tick(120);
                }}
              />
              <Button
                secondary
                label={busy ? "Please wait…" : "Request AI interview feedback"}
                click={() => void ai()}
              />
              {feedback && <Text style={u.body}>{feedback}</Text>}
              <Button
                label="Finish and save interview"
                disabled={busy || !history.ready}
                click={() => void finish()}
              />
            </>
          )}
          {error && <Text accessibilityRole="alert">{error}</Text>}
        </Card>
      )}
      <Text style={u.heading}>Interview history</Text>
      {history.ready && !history.value.length && (
        <Text style={u.body}>
          Your completed practice sessions will appear here. Start a session
          above to build your interview record.
        </Text>
      )}
      {history.value.map((h, i) => (
        <Card key={h.date + i}>
          <Text style={u.heading}>
            {h.role} · {h.difficulty}
          </Text>
          <Text style={u.body}>
            {new Date(h.date).toLocaleString()} ·{" "}
            {Object.values(h.answers).filter((a) => a.trim()).length}/
            {(h.questions || interviewPrompts).length} answered
          </Text>
          {(h.questions || interviewPrompts).map((p) => (
            <Text key={p.id} style={u.body}>
              {p.prompt}\n{h.answers[p.id] || "Not answered"}
            </Text>
          ))}
          <Text style={u.body}>
            {h.feedback ||
              "No AI evaluation requested. Use the rubric for self-review."}
          </Text>
        </Card>
      ))}
    </Shell>
  );
}
