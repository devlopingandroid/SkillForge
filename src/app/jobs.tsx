import { useState } from "react";
import { Text, View, Linking } from "react-native";
import { Shell, Card, Field, useSaved, save, navigate } from "../platform";
import { Button, u, Badge, Notice, Grid } from "../ui";
import {
  portals,
  roleSkills,
  jobSearch,
  safeJobUrl,
  type JobTarget,
} from "../career";
export default function Screen() {
  const profile = useSaved("profile", {
    role: "Software developer",
    company: "Not decided",
    level: "Beginner",
  });
  const targets = useSaved<JobTarget[]>("job-targets", []);
  const [roleOverride, setRole] = useState<string | null>(null),
    [city, setCity] = useState(""),
    [kind, setKind] = useState("Internship"),
    [skillsOverride, setSkills] = useState<string | null>(null);
  const role = roleOverride ?? profile.value.role;
  const skills = skillsOverride ?? roleSkills(role).slice(0, 2).join(", ");
  const [company, setCompany] = useState(""),
    [url, setUrl] = useState(""),
    [description, setDescription] = useState(""),
    [message, say] = useState(""),
    [busy, wait] = useState(false);
  async function open(link: string) {
    try {
      say("");
      await Linking.openURL(link);
    } catch {
      say("Could not open the browser. Check your connection.");
    }
  }
  async function update(next: JobTarget[]) {
    if (busy || !targets.ready) return;
    wait(true);
    try {
      await save("job-targets", next);
      say("");
      return true;
    } catch {
      say("Could not save your targets. Please retry.");
      return false;
    } finally {
      wait(false);
    }
  }
  async function add() {
    if (busy || !targets.ready) return;
    try {
      if (!role.trim() || !company.trim())
        throw Error("Enter a role and company to save a target.");
      if (
        role.length > 150 ||
        company.length > 150 ||
        description.length > 15000 ||
        url.length > 2000
      )
        throw Error("Shorten the role, company, URL or description.");
      const link = safeJobUrl(url);
      if (targets.value.length >= 50)
        throw Error(
          "You can track 50 targets. Remove a finished target first.",
        );
      if (link && targets.value.some((t) => t.url === link))
        throw Error("This opportunity is already saved.");
      if (
        await update([
          {
            id: Date.now().toString(),
            role: role.trim(),
            company: company.trim(),
            url: link,
            description: description.trim(),
            status: "Saved",
            date: new Date().toISOString(),
          },
          ...targets.value,
        ])
      ) {
        setUrl("");
        setDescription("");
      }
    } catch (e) {
      say(e instanceof Error ? e.message : "Could not save opportunity.");
    }
  }
  return (
    <Shell
      title="Target your next opportunity."
      kicker="CAREER / FIND & PREPARE"
    >
      <View
        style={{
          backgroundColor: "#142957",
          padding: 22,
          borderRadius: 22,
          gap: 14,
        }}
      >
        <Badge tone="green">FROM PREPARATION TO APPLICATION</Badge>
        <Text
          style={[u.heading, { color: "white", fontSize: 25, lineHeight: 32 }]}
        >
          {profile.value.role}
        </Text>
        <Text style={[u.body, { color: "#D1DDF0" }]}>
          Find a role, save its requirements and focus your preparation around
          it.
        </Text>
        <View style={u.row}>
          <Badge tone="neutral">{targets.value.length} tracked</Badge>
          <Badge tone="neutral">
            {targets.value.filter((t) => t.status === "Applied").length} applied
          </Badge>
        </View>
      </View>
      <Card>
        <Text style={u.heading}>Search from your preparation goal</Text>
        <Text style={u.body}>
          Goal: {profile.value.company} · {profile.value.level}
        </Text>
        <Field label="Target role" value={role} onChange={setRole} />
        <Field
          label="City or remote"
          value={city}
          onChange={setCity}
          placeholder="e.g. Bengaluru or remote"
        />
        <View style={u.row}>
          {["Internship", "Entry level", "Any"].map((k) => (
            <Button
              key={k}
              compact
              secondary
              active={kind === k}
              label={k}
              click={() => setKind(k)}
            />
          ))}
        </View>
        <Field
          label="Search skills (editable)"
          value={skills}
          onChange={setSkills}
          hint="Suggested from your role, not verified skills. Keep only keywords you can demonstrate."
        />
        <Button
          compact
          secondary
          label="Update preparation goal"
          click={() => navigate("/onboarding")}
        />
      </Card>
      {(message || targets.error || profile.error) && (
        <Notice error>{message || targets.error || profile.error}</Notice>
      )}
      <Grid>
        {portals.map((p) => (
          <Card key={p.name}>
            <View style={u.row}>
              <View
                style={{
                  backgroundColor: p.color,
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{ color: "white", fontWeight: "800", fontSize: 19 }}
                >
                  {p.name[0]}
                </Text>
              </View>
              <Text style={u.heading}>{p.name}</Text>
            </View>
            <Text style={u.body}>{p.note}</Text>
            <Button
              label={"Find roles on " + p.name}
              click={() => {
                if (!role.trim()) {
                  say("Enter a role before searching.");
                  return;
                }
                void open(jobSearch(p.domain, role, city, kind, skills));
              }}
            />
            <Button
              compact
              secondary
              label={"Open " + p.name + " directly"}
              click={() => void open(p.url)}
            />
            <Text style={[u.body, { fontSize: 12 }]}>
              Find roles opens a Google search limited to this portal. Check
              listing dates and eligibility on the source site.
            </Text>
          </Card>
        ))}
      </Grid>
      <Card>
        <Badge>YOUR SHORTLIST</Badge>
        <Text style={u.heading}>Save an opportunity</Text>
        <Text style={u.body}>
          Copy a listing link and requirements from a portal. The target role
          entered above is saved with it.
        </Text>
        <Field label="Company" value={company} onChange={setCompany} />
        <Field
          label="Job listing URL (optional)"
          value={url}
          onChange={setUrl}
          placeholder="https://…"
        />
        <Field
          label="Job description (optional)"
          value={description}
          onChange={setDescription}
          multiline
          hint="Used locally to rate your resume against this target."
        />
        <Button
          label="Save job target"
          disabled={busy || !targets.ready}
          click={() => void add()}
        />
      </Card>
      <Text style={u.heading}>Your application tracker</Text>
      {targets.ready && !targets.value.length && (
        <Notice>
          No saved targets yet. Explore a portal, then save a role and its
          requirements.
        </Notice>
      )}
      {targets.value.map((t) => (
        <Card key={t.id}>
          <Badge tone={t.status === "Interview" ? "green" : "blue"}>
            {t.status}
          </Badge>
          <Text style={u.heading}>{t.role}</Text>
          <Text style={u.body}>{t.company}</Text>
          <View style={u.row}>
            {(["Saved", "Preparing", "Applied", "Interview"] as const).map(
              (status) => (
                <Button
                  compact
                  secondary
                  key={status}
                  active={t.status === status}
                  label={status}
                  disabled={busy}
                  click={() =>
                    void update(
                      targets.value.map((x) =>
                        x.id === t.id ? { ...x, status } : x,
                      ),
                    )
                  }
                />
              ),
            )}
          </View>
          {t.url && (
            <Button
              secondary
              label="Open listing"
              click={() => void open(t.url)}
            />
          )}
          <Button
            label="Rate resume for this target"
            click={() => navigate("/resume?target=" + encodeURIComponent(t.id))}
          />
          <Button
            compact
            secondary
            label="Remove target"
            disabled={busy}
            click={() =>
              void update(targets.value.filter((x) => x.id !== t.id))
            }
          />
        </Card>
      ))}
    </Shell>
  );
}
