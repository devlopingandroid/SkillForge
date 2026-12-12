import { useState, useMemo } from "react";
import { Text, View } from "react-native";
import { companies, coding, useCoding } from "../coding";
import { Shell, Card, Field, navigate, useSaved } from "../platform";
import { Button, u, Grid, Badge, Notice } from "../ui";
const counts = new Map(
  companies.map((c) => [
    c,
    coding.filter((q) => q.companies.includes(c)).map((q) => q.id),
  ]),
);
export default function Screen() {
  const [search, set] = useState(""),
    [limit, more] = useState(18),
    p = useCoding(),
    goal = useSaved("profile", { company: "" });
  const list = useMemo(
    () =>
      companies.filter((c) =>
        c.toLowerCase().includes(search.trim().toLowerCase()),
      ),
    [search],
  );
  return (
    <Shell
      title="Prepare for your target company."
      kicker="COMPANY PREPARATION"
    >
      <Text style={u.body}>
        Find a company track, choose your next questions and keep a record of
        what you’ve solved.
      </Text>
      {companies.includes(goal.value.company) && (
        <Card>
          <Badge tone="green">YOUR TARGET</Badge>
          <Text style={u.heading}>{goal.value.company}</Text>
          <Button
            label={"Continue " + goal.value.company}
            click={() =>
              navigate(
                "/company?name=" + encodeURIComponent(goal.value.company),
              )
            }
          />
        </Card>
      )}
      <Card>
        <Field
          label="Find a company"
          placeholder="Search companies, e.g. Amazon"
          value={search}
          onChange={(v) => {
            set(v);
            more(18);
          }}
        />
        <View style={u.row}>
          <Badge tone="neutral">{list.length} company labels</Badge>
          <Text style={[u.body, { fontSize: 12 }]}>
            Historical imported data · question availability varies.
          </Text>
        </View>
      </Card>
      {p.error && <Notice error>{p.error}</Notice>}
      {!list.length && (
        <Card>
          <Text style={u.heading}>No companies found</Text>
          <Text style={u.body}>
            Try a shorter name or clear the search to see all available company
            labels.
          </Text>
          <Button
            secondary
            label="Clear company search"
            click={() => set("")}
          />
        </Card>
      )}
      <Grid columns={3}>
        {list.slice(0, limit).map((c) => {
          const ids = counts.get(c) || [],
            done = ids.filter((id) => p.value[id]?.solved).length;
          return (
            <Card key={c}>
              <View
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 11,
                  backgroundColor: "#EEF2FD",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{ fontWeight: "700", fontSize: 17, color: "#3454AD" }}
                >
                  {c.slice(0, 2).toUpperCase()}
                </Text>
              </View>
              <Text style={u.heading}>{c}</Text>
              <Text style={u.body}>
                {ids.length} questions · {done} solved
              </Text>
              <View
                style={{
                  height: 5,
                  borderRadius: 4,
                  backgroundColor: "#EDF1F7",
                }}
              >
                <View
                  style={{
                    height: 5,
                    borderRadius: 4,
                    backgroundColor: "#294CC8",
                    width: ((done / Math.max(1, ids.length)) * 100 +
                      "%") as `${number}%`,
                  }}
                />
              </View>
              <Button
                secondary
                label={"Prepare for " + c}
                click={() => navigate("/company?name=" + encodeURIComponent(c))}
              />
            </Card>
          );
        })}
      </Grid>
      {list.length > limit && (
        <Button
          secondary
          label="More companies"
          click={() => more((x) => x + 18)}
        />
      )}
      <Notice>
        These historical company associations do not guarantee current interview
        questions. Use the original source to review each problem.
      </Notice>
    </Shell>
  );
}
