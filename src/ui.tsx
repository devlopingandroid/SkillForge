import {
  Text,
  View,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import type { ReactNode } from "react";
export const tokens = {
  ink: "#182B4D",
  muted: "#566781",
  blue: "#294CC8",
  canvas: "#F5F6FA",
  line: "#DFE4EE",
  mint: "#E4F3EC",
  green: "#21634B",
};
export function Button({
  label,
  click,
  secondary = false,
  active,
  disabled = false,
  compact = false,
  text,
  expanded,
}: {
  label: string;
  click: () => void;
  secondary?: boolean;
  active?: boolean;
  disabled?: boolean;
  compact?: boolean;
  text?: string;
  expanded?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      accessibilityLabel={label}
      accessibilityState={{ disabled, expanded }}
      aria-pressed={active}
      aria-expanded={expanded}
      onPress={click}
      style={({ pressed }) => [
        u.button,
        secondary && u.secondary,
        compact && { paddingVertical: 10, paddingHorizontal: 14 },
        active && { backgroundColor: "#EAF0FF", borderColor: tokens.blue },
        disabled && { opacity: 0.45 },
        pressed && !disabled && { opacity: 0.75 },
      ]}
    >
      <Text
        style={{
          fontWeight: "600",
          fontSize: compact ? 13 : 14,
          lineHeight: 20,
          textAlign: "center",
          color: secondary || active ? tokens.ink : "#fff",
          flexShrink: 1,
        }}
      >
        {text || label}
      </Text>
    </Pressable>
  );
}
export function Grid({
  children,
  columns = 2,
}: {
  children: ReactNode;
  columns?: number;
}) {
  const { width } = useWindowDimensions();
  const wide = width >= 1050,
    medium = width >= 680;
  return (
    <View
      style={{
        flexDirection: medium ? "row" : "column",
        flexWrap: "wrap",
        gap: 18,
      }}
    >
      {(Array.isArray(children) ? children : [children])
        .flat()
        .map((child, i) =>
          child ? (
            <View
              key={i}
              style={{
                width: medium
                  ? wide && columns === 3
                    ? "31.8%"
                    : "48.4%"
                  : "100%",
                flexGrow: 1,
                minWidth: 0,
              }}
            >
              {child}
            </View>
          ) : null,
        )}
    </View>
  );
}
export function Badge({
  children,
  tone = "blue",
}: {
  children: ReactNode;
  tone?: "blue" | "green" | "neutral";
}) {
  return (
    <View
      style={{
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 6,
        backgroundColor:
          tone === "green"
            ? tokens.mint
            : tone === "blue"
              ? "#EDF0FC"
              : "#F0F2F6",
      }}
    >
      <Text
        style={{
          fontSize: 12,
          lineHeight: 18,
          color:
            tone === "green"
              ? tokens.green
              : tone === "blue"
                ? "#304BA8"
                : tokens.muted,
          fontWeight: "600",
        }}
      >
        {children}
      </Text>
    </View>
  );
}
export function Notice({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  return (
    <View
      accessibilityRole={error ? "alert" : undefined}
      style={{
        borderRadius: 10,
        padding: 14,
        borderWidth: 1,
        borderColor: error ? "#F0CBCB" : tokens.line,
        backgroundColor: error ? "#FFF3F2" : "#F0F3F9",
      }}
    >
      <Text style={[u.body, error && { color: "#8F2925" }]}>{children}</Text>
    </View>
  );
}
export const u = StyleSheet.create({
  title: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "700",
    color: tokens.ink,
    letterSpacing: -0.8,
    flexShrink: 1,
  },
  body: { fontSize: 15, lineHeight: 24, color: tokens.muted, flexShrink: 1 },
  label: {
    fontSize: 11,
    lineHeight: 17,
    fontWeight: "700",
    letterSpacing: 1.4,
    color: "#4260A3",
  },
  card: {
    backgroundColor: "white",
    padding: 24,
    borderRadius: 16,
    gap: 16,
    borderWidth: 1,
    borderColor: tokens.line,
    minWidth: 0,
  },
  heading: {
    fontSize: 20,
    fontWeight: "600",
    lineHeight: 28,
    color: tokens.ink,
    flexShrink: 1,
  },
  button: {
    backgroundColor: tokens.blue,
    borderWidth: 1,
    borderColor: tokens.blue,
    borderRadius: 9,
    paddingVertical: 13,
    paddingHorizontal: 18,
    minHeight: 46,
    justifyContent: "center",
    alignItems: "center",
    maxWidth: "100%",
  },
  secondary: { backgroundColor: "#fff", borderColor: "#D8DFEB" },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    alignItems: "center",
  },
  divider: { height: 1, backgroundColor: tokens.line },
  input: {
    borderWidth: 1,
    borderColor: "#8795AB",
    borderRadius: 9,
    padding: 14,
    fontSize: 15,
    lineHeight: 23,
    color: tokens.ink,
    backgroundColor: "#fff",
    minHeight: 48,
  },
  metric: {
    fontSize: 30,
    fontWeight: "700",
    letterSpacing: -0.7,
    color: tokens.ink,
  },
});
