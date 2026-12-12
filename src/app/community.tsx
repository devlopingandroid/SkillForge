import { useState } from "react";
import { Text } from "react-native";
import { Shell, Card, Field, useSaved, save, navigate } from "../platform";
import { Button, u } from "../ui";
export default function Screen() {
  const p = useSaved("draft", { text: "" }),
    [message, set] = useState("");
  return (
    <Shell title="Prepare together.">
      <Card>
        <Text style={u.heading}>A space for questions and discoveries</Text>
        <Text style={u.body}>
          Public discussions will open after sign-in and moderation are
          connected. For now, keep a private discussion draft on this device.
        </Text>
        <Button
          secondary
          label="Read community guidelines"
          click={() => navigate("/guidelines")}
        />
      </Card>
      <Card>
        <Text style={u.heading}>Your private draft</Text>
        {p.ready ? (
          <>
            <Field
              label="What would you like to discuss?"
              multiline
              hint="Private draft · up to 500 characters"
              value={p.value.text}
              onChange={(text) => p.set({ text: text.slice(0, 500) })}
            />
            <Text style={u.body}>{p.value.text.length}/500 characters</Text>
            <Button
              label="Save private draft"
              click={() =>
                save("draft", p.value)
                  .then(() =>
                    set("Saved on this device. Nothing was published."),
                  )
                  .catch(() => set("Save failed. Try again."))
              }
            />
            <Button
              secondary
              label="Clear draft"
              click={() =>
                save("draft", { text: "" })
                  .then(() => {
                    p.set({ text: "" });
                    set("Draft cleared.");
                  })
                  .catch(() => set("Could not clear draft."))
              }
            />
          </>
        ) : (
          <Text>{p.error || "Loading draft…"}</Text>
        )}
        {message && <Text accessibilityRole="alert">{message}</Text>}
      </Card>
    </Shell>
  );
}
