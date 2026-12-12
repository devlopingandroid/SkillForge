import { useState } from "react";
import { Text, View } from "react-native";
import raw from "../../data/catalog.json";
import { Shell, Card, Field, navigate } from "../platform";
import { Button, u, Grid, Badge } from "../ui";
export default function Screen() {
  const [query, set] = useState("");
  const items = raw.filter(
    (q) =>
      q.stage === "practice" &&
      (q.topic + " " + q.skill)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <Shell title="Practice with purpose." kicker="PRACTICE / YOUR OPTIONS">
      <Card>
        <Text style={u.heading}>Choose where to focus</Text>
        <Text style={u.body}>
          Use the coding library for company preparation, or work on
          foundational concepts below.
        </Text>
        <View style={u.row}>
          <Button label="DSA question library" click={() => navigate("/dsa")} />
          <Button
            secondary
            label="Company preparation"
            click={() => navigate("/companies")}
          />
          <Button
            secondary
            label="Saved coding questions"
            click={() => navigate("/bookmarks")}
          />
        </View>
      </Card>
      <Card>
        <Field
          label="Search concepts"
          value={query}
          onChange={set}
          placeholder="Search a concept or skill"
        />
        <Button
          secondary
          label="Continue targeted practice"
          click={() => navigate("/assessment?view=practice")}
        />
      </Card>
      <Text style={u.heading}>{items.length} foundational exercises</Text>
      {!items.length && (
        <Card>
          <Text style={u.heading}>No matching concepts</Text>
          <Text style={u.body}>Try JavaScript, scope, references or DSA.</Text>
          <Button
            secondary
            label="Clear concept search"
            click={() => set("")}
          />
        </Card>
      )}
      <Grid>
        {items.map((q) => (
          <Card key={q.id}>
            <Badge>
              {q.skill} · {q.difficulty}
            </Badge>
            <Text style={u.heading}>{q.topic}</Text>
            <Text style={u.body}>{q.prompt}</Text>
            <Button
              secondary
              label={"Study " + q.topic}
              click={() => navigate("/question?id=" + q.id)}
            />
          </Card>
        ))}
      </Grid>
    </Shell>
  );
}
