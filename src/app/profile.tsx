import { Text, View } from "react-native";
import { Shell, Card, useSaved, navigate } from "../platform";
import { Button, u, Grid, Badge, Notice } from "../ui";
export default function Screen() {
  const p = useSaved("profile", {
    role: "Set your role",
    company: "Choose your company",
    minutes: "—",
    days: "—",
    level: "Beginner",
  });
  return (
    <Shell title="Your preparation profile." kicker="PROFILE / YOUR GOALS">
      {p.error && <Notice error>{p.error}</Notice>}
      <Grid>
        <Card>
          <Badge>DEVICE PROFILE</Badge>
          <Text style={u.title}>
            {p.ready ? p.value.role : "Loading profile…"}
          </Text>
          <Text style={u.body}>
            {p.value.company} · {p.value.level}
          </Text>
          <View style={u.divider} />
          <Text style={u.body}>
            {p.value.minutes} minutes daily · {p.value.days}-day preparation
            window
          </Text>
          <Button label="Edit my goal" click={() => navigate("/onboarding")} />
        </Card>
        <Card>
          <Badge tone="green">ACCOUNT & STORAGE</Badge>
          <Text style={u.heading}>Your account and your learning record</Text>
          <Text style={u.body}>
            Your SkillForge account is stored by the backend. Learning progress
            stays on this device while cloud sync is in development.
          </Text>
          <View style={u.row}>
            <Button
              secondary
              label="My account"
              click={() => navigate("/account")}
            />
            <Button secondary label="Log in" click={() => navigate("/login")} />
            <Button
              secondary
              label="Create account"
              click={() => navigate("/signup")}
            />
          </View>
        </Card>
      </Grid>
      <View style={u.row}>
        <Button
          secondary
          label="My progress"
          click={() => navigate("/progress")}
        />
        <Button
          secondary
          label="Privacy and storage"
          click={() => navigate("/settings")}
        />
      </View>
    </Shell>
  );
}
