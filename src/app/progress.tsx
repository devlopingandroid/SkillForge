import { Text, View } from "react-native";
import { Shell, Card, useEvidence, navigate } from "../platform";
import { Button, u, Grid, Badge, Notice } from "../ui";
import { score } from "../learning";
import { coding, useCoding } from "../coding";
import { codingStats } from "../coding-stats";
const labels = {
  check: "Skill check",
  practice: "Targeted practice",
  review: "Revision",
  retest: "Retest",
};
export default function Screen() {
  const s = useEvidence(),
    p = useCoding(),
    stats = codingStats(p.value);
  return (
    <Shell
      title="See how far you’ve come."
      kicker="PROGRESS / YOUR PREPARATION RECORD"
    >
      <Text style={u.body}>
        Keep completed activities and tested understanding in view. Solved
        coding problems are self-reported.
      </Text>
      <Grid columns={3}>
        {[
          [stats.solved, "Problems solved"],
          [stats.bookmarks, "Questions saved"],
          [stats.streak, "Day solve streak"],
        ].map(([value, label]) => (
          <Card key={String(label)}>
            <Text style={u.label}>{String(label).toUpperCase()}</Text>
            <Text style={u.metric}>{p.ready ? value : "—"}</Text>
          </Card>
        ))}
      </Grid>
      {p.error && <Notice error>{p.error}</Notice>}
      <Card>
        <Text style={u.heading}>Coding preparation</Text>
        <Text style={u.body}>
          {stats.solved} of {coding.length} imported links marked solved. A
          solve streak uses the dates you marked questions as solved.
        </Text>
        <View style={u.row}>
          <Button
            label="Continue DSA practice"
            click={() => navigate("/dsa")}
          />
          <Button
            secondary
            label="Saved coding questions"
            click={() => navigate("/bookmarks")}
          />
        </View>
      </Card>
      {!s ? (
        <Text accessibilityLiveRegion="polite" style={u.body}>
          Loading progress…
        </Text>
      ) : !s.id ? (
        <Card>
          <Badge>YOUR FIRST BASELINE</Badge>
          <Text style={u.heading}>Your learning record starts here.</Text>
          <Text style={u.body}>
            Complete a short skill check to see which concepts to practice next.
          </Text>
          <Button
            label="Take a skill check"
            click={() => navigate("/assessment")}
          />
        </Card>
      ) : (
        <Card>
          <Text style={u.heading}>{s.skill} · Current round</Text>
          {(["check", "practice", "review", "retest"] as const).map((stage) => (
            <View key={stage} style={{ gap: 8 }}>
              <Text style={u.body}>
                {labels[stage]} · {s.responses(stage).length}/
                {s.lists[stage].length} completed · {score(s.responses(stage))}{" "}
                correct
              </Text>
              <View
                style={{
                  height: 6,
                  borderRadius: 5,
                  backgroundColor: "#EDF1F7",
                }}
              >
                <View
                  style={{
                    height: 6,
                    borderRadius: 5,
                    backgroundColor: "#294CC8",
                    width: (Math.min(
                      100,
                      (s.responses(stage).length /
                        Math.max(1, s.lists[stage].length)) *
                        100,
                    ) + "%") as `${number}%`,
                  }}
                />
              </View>
            </View>
          ))}
          <View style={u.row}>
            <Button
              label="Open revision schedule"
              click={() => navigate("/revision")}
            />
            <Button
              secondary
              label="Review assessment results"
              click={() => navigate("/assessment?view=results")}
            />
          </View>
        </Card>
      )}
    </Shell>
  );
}
