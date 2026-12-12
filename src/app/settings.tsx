import { Text } from "react-native";
import { Shell, Card } from "../platform";
import { u } from "../ui";
import { MobileConnection } from "../mobile-connection";
export default function Screen() {
  return (
    <Shell title="Your data stays yours.">
      <Card>
        <Text style={u.heading}>Local storage</Text>
        <Text style={u.body}>
          Goals, answers, revisions and drafts are stored in this app’s SQLite
          database. Clearing app or browser data removes them. There is no cloud
          backup yet.
        </Text>
        <Text style={u.heading}>Privacy</Text>
        <Text style={u.body}>
          No analytics are collected. Login forms send credentials to your
          configured SkillForge API. Password hashes and sessions are stored by
          that server. Job searches open external websites.
        </Text>
        <Text style={u.heading}>Learning content</Text>
        <Text style={u.body}>
          The assessment contains original sample questions. Scores describe a
          small question sample. AI guidance and public community posting are
          unavailable until services are connected.
        </Text>
      </Card>
      <MobileConnection />
    </Shell>
  );
}
