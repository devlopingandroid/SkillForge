import { Text, View } from "react-native";
import { Shell, navigate } from "../platform";
import { Button } from "../ui";
export default function Welcome() {
  return (
    <Shell
      title="Your ambition. A clearer path."
      kicker="ASSESS · PREPARE · GROW"
      auth
    >
      <View style={{ backgroundColor: "#142957", borderRadius: 24, padding: 24, gap: 20, overflow: "hidden" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View style={{ width: 8, height: 8, borderRadius: 8, backgroundColor: "#80E1BD" }} />
          <Text style={{ color: "#B8CCE9", fontSize: 12, fontWeight: "700", letterSpacing: 1 }}>YOUR CAREER, IN MOTION</Text>
        </View>
        <Text style={{ color: "white", fontSize: 34, lineHeight: 40, fontWeight: "800", letterSpacing: -1.2 }}>
          Turn your next role into a clear plan.
        </Text>
        <Text style={{ color: "#D1DDF0", fontSize: 16, lineHeight: 25 }}>
          Discover what you know. Practice the gaps. Walk into interviews ready.
        </Text>
        <View style={{ backgroundColor: "#1E3A70", borderColor: "#36558C", borderWidth: 1, borderRadius: 16, padding: 16, gap: 14 }}>
          {["01  Assess your starting point", "02  Prepare with focused practice", "03  Revise, retest and grow"].map((step, i) => (
            <View key={step} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: i === 0 ? "#80E1BD" : "#29466F", alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 12, fontWeight: "800", color: i === 0 ? "#142957" : "#D1DDF0" }}>{i + 1}</Text>
              </View>
              <Text style={{ flex: 1, color: "white", fontSize: 14, fontWeight: "600" }}>{step.slice(4)}</Text>
            </View>
          ))}
        </View>
        <Button label="Build my preparation plan" click={() => navigate("/signup")} />
        <Text style={{ color: "#B8CCE9", fontSize: 12, textAlign: "center" }}>Free to begin · Your progress stays on this device</Text>
      </View>
      <Button
        secondary
        label="Explore the app first"
        click={() => navigate("/home")}
      />
    </Shell>
  );
}
