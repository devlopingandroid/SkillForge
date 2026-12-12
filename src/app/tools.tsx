import { Text } from "react-native";
import { Shell, Card, navigate } from "../platform";
import { Button, u, Grid, Badge } from "../ui";
export default function Screen() {
  return (
    <Shell
      title="Your preparation toolkit."
      kicker="PRACTICE / REFLECT / REFINE"
    >
      <Text style={u.body}>
        Useful tools for each part of your preparation. Start with the one that
        moves your current goal forward.
      </Text>
      <Grid columns={3}>
        {[
          [
            "01",
            "DSA practice",
            "Search, filter, solve and bookmark coding links.",
            "/dsa",
          ],
          [
            "02",
            "Company preparation",
            "Choose your target company and continue its track.",
            "/companies",
          ],
          [
            "03",
            "Resume rater",
            "Rate content, compare job keywords and improve your next application.",
            "/resume",
          ],
          [
            "04",
            "Mock interview",
            "Timed written answers, self-review guides and saved history.",
            "/interview",
          ],
          [
            "05",
            "Preparation roadmap",
            "Follow your next preparation activities.",
            "/plan",
          ],
          [
            "06",
            "Saved questions",
            "Return to coding questions you bookmarked.",
            "/bookmarks",
          ],
          [
            "07",
            "Skill check",
            "Assess foundations and review likely misconceptions.",
            "/assessment",
          ],
          [
            "08",
            "Study guide",
            "Get help with your current preparation.",
            "/coach",
          ],
          [
            "09",
            "Revision",
            "Find your scheduled reviews and continue learning.",
            "/revision",
          ],
          [
            "10",
            "Find jobs & internships",
            "Search from your preparation goal and track your applications.",
            "/jobs",
          ],
          [
            "11",
            "Community draft",
            "Keep a private draft for a future learning discussion.",
            "/community",
          ],
          [
            "12",
            "Your profile",
            "Update your target role, company and study time.",
            "/profile",
          ],
        ].map(([n, title, desc, url]) => (
          <Card key={url}>
            <Badge tone="neutral">{n}</Badge>
            <Text style={u.heading}>{title}</Text>
            <Text style={u.body}>{desc}</Text>
            <Button
              secondary
              label={"Open " + title}
              click={() => navigate(url)}
            />
          </Card>
        ))}
      </Grid>
    </Shell>
  );
}
