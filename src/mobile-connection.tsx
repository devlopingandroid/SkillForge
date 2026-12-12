import { useEffect, useState } from "react";
import { Platform, Text } from "react-native";
import { getApiBase, setApiBase } from "./account";
import { Card, Field } from "./platform";
import { Button, u, Notice } from "./ui";
export function MobileConnection() {
  const [url, set] = useState(""),
    [message, say] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    getApiBase()
      .then(set)
      .catch(() => say("Could not read connection settings."));
  }, []);
  if (Platform.OS === "web") return null;
  async function save() {
    if (busy) return;
    wait(true);
    try {
      await setApiBase(url);
      say("Server address saved. If the server changed, log in again.");
    } catch (e) {
      say(e instanceof Error ? e.message : "Could not save server address.");
    } finally {
      wait(false);
    }
  }
  async function check() {
    if (busy) return;
    wait(true);
    try {
      const response = await fetch((await getApiBase()) + "/health", {
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw Error();
      const result = await response.json();
      if (result.status !== "ok") throw Error();
      say("Connected to the SkillForge backend.");
    } catch {
      say(
        "Backend unavailable. Use a reachable HTTPS address, or connect by USB and forward port 8000. Offline practice remains available.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <Card>
      <Text style={u.heading}>Backend connection</Text>
      <Text style={u.body}>
        Offline preparation works on this phone. Account and PDF features need
        your running SkillForge backend. Use your deployed HTTPS address, or the
        local USB/emulator setup described in the mobile build guide.
      </Text>
      <Field
        label="SkillForge server URL"
        value={url}
        onChange={set}
        placeholder="https://your-api.example.com"
      />
      <Button
        label="Save server address"
        disabled={busy}
        click={() => void save()}
      />
      <Button
        secondary
        label="Test saved connection"
        disabled={busy}
        click={() => void check()}
      />
      {message && <Notice>{message}</Notice>}
      <Text style={[u.body, { fontSize: 12 }]}>
        Changing servers clears the stored login token. HTTP is allowed only for
        localhost and the Android emulator’s host address.
      </Text>
    </Card>
  );
}
