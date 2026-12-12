import { Text, View } from "react-native";
import { Shell, Card, useEvidence, navigate } from "../platform";
import { Button, u, Notice, Badge } from "../ui";
export default function Screen() {
  const s = useEvidence();
  return (
    <Shell
      title="Your preparation companion."
      kicker="GUIDANCE / START WITH YOUR CONTEXT"
    >
      <Text style={u.body}>
        Use your own assessment evidence to choose a useful next step. These
        explanations are available locally.
      </Text>
      <Card>
        <Badge tone="green">YOUR CURRENT FOCUS</Badge>
        <Text style={u.heading}>
          {s?.id ? s.skill : "Find your starting point"}
        </Text>
        <Text style={u.body}>
          {s?.id
            ? s.missed.length
              ? s.missed
                  .map((tag) => s.items.find((q) => q.tag === tag)?.hint)
                  .join("\n\n")
              : "Your latest sampled questions were answered correctly. Reinforce those concepts with practice, then check them again with a retest."
            : "Start with a short skill check to connect your preparation to actual answers."}
        </Text>
        <View style={u.row}>
          <Button
            label="Continue preparation"
            click={() => navigate("/assessment")}
          />
          <Button
            secondary
            label="Explore DSA practice"
            click={() => navigate("/dsa")}
          />
        </View>
      </Card>
      <Card>
        <Badge tone="neutral">AI COACH / NOT CONNECTED</Badge>
        <Text style={u.heading}>Guidance grounded in your progress</Text>
        <Text style={u.body}>
          Conversational AI coaching is not connected in this build. A coaching
          API route and a configured server-side Gemini provider are required
          before chat can be enabled.
        </Text>
        <Notice>
          Your local explanations, practice and revision remain available. No
          learner question is sent to an AI provider from this page.
        </Notice>
      </Card>
    </Shell>
  );
}
