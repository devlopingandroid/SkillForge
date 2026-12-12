const { test, expect } = require("@playwright/test");
const routes = [
  "/",
  "/home",
  "/login",
  "/signup",
  "/forgot-password",
  "/onboarding",
  "/account",
  "/profile",
  "/settings",
  "/dsa",
  "/companies",
  "/company?name=Amazon",
  "/company?name=Missing",
  "/coding-question?id=two-sum",
  "/coding-question?id=missing",
  "/question?id=references-1",
  "/question?id=missing",
  "/bookmarks",
  "/tools",
  "/resume",
  "/interview",
  "/practice",
  "/assessment",
  "/progress",
  "/revision",
  "/plan",
  "/roadmap",
  "/explore",
  "/practice-dashboard",
  "/coach",
  "/community",
  "/guidelines",
  "/jobs",
  "/unavailable",
];
for (const [name, width, height] of [
  ["phone", 390, 844],
  ["tablet", 768, 1024],
  ["desktop", 1440, 1000],
]) {
  test(
    name + " route layout and accessibility audit",
    async ({ page }, info) => {
      test.setTimeout(240000);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.setViewportSize({ width, height });
      for (const route of routes) {
        await page.goto("http://127.0.0.1:8174" + route);
        await expect(page.locator("h1")).toBeVisible();
        await expect(page.locator("main,[role=main]")).toHaveCount(1);
        await expect(page).toHaveTitle(/SkillForge/);
        const overflow = await page
          .locator("h1,button,input,textarea,[role=button]")
          .evaluateAll((els) =>
            els
              .filter((el) => {
                const r = el.getBoundingClientRect();
                const s = getComputedStyle(el);
                return (
                  r.width > 0 &&
                  r.height > 0 &&
                  s.visibility !== "hidden" &&
                  (r.left < -2 || r.right > innerWidth + 2)
                );
              })
              .map(
                (el) =>
                  el.textContent?.slice(0, 65) || el.getAttribute("aria-label"),
              ),
          );
        expect(overflow, route + " overflowing controls").toEqual([]);
        if (
          [
            "/home",
            "/signup",
            "/dsa",
            "/companies",
            "/interview",
            "/resume",
          ].includes(route)
        ) {
          if (route === "/home")
            await expect(
              page.getByText("Loading your goal…", { exact: true }),
            ).not.toBeVisible();
          await page.screenshot({
            path: info.outputPath(route.slice(1) + ".png"),
          });
        }
      }
      expect(errors).toEqual([]);
    },
  );
}
test("keyboard focus and empty-state recovery", async ({ page }) => {
  await page.goto("http://127.0.0.1:8174/login");
  await page.getByLabel("Email", { exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toBeVisible();
  const outline = await page
    .locator(":focus")
    .evaluate((el) => getComputedStyle(el).outlineWidth);
  expect(outline).not.toBe("0px");
  await page.goto("http://127.0.0.1:8174/dsa");
  await page
    .getByLabel("Search coding questions", { exact: true })
    .fill("no-match-xyz");
  await expect(
    page.getByText("No questions match your filters", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Reset question search", exact: true })
    .click();
  await expect(
    page.getByText("No questions match your filters", { exact: true }),
  ).not.toBeVisible();
});
