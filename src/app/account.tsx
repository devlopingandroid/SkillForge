import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { usePathname } from "expo-router";
import { account } from "../account";
import { Shell, Card, navigate } from "../platform";
import { Button, u, Notice, Badge } from "../ui";
export default function Screen() {
  const [user, set] = useState<{ name: string; email: string }>(),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [revision, retry] = useState(0);
  const path = usePathname();
  useEffect(() => {
    let active = true;
    account("/auth/me")
      .then((value) => {
        if (active) {
          set(value);
          fail("");
        }
      })
      .catch((e) => {
        if (active) {
          set(undefined);
          fail(e.message);
        }
      });
    return () => {
      active = false;
    };
  }, [path, revision]);
  async function logout() {
    if (busy) return;
    wait(true);
    try {
      await account("/auth/logout", {});
      set(undefined);
      navigate("/login");
    } catch (e) {
      fail(e instanceof Error ? e.message : "Could not log out. Please retry.");
    } finally {
      wait(false);
    }
  }
  return (
    <Shell title="Your account." kicker="ACCOUNT / SESSION">
      <Card>
        {user ? (
          <>
            <Badge tone="green">Signed in</Badge>
            <View style={{ gap: 6 }}>
              <Text style={u.heading}>{user.name}</Text>
              <Text style={u.body}>{user.email}</Text>
            </View>
            <View style={u.row}>
              <Button
                secondary
                label="Edit preparation profile"
                click={() => navigate("/onboarding")}
              />
              <Button
                label="Log out"
                disabled={busy}
                click={() => void logout()}
              />
            </View>
          </>
        ) : (
          <>
            <Text style={u.heading}>
              {error ? "Your account needs attention" : "Opening your account…"}
            </Text>
            {error && <Notice error>{error}</Notice>}
            <View style={u.row}>
              <Button label="Log in" click={() => navigate("/login")} />
              <Button
                secondary
                label="Retry account"
                click={() => retry((v) => v + 1)}
              />
            </View>
          </>
        )}
        <Text style={u.body}>
          Learning progress is saved on this device. Cross-device learning sync
          is still in development.
        </Text>
      </Card>
      <Button
        secondary
        label="Return to preparation"
        click={() => navigate("/home")}
      />
    </Shell>
  );
}
