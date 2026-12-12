import { Text } from "react-native";
import { Shell, Card, navigate } from "../platform";
import { Button, u } from "../ui";
export default function Missing() {
  return (
    <Shell title="Let’s get you back on track." kicker="PAGE NOT FOUND">
      <Card>
        <Text style={u.heading}>This page isn’t available</Text>
        <Text style={u.body}>
          The address may have changed. Return to your preparation dashboard or
          browse the coding library.
        </Text>
        <Button label="Go to dashboard" click={() => navigate("/home")} />
        <Button
          secondary
          label="Browse coding questions"
          click={() => navigate("/dsa")}
        />
      </Card>
    </Shell>
  );
}
