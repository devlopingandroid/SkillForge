const { test, expect } = require("@playwright/test");
test("learn, reload and retest", async ({ page }) => {
  page.on("pageerror", (e) => console.log(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 200));
  });
  await page.goto("http://127.0.0.1:8174/assessment");
  const steps = [
    "JavaScript",
    "Continue Skill check",
    "1",
    "Submit answer",
    "1",
    "Submit answer",
    "Start practice",
    "5",
    "Submit answer",
    "See progress",
    "Review early",
    "5",
    "Submit answer",
    "See progress",
    "Continue Retest",
    "1",
    "Submit answer",
    "7",
    "Submit answer",
  ];
  for (const [i, name] of steps.entries()) {
    if (i === 10) {
      await expect(
        page.getByText("Review early", { exact: true }),
      ).toBeVisible();
      await page.reload();
    }
    if (i === 6) await expect(page.getByText("POSSIBLE MIX-UP")).toBeVisible();
    await page
      .getByRole("button", { name, exact: true })
      .click({ timeout: 15000 });
  }
  await expect(page.getByText("2 / 2 correct")).toBeVisible();
});
