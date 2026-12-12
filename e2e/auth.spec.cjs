const { test, expect } = require("@playwright/test");
test("real signup, cookie persistence, logout and login", async ({ page }) => {
  const email = "auth-" + Date.now() + "@example.com";
  await page.goto("http://127.0.0.1:8174/signup");
  await page.getByLabel("Name", { exact: true }).fill("Backend Student");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill("test-password-123");
  await page
    .getByRole("button", { name: "Create account", exact: true })
    .click();
  await expect(
    page.getByText("Make the plan yours.", { exact: true }),
  ).toBeVisible();
  await page.goto("http://127.0.0.1:8174/account");
  await expect(
    page.getByText(email, { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText(email, { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Log out", exact: true }).click();
  await expect(page.getByText("Welcome back.", { exact: true })).toBeVisible();
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill("test-password-123");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(
    page.getByText(email, { exact: true }).filter({ visible: true }),
  ).toBeVisible();
});
