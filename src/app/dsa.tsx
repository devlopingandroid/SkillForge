import { useState, useMemo } from "react";
import { Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { coding, useCoding, companies } from "../coding";
import { filterCoding } from "../legacy-catalog";
import { Shell, Card, Field, navigate } from "../platform";
import { Button, u, Badge, Notice, Grid } from "../ui";
export default function Screen() {
  const params = useLocalSearchParams<{ company?: string }>();
  return (
    <Library
      key={params.company || "all"}
      initialCompany={params.company || ""}
    />
  );
}
function Library({ initialCompany }: { initialCompany: string }) {
  const [advanced, setAdvanced] = useState(false);
  const [search, setSearch] = useState(""),
    [company, setCompany] = useState(initialCompany),
    [difficulty, setDifficulty] = useState(""),
    [timeline, setTimeline] = useState(""),
    [count, setCount] = useState(20),
    [only, setOnly] = useState("");
  const progress = useCoding();
  const canonical =
    companies.find((c) => c.toLowerCase() === company.trim().toLowerCase()) ||
    company.trim();
  const list = useMemo(
    () =>
      filterCoding(
        coding,
        search.trim(),
        canonical,
        difficulty,
        timeline,
      ).filter((q) =>
        only === "Bookmarks"
          ? progress.value[q.id]?.bookmark
          : only === "Solved"
            ? progress.value[q.id]?.solved
            : only === "Unsolved"
              ? !progress.value[q.id]?.solved
              : true,
      ),
    [search, canonical, difficulty, timeline, only, progress.value],
  );
  function clear() {
    setSearch("");
    setCompany("");
    setDifficulty("");
    setTimeline("");
    setOnly("");
    setCount(20);
  }
  const suggestions =
    company && !companies.includes(canonical)
      ? companies
          .filter((c) => c.toLowerCase().includes(company.toLowerCase()))
          .slice(0, 6)
      : [];
  return (
    <Shell
      title={canonical ? canonical + " preparation" : "DSA question library"}
      kicker="PRACTICE / PROBLEM SOLVING"
    >
      <View style={{ gap: 14 }}>
        <Text style={u.body}>
          Find your next problem. Filter the library, open the original question
          and keep your own record of solved and saved work.
        </Text>
        <View style={u.row}>
          <Badge>{coding.length} coding links</Badge>
          <Badge tone="green">Saved on this device</Badge>
          <Button
            secondary
            compact
            label="Browse companies"
            click={() => navigate("/companies")}
          />
        </View>
      </View>
      <Card>
        <Grid>
          <Field
            label="Search coding questions"
            placeholder="Search a title, e.g. Two Sum"
            value={search}
            onChange={(v) => {
              setSearch(v);
              setCount(20);
            }}
          />
          {advanced && (
            <Field
              label="Company filter (exact name)"
              placeholder="All companies"
              hint="Type a company name, or choose one from company preparation."
              value={company}
              onChange={(v) => {
                setCompany(v);
                setCount(20);
              }}
            />
          )}
        </Grid>
        {advanced && !!suggestions.length && (
          <View style={u.row}>
            {suggestions.map((c) => (
              <Button
                compact
                secondary
                key={c}
                label={"Filter " + c}
                text={c}
                click={() => setCompany(c)}
              />
            ))}
          </View>
        )}
        {[
          [
            "Difficulty",
            ["", "Easy", "Medium", "Hard", "Unknown"],
            difficulty,
            setDifficulty,
            "All difficulties",
          ],
          [
            "Historical window",
            ["", "All Time", "6 Months", "1 Year", "2 Years"],
            timeline,
            setTimeline,
            "Any timeline",
          ],
          [
            "Your progress",
            ["", "Bookmarks", "Solved", "Unsolved"],
            only,
            setOnly,
            "All progress",
          ],
        ]
          .filter((_, i) => advanced || i === 0)
          .map(([label, choices, value, update, all]) => (
            <View key={String(label)} style={{ gap: 8 }}>
              <Text style={u.label}>{String(label).toUpperCase()}</Text>
              <View style={u.row}>
                {(choices as string[]).map((x) => (
                  <Button
                    compact
                    key={x}
                    secondary
                    active={value === x}
                    label={x || String(all)}
                    click={() => {
                      (update as (x: string) => void)(x);
                      setCount(20);
                    }}
                  />
                ))}
              </View>
            </View>
          ))}
        <View style={u.row}>
          <Button
            compact
            secondary
            expanded={advanced}
            label={advanced ? "Fewer filters" : "More filters"}
            click={() => setAdvanced((v) => !v)}
          />
          <Button compact secondary label="Clear all filters" click={clear} />
        </View>
      </Card>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          gap: 12,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <Text accessibilityRole="header" aria-level={2} style={u.heading}>
          {list.length} matching problems
        </Text>
        <Text style={[u.body, { fontSize: 12 }]}>
          Showing {Math.min(count, list.length)} of {list.length}
        </Text>
      </View>
      {!!progress.error && <Notice error>{progress.error}</Notice>}
      {!list.length && (
        <Card>
          <Text style={u.heading}>No questions match your filters</Text>
          <Text style={u.body}>
            Try a different title, select a company suggestion or clear the
            filters.
          </Text>
          <Button secondary label="Reset question search" click={clear} />
        </Card>
      )}
      {list.slice(0, count).map((q) => (
        <Card key={q.id}>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 18,
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View style={{ flex: 1, minWidth: 190, gap: 9 }}>
              <View style={u.row}>
                <Badge
                  tone={
                    q.difficulty === "Easy"
                      ? "green"
                      : q.difficulty === "Unknown"
                        ? "neutral"
                        : "blue"
                  }
                >
                  {q.difficulty}
                </Badge>
                {progress.value[q.id]?.solved && (
                  <Badge tone="green">Solved</Badge>
                )}
              </View>
              <Text accessibilityRole="header" aria-level={2} style={u.heading}>
                {q.title}
              </Text>
              <Text style={[u.body, { fontSize: 12 }]}>
                {q.companies.slice(0, 3).join(" · ")}
                {q.companies.length > 3 ? " +" + (q.companies.length - 3) : ""}
              </Text>
            </View>
            <View style={{ gap: 8 }}>
              <Button
                compact
                label={"Practice " + q.title}
                text="Open question ↗"
                click={() => navigate("/coding-question?id=" + q.id)}
              />
              <View style={u.row}>
                <Button
                  compact
                  secondary
                  disabled={!progress.ready || progress.busy}
                  label={
                    (progress.value[q.id]?.solved
                      ? "✓ Solved · "
                      : "Mark solved · ") + q.title
                  }
                  text={
                    progress.value[q.id]?.solved ? "✓ Solved" : "Mark solved"
                  }
                  click={() => void progress.toggle(q.id, "solved")}
                />
                <Button
                  compact
                  secondary
                  disabled={!progress.ready || progress.busy}
                  label={
                    (progress.value[q.id]?.bookmark
                      ? "★ Saved · "
                      : "Bookmark · ") + q.title
                  }
                  text={progress.value[q.id]?.bookmark ? "Saved" : "Save"}
                  click={() => void progress.toggle(q.id, "bookmark")}
                />
              </View>
            </View>
          </View>
        </Card>
      ))}
      {list.length > count && (
        <Button
          secondary
          label="Load more questions"
          click={() => setCount((x) => x + 20)}
        />
      )}
      <Notice>
        Company associations and time windows come from historical imported
        data. Topic tags and some difficulty labels still need review.
      </Notice>
    </Shell>
  );
}
