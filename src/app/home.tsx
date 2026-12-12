import { Text, View } from "react-native";
import { Shell, Card, useSaved, useEvidence, navigate } from "../platform";
import { Button, u, Grid, Badge } from "../ui";
import { coding, useCoding } from "../coding";
import { codingStats } from "../coding-stats";
export default function Screen() {
  const progress = useCoding(),
    stats = codingStats(progress.value),
    s = useEvidence();
  const total = s
    ? Object.values(s.lists).reduce((sum, list) => sum + list.length, 0)
    : 0;
  const completed = s
    ? (["check", "practice", "review", "retest"] as const).reduce(
        (sum, stage) => sum + s.responses(stage).length,
        0,
      )
    : 0;
  const p = useSaved("profile", {
    role: "Your next opportunity",
    company: "Choose your goal",
    days: "—",
    minutes: "—",
  });
  return (
    <Shell
      title="A little closer, every day."
      kicker="YOUR PREPARATION / OVERVIEW"
    >
      <View style={{ backgroundColor: "#142957", borderRadius: 22, padding: 22, gap: 17, overflow: "hidden", borderWidth: 1, borderColor: "#294472" }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
          <Badge tone="green">YOUR NEXT CHAPTER</Badge>
          <Text style={{ color: "#BDD0EB", fontSize: 12, fontWeight: "700" }}>SKILLFORGE / 01</Text>
        </View>
        <Text style={{ color: "white", fontSize: 29, lineHeight: 35, fontWeight: "800", letterSpacing: -0.7 }}>Preparation that starts with you.</Text>
        <Text style={{ color: "#D0DCF5", fontSize: 15, lineHeight: 23 }}>Assess your skills, focus on the gaps, then measure how far you’ve come.</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginVertical: 4 }}>
          {["Assess", "Practice", "Revise", "Retest"].map((label, i) => <View key={label} style={{ flex: 1, alignItems: "center", gap: 7 }}>
            <View style={{ height: 4, width: "100%", borderRadius: 4, backgroundColor: i === 0 ? "#80E1BD" : "#36517B" }} />
            <Text style={{ color: i === 0 ? "#B7F0D8" : "#B9C9E0", fontSize: 10, fontWeight: "700" }}>{label}</Text>
          </View>)}
        </View>
        <Button label={s?.id ? "Continue my preparation" : "Take my skill check"} click={() => navigate(s?.id ? "/progress" : "/assessment")} />
      </View>
      <Grid>
        <View
          style={[
            u.card,
            {
              backgroundColor: "#182F65",
              borderColor: "#182F65",
              height: "100%",
              gap: 22,
            },
          ]}
        >
          <Badge tone="neutral">Your preparation goal</Badge>
          <View style={{ gap: 10 }}>
            <Text style={[u.title, { color: "white", fontSize: 30 }]}>
              {p.ready ? p.value.role : "Loading your goal…"}
            </Text>
            <Text style={[u.body, { color: "#D0DCF5" }]}>
              {p.value.company} · {p.value.days} days · {p.value.minutes}{" "}
              min/day
            </Text>
          </View>
          <View style={{ flex: 1 }} />
          <View style={u.row}>
            <Button
              secondary
              label="Edit preparation goal"
              click={() => navigate("/onboarding")}
            />
            <Button
              label="View preparation plan"
              click={() => navigate("/plan")}
            />
          </View>
        </View>
        <Card>
          <Text style={u.label}>PICK UP WHERE YOU LEFT OFF</Text>
          <Text style={u.heading}>
            {s?.id
              ? "Continue your " + s.skill + " preparation"
              : "Find your starting point"}
          </Text>
          <Text style={u.body}>
            A short skill check connects your starting point to focused
            practice. Your submitted answers stay saved on this device.
          </Text>
          <View
            style={{
              height: 8,
              borderRadius: 6,
              backgroundColor: "#EFF2F8",
              overflow: "hidden",
            }}
          >
            <View
              style={{
                height: 8,
                width: total
                  ? (((completed / total) * 100 + "%") as `${number}%`)
                  : "0%",
                backgroundColor: "#294CC8",
              }}
            />
          </View>
          <Button
            label="Open my learning journey"
            click={() => navigate("/assessment")}
          />
          <Text style={[u.body, { fontSize: 12 }]}>
            Assess → practice → revise → retest
          </Text>
        </Card>
      </Grid>
      <Grid columns={3}>
        {[
          [
            progress.ready ? String(stats.solved) : "—",
            "Problems marked solved",
            "Track the work you complete.",
          ],
          [
            progress.ready ? String(stats.bookmarks) : "—",
            "Questions saved",
            "Keep useful practice within reach.",
          ],
          [
            progress.ready ? String(stats.streak) : "—",
            "Day solve streak",
            "Based on recorded solve dates.",
          ],
        ].map(([value, label, hint]) => (
          <Card key={label}>
            <Text style={u.label}>{label.toUpperCase()}</Text>
            <Text style={u.metric}>{value}</Text>
            <Text style={[u.body, { fontSize: 13 }]}>{hint}</Text>
          </Card>
        ))}
      </Grid>
      <View style={{ gap: 6 }}>
        <Text accessibilityRole="header" aria-level={2} style={u.heading}>
          Make today’s practice count
        </Text>
        <Text style={u.body}>
          Choose a company track or explore the full coding library.
        </Text>
      </View>
      <Grid>
        <Card>
          <Badge>CODING PRACTICE</Badge>
          <Text style={u.heading}>Build a steady problem-solving habit.</Text>
          <Text style={u.body}>
            {coding.length} imported coding links with difficulty filters,
            bookmarks and your own progress record.
          </Text>
          <Button label="Open DSA library" click={() => navigate("/dsa")} />
        </Card>
        <Card>
          <Badge tone="green">COMPANY PREPARATION</Badge>
          <Text style={u.heading}>Give your preparation a direction.</Text>
          <Text style={u.body}>
            Explore historical company lists and pick your next questions around
            your available time.
          </Text>
          <Button
            label="Prepare for a company"
            click={() => navigate("/companies")}
          />
        </Card>
      </Grid>
      <Text accessibilityRole="header" aria-level={2} style={u.heading}>
        Your preparation, connected
      </Text>
      <Grid columns={3}>
        {[
          [
            "Resume review",
            "Review your resume content and return to saved feedback.",
            "/resume",
          ],
          [
            "Mock interview",
            "Practice explaining your decisions, with timed questions and saved drafts.",
            "/interview",
          ],
          [
            "Saved questions",
            "Return to the coding problems you want to revisit.",
            "/bookmarks",
          ],
          [
            "Practice library",
            "Work through foundational concepts and review the reasoning.",
            "/practice",
          ],
          [
            "Your guide",
            "Understand your current learning gaps and your next step.",
            "/coach",
          ],
          [
            "Opportunities",
            "Search external job boards for roles and locations.",
            "/jobs",
          ],
        ].map(([title, desc, url]) => (
          <Card key={url}>
            <Text style={u.heading}>{title}</Text>
            <Text style={u.body}>{desc}</Text>
            <Button
              secondary
              label={"Open " + title}
              click={() => navigate(url)}
            />
          </Card>
        ))}
      </Grid>
    </Shell>
  );
}
