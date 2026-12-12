import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import raw from "../../data/catalog.json";
import { Shell, Card, navigate } from "../platform";
import { Button, u } from "../ui";
export default function Screen() {
  const { id } = useLocalSearchParams();
  const q = raw.find((x) => x.id === id && x.stage === "practice");
  const [show, set] = useState(false);
  return (
    <Shell title={q?.topic || "Question unavailable"}>
      {!q && (
        <Card>
          <Text style={u.body}>This practice question could not be found.</Text>
          <Button
            label="Back to practice library"
            click={() => navigate("/practice")}
          />
        </Card>
      )}
      {q && (
        <Card>
          <Text style={u.heading}>{q.prompt}</Text>
          <Text style={u.body}>{q.options.join("  /  ")}</Text>
          <Button label="Show explanation" click={() => set(true)} />
          {show && (
            <>
              <Text style={u.heading}>{q.answer}</Text>
              <Text style={u.body}>{q.explanation}</Text>
              <Text style={u.body}>{q.hint}</Text>
            </>
          )}
          <Text style={u.body}>
            Study preview. Complete your assessment to record targeted practice.
          </Text>
          <Button
            secondary
            label="Open assessment"
            click={() => navigate("/assessment")}
          />
        </Card>
      )}
    </Shell>
  );
}
