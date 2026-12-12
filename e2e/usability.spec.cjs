const { test, expect } = require("@playwright/test");
test("form validation, password visibility, filters and link destinations", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:8174/signup");
  await page
    .getByRole("button", { name: "Create account", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText(
    "Enter a valid email address.",
  );
  await page
    .getByLabel("Password", { exact: true })
    .fill("not-a-real-password");
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute(
    "type",
    "password",
  );
  await page.getByRole("button", { name: "Show", exact: true }).click();
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute(
    "type",
    "text",
  );
  await page.getByRole("button", { name: "Hide", exact: true }).click();
  await page.goto("http://127.0.0.1:8174/onboarding");
  await page.getByLabel("Daily study minutes", { exact: true }).fill("0");
  await page.getByRole("button", { name: "Save my goal", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Daily study time");
  await page.goto("http://127.0.0.1:8174/dsa");
  await page.getByRole("button", { name: "More filters", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Fewer filters", exact: true }),
  ).toHaveAttribute("aria-expanded", "true");
  await page
    .getByLabel("Company filter (exact name)", { exact: true })
    .fill("amaz");
  await page
    .getByRole("button", { name: "Filter Amazon", exact: true })
    .click();
  await expect(page.locator("h1")).toHaveText("Amazon preparation");
  await page.getByRole("button", { name: "Easy", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Easy", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("button", { name: "Clear all filters", exact: true })
    .click();
  await expect(page.locator("h1")).toHaveText("DSA question library");
  await page.goto("http://127.0.0.1:8174/jobs");
  await page.getByLabel("Role", { exact: true }).fill("");
  await page
    .getByRole("button", { name: "Search LinkedIn", exact: true })
    .click();
  await expect(
    page.getByText("Enter a role before searching.", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Role", { exact: true }).fill("React intern");
  await page.route("https://www.google.com/**", (r) =>
    r.fulfill({ body: "External search test", contentType: "text/html" }),
  );
  const opened = page.waitForEvent("popup");
  await page
    .getByRole("button", { name: "Search LinkedIn", exact: true })
    .click();
  const popup = await opened;
  await expect.poll(() => popup.url()).toContain("linkedin.com");
  await popup.close();
  await page.goto("http://127.0.0.1:8174/coding-question?id=two-sum");
  await page.route("https://leetcode.com/**", (r) =>
    r.fulfill({ body: "Source question test", contentType: "text/html" }),
  );
  const source = page.waitForEvent("popup");
  await page
    .getByRole("button", { name: "Open on LeetCode", exact: true })
    .click();
  const problem = await source;
  await expect
    .poll(() => problem.url())
    .toContain("leetcode.com/problems/two-sum");
  await problem.close();
});
test("unavailable account server gives an actionable error", async ({
  page,
}) => {
  await page.route("http://127.0.0.1:8000/auth/login", (r) => r.abort());
  await page.goto("http://127.0.0.1:8174/login");
  await page.getByLabel("Email", { exact: true }).fill("student@example.com");
  await page
    .getByLabel("Password", { exact: true })
    .fill("not-a-real-password");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Cannot reach the account server",
  );
  await expect(
    page.getByRole("button", { name: "Log in", exact: true }),
  ).toBeEnabled();
});
