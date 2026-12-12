import { Text } from "react-native";
import { coding, useCoding } from "../coding";
import { Shell, Card, navigate } from "../platform";
import { Button, u, Grid, Badge } from "../ui";
export default function Screen() {
  const p = useCoding(),
    qs = coding.filter((q) => p.value[q.id]?.bookmark);
  return (
    <Shell title="Your saved questions." kicker="PRACTICE / BOOKMARKS">
      <Text style={u.body}>
        Keep the problems you want to revisit in one place. Your saved questions
        stay on this device.
      </Text>
      {!p.ready ? (
        <Text accessibilityLiveRegion="polite" style={u.body}>
          {p.error || "Loading saved questions…"}
        </Text>
      ) : !qs.length ? (
        <Card>
          <Badge tone="neutral">A PLACE FOR YOUR NEXT PRACTICE</Badge>
          <Text style={u.heading}>Nothing saved yet</Text>
          <Text style={u.body}>
            Use Save on any coding problem to collect it here.
          </Text>
        </Card>
      ) : (
        <Grid>
          {qs.map((q) => (
            <Card key={q.id}>
              <Badge>{q.difficulty}</Badge>
              <Text style={u.heading}>{q.title}</Text>
              <Text style={[u.body, { fontSize: 13 }]}>
                {q.companies.slice(0, 3).join(" · ")}
              </Text>
              <Button
                secondary
                label={"Open " + q.title}
                click={() => navigate("/coding-question?id=" + q.id)}
              />
            </Card>
          ))}
        </Grid>
      )}
      <Button
        secondary
        label="Browse DSA library"
        click={() => navigate("/dsa")}
      />
    </Shell>
  );
}
