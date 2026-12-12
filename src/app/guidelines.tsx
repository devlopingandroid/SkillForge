import { Text } from "react-native";
import { Shell, Card } from "../platform";
import { u } from "../ui";
export default function Screen() {
  return (
    <Shell title="Learn respectfully.">
      <Card>
        {[
          "Explain your doubt and what you have tried.",
          "Credit sources and avoid copying paid material.",
          "Keep contact details and credentials private.",
          "No harassment, spam or misleading job offers.",
          "Public posting requires reporting, blocking and moderation controls before launch.",
        ].map((x) => (
          <Text key={x} style={u.body}>
            • {x}
          </Text>
        ))}
      </Card>
    </Shell>
  );
}
