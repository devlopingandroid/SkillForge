import { Text, View } from "react-native";
import { Shell, Card, useSaved, navigate } from "../platform";
import { Button, u, Grid, Badge } from "../ui";
export default function Screen() {
  const p = useSaved("profile", {
    role: "Software developer",
    company: "Undecided",
    minutes: "30",
    days: "90",
  });
  return (
    <Shell title="Your preparation plan." kicker="ROADMAP / YOUR NEXT STEPS">
      <Card>
        <Badge tone="green">YOUR PREPARATION CONTEXT</Badge>
        <Text style={u.heading}>{p.value.role}</Text>
        <Text style={u.body}>
          {p.value.company} · {p.value.minutes} minutes daily · {p.value.days}
          -day preparation window
        </Text>
        <Text style={[u.body, { fontSize: 13 }]}>
          Use this flexible sequence to organize your preparation. Your
          assessment results determine targeted concept practice.
        </Text>
        <Button
          compact
          secondary
          label="Update plan preferences"
          click={() => navigate("/onboarding")}
        />
      </Card>
      <Grid>
        {[
          [
            "01",
            "Check your foundations",
            "Complete your baseline, review gaps and choose one concept.",
            "/assessment",
          ],
          [
            "02",
            "Company-wise coding practice",
            "Pick a company, filter its questions and record your progress.",
            "/companies",
          ],
          [
            "03",
            "Practice with intent",
            "Work through examples and review the reasoning.",
            "/practice",
          ],
          [
            "04",
            "Return and revise",
            "Review missed practice after one day, correct answers after three.",
            "/revision",
          ],
          [
            "05",
            "Explain your decisions",
            "Practice technical answers and reflect using the review guide.",
            "/interview",
          ],
          [
            "06",
            "Refine your application",
            "Review your resume content and search relevant opportunities.",
            "/resume",
          ],
        ].map(([n, title, desc, url]) => (
          <Card key={n}>
            <View style={u.row}>
              <Badge>{n}</Badge>
              <Text style={u.heading}>{title}</Text>
            </View>
            <Text style={u.body}>{desc}</Text>
            <Button
              secondary
              label={"Open " + title}
              click={() => navigate(url)}
            />
          </Card>
        ))}
      </Grid>
      <Button
        secondary
        label="Explore opportunities"
        click={() => navigate("/jobs")}
      />
    </Shell>
  );
}
