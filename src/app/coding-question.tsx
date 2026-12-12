import { Text, Linking } from "react-native";
import { useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { coding, useCoding } from "../coding";
import { Shell, Card, navigate } from "../platform";
import { Button, u } from "../ui";
export default function Screen() {
  const { id } = useLocalSearchParams(),
    q = coding.find((x) => x.id === id),
    p = useCoding(),
    [error, set] = useState("");
  return (
    <Shell title={q?.title || "Question unavailable"}>
      {!q && (
        <Card>
          <Text style={u.body}>
            This coding link is not available in the local catalog.
          </Text>
          <Button label="Back to DSA library" click={() => navigate("/dsa")} />
        </Card>
      )}
      {q && (
        <>
          <Card>
            <Text style={u.label}>{q.difficulty}</Text>
            <Text style={u.body}>
              The full statement and solutions are available on LeetCode. No
              reviewed statement or solution is bundled for this imported link.
            </Text>
            <Button
              label="Open on LeetCode"
              click={() =>
                Linking.openURL(q.link).catch(() =>
                  set("Could not open source. Check your connection."),
                )
              }
            />
            <Button
              secondary
              label={p.value[q.id]?.solved ? "Mark unsolved" : "Mark solved"}
              disabled={!p.ready || p.busy}
              click={() => void p.toggle(q.id, "solved")}
            />
            <Button
              secondary
              label={
                p.value[q.id]?.bookmark ? "Remove bookmark" : "Save bookmark"
              }
              disabled={!p.ready || p.busy}
              click={() => void p.toggle(q.id, "bookmark")}
            />
            {(p.error || error) && (
              <Text accessibilityRole="alert">{p.error || error}</Text>
            )}
            <Text style={u.body}>
              Progress is self-reported and saved on this device.
            </Text>
          </Card>
          <Card>
            <Text style={u.heading}>Company associations</Text>
            {q.companies.slice(0, 20).map((c) => (
              <Button
                key={c}
                secondary
                label={c}
                click={() => navigate("/company?name=" + encodeURIComponent(c))}
              />
            ))}
            <Text style={u.body}>
              Historical windows · {q.timelines.join(", ")}
            </Text>
            <Text style={u.body}>
              Source · {q.source}. URLs normalized from the existing project
              export. Company, timeline and difficulty metadata require review.
            </Text>
          </Card>
        </>
      )}
    </Shell>
  );
}
