import {
  useEffect,
  useState,
  Children,
  isValidElement,
  cloneElement,
} from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  useWindowDimensions,
  Platform,
  StyleSheet,
  type TextProps,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, usePathname } from "expo-router";
import { database } from "./store";
import { load, type State } from "./learning";
import { Button, u, tokens } from "./ui";
import Head from "expo-router/head";
import { pageMeta } from "./page-meta";
export const navigate = (path: string) => router.push(path as never);
const listeners = new Map<string, Set<(value: unknown) => void>>();
export async function save(key: string, value: unknown) {
  await (
    await database()
  ).runAsync(
    "INSERT OR REPLACE INTO preferences VALUES(?,?)",
    key,
    JSON.stringify(value),
  );
  listeners.get(key)?.forEach((listener) => listener(value));
}
export function useSaved<T>(key: string, fallback: T) {
  const [value, set] = useState(fallback),
    [ready, done] = useState(false),
    [error, fail] = useState("");
  useEffect(() => {
    let active = true;
    let updated = false;
    const listener = (next: unknown) => {
      updated = true;
      set(next as T);
      done(true);
    };
    const group = listeners.get(key) || new Set();
    group.add(listener);
    listeners.set(key, group);
    database()
      .then((db) =>
        db.getAllAsync<{ value: string }>(
          "SELECT value FROM preferences WHERE key=?",
          key,
        ),
      )
      .then((rows) => {
        if (active) {
          if (rows.length && !updated) set(JSON.parse(rows[0].value));
          done(true);
        }
      })
      .catch(() => {
        if (active)
          fail("Saved data could not be loaded. Please reopen this page.");
      });
    return () => {
      active = false;
      group.delete(listener);
    };
  }, [key]);
  return { value, set, ready, error };
}
export function useEvidence() {
  const [state, set] = useState<State>();
  const path = usePathname();
  useEffect(() => {
    database()
      .then(load)
      .then(set)
      .catch(() => {});
  }, [path]);
  return state;
}

export function Field({
  label,
  value,
  onChange,
  secret = false,
  multiline = false,
  hint,
  placeholder,
  onSubmit,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  secret?: boolean;
  multiline?: boolean;
  hint?: string;
  placeholder?: string;
  onSubmit?: () => void;
}) {
  const [visible, toggle] = useState(false);
  return (
    <View style={{ gap: 8, minWidth: 0 }}>
      <Text style={{ fontSize: 13, fontWeight: "600", color: tokens.ink }}>
        {label}
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <TextInput
          accessibilityLabel={label}
          value={value}
          onChangeText={onChange}
          onSubmitEditing={onSubmit}
          secureTextEntry={secret && !visible}
          autoCapitalize={label === "Name" ? "words" : "none"}
          autoCorrect={!secret && !label.toLowerCase().includes("email")}
          keyboardType={
            label.toLowerCase().includes("email")
              ? "email-address"
              : /minutes|days/.test(label)
                ? "number-pad"
                : "default"
          }
          autoComplete={
            secret
              ? "current-password"
              : label === "Email"
                ? "email"
                : label === "Name"
                  ? "name"
                  : "off"
          }
          multiline={multiline}
          placeholder={placeholder}
          placeholderTextColor="#66758B"
          style={[
            u.input,
            { flex: 1, minWidth: 0 },
            multiline && { minHeight: 130, textAlignVertical: "top" },
          ]}
        />
        {secret && (
          <Button
            compact
            secondary
            label={visible ? "Hide" : "Show"}
            click={() => toggle((v) => !v)}
          />
        )}
      </View>
      {hint && (
        <Text style={[u.body, { fontSize: 12, lineHeight: 19 }]}>{hint}</Text>
      )}
    </View>
  );
}
export function Card({ children }: { children: React.ReactNode }) {
  return (
    <View style={u.card}>
      {Children.map(children, (child) =>
        isValidElement<TextProps>(child) &&
        child.type === Text &&
        (StyleSheet.flatten(child.props.style)?.fontSize || 0) >= 20
          ? cloneElement(child, {
              accessibilityRole: "header",
              ...{ "aria-level": 2 },
            })
          : child,
      )}
    </View>
  );
}
const nav = [
  ["Home", "/home", "01"],
  ["DSA", "/dsa", "02"],
  ["Companies", "/companies", "03"],
  ["Tools", "/tools", "04"],
  ["Progress", "/progress", "05"],
];
function activeRoute(path: string, url: string) {
  if (url === "/dsa")
    return ["/dsa", "/explore", "/coding-question", "/bookmarks"].includes(
      path,
    );
  if (url === "/companies") return ["/companies", "/company"].includes(path);
  if (url === "/tools")
    return [
      "/tools",
      "/resume",
      "/interview",
      "/practice",
      "/question",
      "/assessment",
      "/coach",
    ].includes(path);
  if (url === "/progress") return ["/progress", "/revision"].includes(path);
  return path === url;
}
export function Brand() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="SkillForge home"
      onPress={() => navigate("/home")}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        minHeight: 44,
      }}
    >
      <View
        style={{
          height: 32,
          width: 32,
          borderRadius: 9,
          backgroundColor: tokens.blue,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ color: "white", fontSize: 22, fontWeight: "800" }}>
          S
        </Text>
      </View>
      <Text
        style={{
          fontSize: 21,
          fontWeight: "800",
          letterSpacing: -0.8,
          color: tokens.ink,
        }}
      >
        SkillForge<Text style={{ color: tokens.blue }}>.</Text>
      </Text>
    </Pressable>
  );
}
export function Shell({
  title,
  kicker = "YOUR PREPARATION SPACE",
  children,
  auth = false,
}: {
  title: string;
  kicker?: string;
  children: React.ReactNode;
  auth?: boolean;
}) {
  const path = usePathname(),
    { width } = useWindowDimensions(),
    desktop = width >= 1100;
  const meta = pageMeta[path] || ["SkillForge", "Your preparation journey"];
  const authSplit = auth && width >= 1000;
  const pageTitle =
    Platform.OS === "web" ? (
      <h1
        style={{
          fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif',
          fontSize: width < 600 ? 30 : 36,
          lineHeight: 1.2,
          fontWeight: 700,
          color: tokens.ink,
          letterSpacing: "-1px",
          margin: 0,
          overflowWrap: "anywhere",
        }}
      >
        {title}
      </h1>
    ) : (
      <Text
        accessibilityRole="header"
        style={[u.title, { fontSize: width < 600 ? 30 : 36 }]}
      >
        {title}
      </Text>
    );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.canvas }}>
      <Head>
        <title>{meta[0]} · SkillForge</title>
        <meta name="description" content={meta[1]} />
        <meta name="theme-color" content="#294CC8" />
        <meta
          name="robots"
          content={path === "/" ? "index,follow" : "noindex,nofollow"}
        />
      </Head>
      <View style={{ flex: 1, flexDirection: "row" }}>
        {desktop && !auth && (
          <ScrollView
            style={{
              width: 232,
              maxWidth: 232,
              flexGrow: 0,
              borderRightWidth: 1,
              borderColor: tokens.line,
              backgroundColor: "#fff",
            }}
            contentContainerStyle={{ padding: 24, gap: 16, flexGrow: 1 }}
          >
            <Brand />
            <Text style={u.label}>YOUR WORKSPACE</Text>
            <View
              role={Platform.OS === "web" ? "navigation" : undefined}
              style={{ gap: 8 }}
            >
              {nav.map(([label, url, n]) => (
                <NavItem
                  key={url}
                  {...{ label, url, n }}
                  active={activeRoute(path, url)}
                />
              ))}
            </View>
            <View style={u.divider} />
            <Text style={u.label}>MORE TO EXPLORE</Text>
            {[
              ["Preparation plan", "/plan"],
              ["Study guide", "/coach"],
              ["Opportunities", "/jobs"],
              ["Community", "/community"],
            ].map(([label, url]) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={label}
                key={url}
                onPress={() => navigate(url)}
                style={{ minHeight: 44, justifyContent: "center" }}
              >
                <Text
                  style={[
                    u.body,
                    {
                      fontSize: 13,
                      color: path === url ? tokens.blue : tokens.muted,
                    },
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
            <View style={{ flex: 1 }} />
            <View
              style={{
                backgroundColor: "#F3F5FC",
                borderRadius: 12,
                padding: 16,
                gap: 8,
              }}
            >
              <Text style={[u.heading, { fontSize: 15 }]}>
                One focused step.
              </Text>
              <Text style={[u.body, { fontSize: 12, lineHeight: 19 }]}>
                Build your preparation around the time you have.
              </Text>
              <Button
                compact
                secondary
                label="Edit my goal"
                click={() => navigate("/onboarding")}
              />
            </View>
          </ScrollView>
        )}
        <View style={{ flex: 1, minWidth: 0 }}>
          <View
            style={{
              backgroundColor: "#fff",
              borderBottomWidth: 1,
              borderColor: tokens.line,
              paddingHorizontal: width < 600 ? 18 : 32,
              paddingVertical: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            {desktop && !auth ? (
              <Text style={[u.body, { fontSize: 13 }]}>
                Your workspace /{" "}
                <Text style={{ color: tokens.ink, fontWeight: "600" }}>
                  {meta[0]}
                </Text>
              </Text>
            ) : (
              <Brand />
            )}
            <View style={u.row}>
              {desktop && !auth && (
                <Button
                  compact
                  secondary
                  label="Saved questions"
                  click={() => navigate("/bookmarks")}
                />
              )}
              <Button
                compact
                secondary
                label={auth ? "Explore" : "Profile"}
                click={() => navigate(auth ? "/home" : "/profile")}
              />
            </View>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              flexGrow: 1,
              padding: width < 600 ? 18 : 32,
              paddingBottom: 32,
            }}
          >
            <View
              style={{
                width: "100%",
                maxWidth: auth ? 1120 : 1180,
                alignSelf: "center",
                flexDirection: authSplit ? "row" : "column",
                gap: authSplit ? 60 : 24,
              }}
            >
              {authSplit && (
                <View
                  style={{
                    width: "43%",
                    backgroundColor: "#172F66",
                    borderRadius: 22,
                    padding: 38,
                    gap: 25,
                    alignSelf: "flex-start",
                    minHeight: 630,
                    justifyContent: "space-between",
                  }}
                >
                  <View style={{ gap: 18 }}>
                    <Text style={[u.label, { color: "#BFCFFF" }]}>
                      BUILT AROUND YOUR AMBITION
                    </Text>
                    <Text
                      style={{
                        fontSize: 40,
                        lineHeight: 48,
                        color: "white",
                        fontWeight: "700",
                        letterSpacing: -1,
                      }}
                    >
                      A goal is a starting point.{"\n"}Make the next step count.
                    </Text>
                    <Text
                      style={{ fontSize: 16, lineHeight: 26, color: "#D6E1FB" }}
                    >
                      Connect your practice, company preparation and progress in
                      one thoughtful workspace.
                    </Text>
                  </View>
                  <View style={{ gap: 12 }}>
                    {[
                      ["01", "Understand your starting point"],
                      ["02", "Practice with a clear purpose"],
                      ["03", "Return, reflect and improve"],
                    ].map(([n, t]) => (
                      <View
                        key={n}
                        style={{
                          flexDirection: "row",
                          gap: 14,
                          alignItems: "center",
                          paddingVertical: 16,
                          borderTopWidth: 1,
                          borderColor: "#3B5180",
                        }}
                      >
                        <Text
                          style={{
                            color: "#BACBFF",
                            fontSize: 12,
                            fontWeight: "700",
                          }}
                        >
                          {n}
                        </Text>
                        <Text style={{ color: "white", fontSize: 15, flex: 1 }}>
                          {t}
                        </Text>
                      </View>
                    ))}
                  </View>
                  <Text
                    style={{ fontSize: 12, lineHeight: 20, color: "#C0CEEB" }}
                  >
                    Your pace. Your preparation. Your next opportunity.
                  </Text>
                </View>
              )}
              <View
                role={Platform.OS === "web" ? "main" : undefined}
                style={{
                  flex: 1,
                  minWidth: 0,
                  maxWidth: auth ? 560 : undefined,
                  alignSelf: auth ? "center" : "auto",
                  width: "100%",
                  gap: 22,
                }}
              >
                <View style={{ gap: 10, marginBottom: 2 }}>
                  <Text style={u.label}>{kicker}</Text>
                  {pageTitle}
                </View>
                {children}
                <View
                  style={{
                    marginTop: 22,
                    paddingTop: 20,
                    borderTopWidth: 1,
                    borderColor: tokens.line,
                    flexDirection: "row",
                    flexWrap: "wrap",
                    gap: 16,
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ fontSize: 12, color: tokens.muted }}>
                    SkillForge · Prepare with purpose.
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Privacy and storage"
                    onPress={() => navigate("/settings")}
                    style={{ minHeight: 40, justifyContent: "center" }}
                  >
                    <Text style={{ fontSize: 12, color: tokens.blue }}>
                      Privacy & storage ↗
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </ScrollView>
          {!desktop && !auth && (
            <View
              role={Platform.OS === "web" ? "navigation" : undefined}
              style={{
                flexDirection: "row",
                backgroundColor: "white",
                borderTopWidth: 1,
                borderColor: tokens.line,
                paddingVertical: 8,
                paddingBottom: 10,
              }}
            >
              {nav.map(([label, url, n]) => (
                <Pressable
                  key={url}
                  accessibilityRole="button"
                  aria-current={activeRoute(path, url) ? "page" : undefined}
                  accessibilityLabel={label}
                  onPress={() => navigate(url)}
                  style={{
                    flex: 1,
                    minHeight: 52,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                  }}
                >
                  <View
                    style={{
                      width: 25,
                      height: 22,
                      borderRadius: 6,
                      backgroundColor: activeRoute(path, url)
                        ? "#EAF0FF"
                        : "transparent",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "700",
                        color: activeRoute(path, url) ? tokens.blue : "#65748C",
                      }}
                    >
                      {n}
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: activeRoute(path, url) ? "700" : "500",
                      color: activeRoute(path, url)
                        ? tokens.blue
                        : tokens.muted,
                    }}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}
function NavItem({
  label,
  url,
  n,
  active,
}: {
  label: string;
  url: string;
  n: string;
  active: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-current={active ? "page" : undefined}
      onPress={() => navigate(url)}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        padding: 13,
        minHeight: 48,
        borderRadius: 9,
        backgroundColor: active ? "#EDF1FF" : "transparent",
      }}
    >
      <Text
        style={{
          fontSize: 11,
          color: active ? tokens.blue : "#65748C",
          fontWeight: "700",
        }}
      >
        {n}
      </Text>
      <Text
        style={{
          fontSize: 14,
          fontWeight: active ? "700" : "500",
          color: active ? tokens.blue : tokens.muted,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function Page({
  children,
  home,
}: {
  children: React.ReactNode;
  home?: () => void;
}) {
  return (
    <Shell
      title="Your learning notebook"
      kicker="SKILL CHECK / PRACTICE / REVISION"
    >
      {home && (
        <Button secondary compact label="Back to notebook" click={home} />
      )}
      {children}
    </Shell>
  );
}
