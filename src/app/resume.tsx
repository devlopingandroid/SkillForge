import { useState } from "react";
import { Text, TextInput, Platform, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import * as Picker from "expo-document-picker";
import { Shell, Card, Field, useSaved, save, navigate } from "../platform";
import { Button, u, Badge, Notice } from "../ui";
import { reviewResume, rateResume } from "../resume-review";
import type { JobTarget } from "../career";
import { getApiBase } from "../account";
type Review = ReturnType<typeof reviewResume> & {
  date: string;
  rating?: ReturnType<typeof rateResume>;
};
export default function Screen() {
  const { target } = useLocalSearchParams<{ target?: string }>();
  const profile = useSaved("profile", { role: "Software developer" });
  const targets = useSaved<JobTarget[]>("job-targets", []);
  const selectedJob = targets.value.find(t => t.id === target);
  const [roleOverride, setRole] = useState<string | null>(null),
    [descriptionOverride, setDescription] = useState<string | null>(null);
  const role = roleOverride ?? selectedJob?.role ?? profile.value.role;
  const description = descriptionOverride ?? selectedJob?.description ?? "";
  const [text, set] = useState(""),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    history = useSaved<Review[]>("resume-history", []);
  async function pdf() {
    if (busy) return;
    wait(true);
    fail("");
    try {
      const result = await Picker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      if ((asset.size || 0) > 2000000) throw Error("Choose a PDF up to 2 MB.");
      const form = new FormData();
      if (Platform.OS === "web" && asset.file)
        form.append("file", asset.file as Blob);
      else
        form.append("file", {
          uri: asset.uri,
          name: asset.name,
          type: "application/pdf",
        } as unknown as Blob);
      const response = await fetch((await getApiBase()) + "/resume/extract", {
        method: "POST",
        body: form,
        signal: AbortSignal.timeout(20000),
      });
      const body = await response.json();
      if (!response.ok) throw Error(body.detail || "Could not read PDF.");
      set(body.text);
    } catch (e) {
      fail(
        e instanceof Error
          ? e.message
          : "PDF extraction unavailable. Paste your resume text.",
      );
    } finally {
      wait(false);
    }
  }
  async function review() {
    if (busy || !history.ready) return;
    wait(true);
    try {
      const item = {
          ...reviewResume(text),
          rating: rateResume(text, role, description),
          date: new Date().toISOString(),
        },
        next = [item, ...history.value].slice(0, 20);
      await save("resume-history", next);
      history.set(next);
      fail("");
    } catch (e) {
      fail(e instanceof Error ? e.message : "Could not save review.");
    } finally {
      wait(false);
    }
  }
  return (
    <Shell title="Make your experience count." kicker="CAREER / RESUME RATER">
      <Text style={u.body}>
        Rate your resume content against your target role or a job description.
        Get a transparent score, matched skills and a practical improvement
        list.
      </Text>
      <Card>
        <Badge>YOUR NEXT APPLICATION</Badge>
        <Text style={u.heading}>Rate your resume</Text>
        <Field label="Target role" value={role} onChange={setRole} />
        <Field
          label="Job description (optional)"
          value={description}
          onChange={setDescription}
          multiline
          hint="Paste requirements to compare recognized technical keywords. Otherwise suggested role keywords are used."
        />
        {targets.value.length > 0 && (
          <View style={{ gap: 8 }}>
            <Text style={u.label}>USE A SAVED JOB TARGET</Text>
            {targets.value.slice(0, 10).map((t) => (
              <Button
                key={t.id}
                compact
                secondary
                label={t.company + " · " + t.role}
                click={() => {
                  setRole(t.role);
                  setDescription(t.description);
                }}
              />
            ))}
          </View>
        )}
        <Text style={u.body}>
          PDF selection sends the document to your configured SkillForge server
          for text extraction. Pasted text is reviewed locally. Text is not
          saved in review history.
        </Text>
        <Button
          secondary
          label={busy ? "Processing…" : "Choose resume PDF"}
          disabled={busy}
          click={() => void pdf()}
        />
        <Text style={u.label}>PASTE YOUR RESUME TEXT</Text>
        <TextInput
          accessibilityLabel="Resume text"
          placeholder="Paste your resume content here, or choose a PDF above."
          placeholderTextColor="#66758B"
          multiline
          value={text}
          onChangeText={set}
          maxLength={50000}
          style={[
            u.input,
            {
              minHeight: 180,
              padding: 15,
              borderWidth: 1,
              borderColor: "#ccd4df",
            },
          ]}
        />
        <Button
          label="Rate my resume"
          disabled={!history.ready || busy}
          click={() => void review()}
        />
        {(error || history.error) && (
          <Text accessibilityRole="alert">{error || history.error}</Text>
        )}
      </Card>
      {history.ready && !history.value.length && (
        <Text style={u.body}>
          Your saved content reviews will appear here after your first review.
        </Text>
      )}
      {history.value.map((r, i) => (
        <Card key={r.date + i}>
          <Badge tone="green">
            {r.rating?.role || "PREVIOUS CONTENT REVIEW"}
          </Badge>
          <View style={u.row}>
            <Text style={[u.metric, { fontSize: 42 }]}>
              {r.rating?.score ?? r.score}
            </Text>
            <Text style={u.body}>/ 100 content score</Text>
          </View>
          {r.rating && (
            <>
              <Text style={u.heading}>{r.rating.verdict}</Text>
              <View
                style={{
                  height: 8,
                  borderRadius: 8,
                  backgroundColor: "#EDF0F6",
                  overflow: "hidden",
                }}
              >
                <View
                  style={{
                    height: 8,
                    width: `${r.rating.score}%`,
                    backgroundColor: "#294CC8",
                  }}
                />
              </View>
              <Notice>
                Rule-based content score, not an ATS score or hiring prediction.
                PDF visual layout and the accuracy of your claims are not
                evaluated.
              </Notice>
              <Text style={u.label}>
                {r.rating.target.toUpperCase()} · {r.rating.keywordPoints}/15
              </Text>
              <Text style={u.body}>
                Matched: {r.rating.matched.join(", ") || "None detected"}
              </Text>
              <Text style={u.body}>
                Missing:{" "}
                {r.rating.missing.join(", ") ||
                  (r.rating.keywordAvailable
                    ? "No recognized keyword gaps"
                    : "No recognized skills in the job description. Keyword points are unavailable.")}
              </Text>
              <Text style={[u.body, { fontSize: 12 }]}>
                Keyword matching uses a limited technical vocabulary. Add skills
                only when you can demonstrate them.
              </Text>
              {r.rating.checks.map((c) => (
                <View
                  key={c.label}
                  style={{
                    gap: 5,
                    paddingVertical: 8,
                    borderBottomWidth: 1,
                    borderColor: "#DFE4EE",
                  }}
                >
                  <Text style={u.heading}>
                    {c.points}/{c.weight} · {c.label}
                  </Text>
                  {!c.pass && <Text style={u.body}>{c.tip}</Text>}
                </View>
              ))}
            </>
          )}
          <Text style={u.body}>{new Date(r.date).toLocaleString()}</Text>
          <Text style={u.body}>
            Skills found ·{" "}
            {(r.rating?.skills || r.skills).join(", ") || "None detected"}
          </Text>
          {!r.rating &&
            r.checks.map((c) => (
              <Text key={c.label} style={u.body}>
                {c.pass ? "✓" : "○"} {c.label}
                {!c.pass ? " · " + c.tip : ""}
              </Text>
            ))}
        </Card>
      ))}
      <Button
        secondary
        label="Find and track job targets"
        click={() => navigate("/jobs")}
      />
      <Button
        secondary
        label="Practice interview answers"
        click={() => navigate("/interview")}
      />
    </Shell>
  );
}
