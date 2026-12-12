const { test, expect } = require("@playwright/test");
test("authentication, goals, screens and private draft", async ({ page }) => {
  await page.goto("http://127.0.0.1:8174");
  await page.getByRole("button", { name: "Get started", exact: true }).click();
  await page.getByLabel("Email", { exact: true }).fill("student@example.com");
  await page.getByLabel("Password", { exact: true }).fill("temporary123");
  await page.getByLabel("Name", { exact: true }).fill("Test Student");
  await page
    .getByLabel("Email", { exact: true })
    .fill("pilot-" + Date.now() + "@example.com");
  await page
    .getByRole("button", { name: "Create account", exact: true })
    .click();
  await expect(
    page.getByText("Make the plan yours.", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Target role", { exact: true }).fill("Frontend intern");
  await page.getByRole("button", { name: "Save my goal", exact: true }).click();
  await expect(
    page.getByText("Frontend intern", { exact: true }),
  ).toBeVisible();
  await page.goto("http://127.0.0.1:8174/community");
  await page
    .getByLabel("What would you like to discuss?", { exact: true })
    .fill("How should I practice arrays?");
  await page
    .getByRole("button", { name: "Save private draft", exact: true })
    .click();
  await expect(
    page.getByText("Saved on this device. Nothing was published."),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByLabel("What would you like to discuss?", { exact: true }),
  ).toHaveValue("How should I practice arrays?");
  for (const [url, text] of [
    ["practice", "Practice with purpose."],
    ["coach", "Your preparation companion."],
    ["jobs", "Find your next opportunity."],
    ["profile", "Your preparation profile."],
    ["progress", "See how far you’ve come."],
    ["plan", "Your preparation plan."],
    ["revision", "Make it stick."],
    ["login", "Welcome back."],
    ["forgot-password", "Recover your account."],
    ["settings", "Your data stays yours."],
  ]) {
    await page.goto("http://127.0.0.1:8174/" + url);
    await expect(page.getByText(text, { exact: true })).toBeVisible();
  }
});
