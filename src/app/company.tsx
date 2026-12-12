import { useState } from "react";
import { Text } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { coding, useCoding } from "../coding";
import { Shell, Card, navigate, useSaved, save } from "../platform";
import { Button, u } from "../ui";
export default function Screen() {
  const { name } = useLocalSearchParams<{ name: string }>(),
    p = useCoding(),
    goal = useSaved("profile", {
      role: "Software developer",
      company: "",
      days: "90",
      minutes: "30",
      level: "Beginner",
    }),
    [message, set] = useState("");
  const qs = coding.filter((q) => q.companies.includes(name)),
    remaining = qs.filter((q) => !p.value[q.id]?.solved);
  const priority = goal.value.level.toLowerCase().includes("beginner")
    ? "Easy"
    : "Medium";
  const next = [...remaining]
    .sort(
      (a, b) =>
        Number(b.difficulty === priority) - Number(a.difficulty === priority),
    )
    .slice(
      0,
      Math.max(1, Math.min(3, Math.floor(+goal.value.minutes / 20) || 1)),
    );
  if (!qs.length)
    return (
      <Shell title="Company not found" kicker="COMPANY PREPARATION">
        <Card>
          <Text style={u.heading}>
            This company is not in the local catalog
          </Text>
          <Text style={u.body}>
            Browse the available company labels or use the full DSA library.
          </Text>
          <Button
            label="Choose another company"
            click={() => navigate("/companies")}
          />
          <Button
            secondary
            label="Open DSA library"
            click={() => navigate("/dsa")}
          />
        </Card>
      </Shell>
    );
  return (
    <Shell title={name || "Choose a company"} kicker="YOUR COMPANY PREPARATION">
      <Card>
        <Text style={u.heading}>
          {qs.length} linked questions · {qs.length - remaining.length} solved
        </Text>
        <Text style={u.body}>
          {goal.value.minutes} minutes daily · {goal.value.days} days ·{" "}
          {goal.value.level}
        </Text>
        <Text style={u.body}>
          Start with {priority} questions matching your level, then revisit the
          remaining library. Topic-adaptive planning awaits reviewed topic tags.
        </Text>
        <Button
          label="Set as target company"
          disabled={!goal.ready || !qs.length}
          click={() => {
            if (!qs.length || !goal.ready) return;
            save("profile", { ...goal.value, company: name })
              .then(() => {
                goal.set({ ...goal.value, company: name });
                set("Target company saved.");
              })
              .catch(() => set("Could not save target."));
          }}
        />
        {message && <Text>{message}</Text>}
        <Button
          secondary
          label="Open all company questions"
          click={() => navigate("/dsa?company=" + encodeURIComponent(name))}
        />
      </Card>
      <Text style={u.heading}>Suggested next questions</Text>
      {!next.length && (
        <Text style={u.body}>
          No remaining questions in this imported company list.
        </Text>
      )}
      {next.map((q) => (
        <Card key={q.id}>
          <Text style={u.label}>{q.difficulty}</Text>
          <Text style={u.heading}>{q.title}</Text>
          <Button
            label={"Open " + q.title}
            click={() => navigate("/coding-question?id=" + q.id)}
          />
        </Card>
      ))}
      <Button
        secondary
        label="Practice a mock interview"
        click={() => navigate("/interview")}
      />
      <Button
        secondary
        label="Review my resume"
        click={() => navigate("/resume")}
      />
    </Shell>
  );
}
