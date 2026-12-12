import { useState, useRef } from "react";
import { Text, View } from "react-native";
import { Shell, Card, Field, useSaved, save, navigate } from "../platform";
import { Button, u, Grid, Notice, Badge } from "../ui";
import { companies } from "../coding";
export const defaults = {
  role: "Software developer",
  company: "Not decided",
  days: "90",
  minutes: "30",
  level: "Beginner",
};
export default function Screen() {
  const p = useSaved("profile", defaults),
    [message, setMessage] = useState(""),
    [busy, wait] = useState(false),
    lock = useRef(false);
  async function submit() {
    if (lock.current) return;
    setMessage("");
    if (!p.value.role.trim() || p.value.role.length > 100) {
      setMessage("Enter a target role, up to 100 characters.");
      return;
    }
    if (
      !/^\d+$/.test(p.value.days) ||
      +p.value.days < 1 ||
      +p.value.days > 1440
    ) {
      setMessage("Choose a preparation window between 1 and 1440 days.");
      return;
    }
    if (
      !/^\d+$/.test(p.value.minutes) ||
      +p.value.minutes < 1 ||
      +p.value.minutes > 1440
    ) {
      setMessage("Daily study time must be between 1 and 1440 minutes.");
      return;
    }
    lock.current = true;
    wait(true);
    try {
      await save("profile", {
        ...p.value,
        role: p.value.role.trim(),
        company:
          companies.find(
            (c) => c.toLowerCase() === p.value.company.trim().toLowerCase(),
          ) ||
          p.value.company.trim() ||
          "Not decided",
      });
      navigate("/home");
    } catch {
      setMessage("Your goal could not be saved. Please try again.");
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  return (
    <Shell title="Make the plan yours." kicker="YOUR GOAL / YOUR PACE">
      <Text style={u.body}>
        Tell us where you want to go and the time you can make for it. You can
        update these preferences whenever your plans change.
      </Text>
      {!p.ready ? (
        <Notice>{p.error || "Loading your preferences…"}</Notice>
      ) : (
        <>
          <Card>
            <Badge>01 · YOUR DIRECTION</Badge>
            <Grid>
              <Field
                label="Target role"
                value={p.value.role}
                onChange={(role) => p.set({ ...p.value, role })}
                placeholder="e.g. Frontend developer"
              />
              <Field
                label="Target company"
                value={p.value.company}
                onChange={(company) => p.set({ ...p.value, company })}
                hint="Not decided yet? Keep your options open."
              />
            </Grid>
          </Card>
          <Card>
            <Badge tone="green">02 · YOUR STUDY RHYTHM</Badge>
            <Grid>
              <Field
                label="Days until your goal"
                value={p.value.days}
                onChange={(days) => p.set({ ...p.value, days })}
                hint="Your planned preparation window in days."
              />
              <Field
                label="Daily study minutes"
                value={p.value.minutes}
                onChange={(minutes) => p.set({ ...p.value, minutes })}
                hint="Choose a daily budget you can sustain."
              />
            </Grid>
            <Text style={u.label}>CURRENT LEVEL</Text>
            <View style={u.row}>
              {["Beginner", "Intermediate", "Advanced"].map((level) => (
                <Button
                  compact
                  secondary
                  active={p.value.level === level}
                  label={level}
                  key={level}
                  click={() => p.set({ ...p.value, level })}
                />
              ))}
            </View>
            <Text style={[u.body, { fontSize: 13 }]}>
              Your reported level helps choose an initial coding difficulty. The
              skill check adds evidence about the sampled concepts.
            </Text>
          </Card>
          {message && <Notice error>{message}</Notice>}
          <Button
            label="Save my goal"
            disabled={busy}
            click={() => void submit()}
          />
        </>
      )}
    </Shell>
  );
}
