import { useState, useRef } from "react";
import { Text, View } from "react-native";
import { Shell, Field, Card, navigate } from "./platform";
import { Button, u, Notice, Badge } from "./ui";
import { account } from "./account";
export default function Auth({ mode }: { mode: "login" | "signup" | "reset" }) {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [name, setName] = useState(""),
    [error, setError] = useState(""),
    [busy, wait] = useState(false);
  const lock = useRef(false);
  async function submit() {
    if (lock.current) return;
    const normalized = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setError("Enter a valid email address.");
      return;
    }
    if (mode !== "reset" && (password.length < 8 || password.length > 128)) {
      setError("Use a password between 8 and 128 characters.");
      return;
    }
    if (mode === "signup" && (!name.trim() || name.trim().length > 100)) {
      setError("Enter your name, up to 100 characters.");
      return;
    }
    lock.current = true;
    wait(true);
    setError("");
    try {
      await account(
        mode === "reset" ? "/auth/forgot-password" : "/auth/" + mode,
        {
          email: normalized,
          ...(mode !== "reset" ? { password } : {}),
          ...(mode === "signup" ? { name: name.trim() } : {}),
        },
      );
      setPassword("");
      navigate(mode === "signup" ? "/onboarding" : "/account");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Account request failed. Please try again.",
      );
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  return (
    <Shell
      title={
        mode === "signup"
          ? "Your next chapter starts here."
          : mode === "reset"
            ? "Recover your account."
            : "Welcome back."
      }
      auth
      kicker={
        mode === "signup"
          ? "MAKE ROOM FOR YOUR NEXT OPPORTUNITY"
          : "YOUR SKILLFORGE ACCOUNT"
      }
    >
      <Text style={u.body}>
        {mode === "reset"
          ? "Need access to your account? Recovery depends on the configured email service."
          : "Keep your goals, practice and guidance together."}
      </Text>
      <Card>
        <View style={{ gap: 7 }}>
          <Text accessibilityRole="header" aria-level={2} style={u.heading}>
            {mode === "signup"
              ? "Create account"
              : mode === "reset"
                ? "Reset password"
                : "Log in"}
          </Text>
          <Text style={u.body}>
            {mode === "signup"
              ? "A few details to get started."
              : mode === "reset"
                ? "Enter the email address you used to sign up."
                : "Continue with your email and password."}
          </Text>
        </View>
        {mode === "signup" && (
          <Field
            label="Name"
            value={name}
            onChange={setName}
            placeholder="Your name"
          />
        )}
        <Field
          label="Email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
        />
        {mode !== "reset" && (
          <Field
            label="Password"
            onSubmit={() => void submit()}
            value={password}
            onChange={setPassword}
            secret
            hint={
              mode === "signup"
                ? "Use 8–128 characters. Choose a password unique to this account."
                : undefined
            }
          />
        )}
        {mode === "login" && (
          <View style={{ alignSelf: "flex-end" }}>
            <Button
              compact
              secondary
              label="Forgot password?"
              click={() => navigate("/forgot-password")}
            />
          </View>
        )}
        {!!error && <Notice error>{error}</Notice>}
        {busy && (
          <Text accessibilityLiveRegion="polite" style={u.body}>
            Connecting to your account…
          </Text>
        )}
        <Button
          disabled={busy}
          label={
            mode === "signup"
              ? "Create account"
              : mode === "reset"
                ? "Send reset link"
                : "Log in"
          }
          click={() => void submit()}
        />
        <View style={u.divider} />
        <Button
          compact
          secondary
          label={
            mode === "signup" ? "Already have an account?" : "Create an account"
          }
          click={() => navigate(mode === "signup" ? "/login" : "/signup")}
        />
      </Card>
      <View style={{ gap: 12 }}>
        <Badge tone="green">You can start without an account</Badge>
        <Text style={[u.body, { fontSize: 13 }]}>
          Practice and saved learning progress work on this device. Cross-device
          learning sync is still in development.
        </Text>
        <Button
          secondary
          label="Continue on this device"
          click={() => navigate("/onboarding")}
        />
      </View>
    </Shell>
  );
}
