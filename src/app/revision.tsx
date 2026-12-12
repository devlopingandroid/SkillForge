import { Text } from "react-native";
import { Shell, Card, useEvidence, navigate } from "../platform";
import { Button, u } from "../ui";
export default function Screen() {
  const s = useEvidence();
  return (
    <Shell title="Make it stick.">
      <Text style={u.body}>
        Missed practice returns after one day. Correct practice returns after
        three days. You can also review early.
      </Text>
      {s?.reviews.length ? (
        s.reviews.map((r) => (
          <Card key={r.q}>
            <Text style={u.heading}>
              {s.items.find((q) => q.id === r.q)?.topic}
            </Text>
            <Text style={u.body}>
              {r.completed
                ? "Completed"
                : "Scheduled for " + new Date(r.due).toLocaleString()}
            </Text>
          </Card>
        ))
      ) : (
        <Card>
          <Text style={u.body}>
            Complete targeted practice to create your revision schedule.
          </Text>
        </Card>
      )}
      <Button
        label="Open learning journey"
        click={() => navigate("/assessment?view=review")}
      />
    </Shell>
  );
}
