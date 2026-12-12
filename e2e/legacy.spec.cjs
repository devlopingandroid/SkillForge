const { test, expect } = require("@playwright/test");
test("company DSA, solved/bookmarks persistence, resume review and interview", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:8174/home");
  await page
    .getByRole("button", { name: "Prepare for a company", exact: true })
    .click();
  await page.getByLabel("Find a company", { exact: true }).fill("Amazon");
  await page
    .getByRole("button", { name: "Prepare for Amazon", exact: true })
    .click();
  await expect(
    page.getByText("Amazon", { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Set as target company", exact: true })
    .click();
  await expect(
    page.getByText("Target company saved.", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Open all company questions", exact: true })
    .click();
  await page
    .getByLabel("Search coding questions", { exact: true })
    .fill("Two Sum");
  await page
    .getByRole("button", { name: "Practice Two Sum", exact: true })
    .click();
  await page.getByRole("button", { name: "Mark solved", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Mark unsolved", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Save bookmark", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Remove bookmark", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Mark unsolved", exact: true }),
  ).toBeVisible();
  await page.goto("http://127.0.0.1:8174/bookmarks");
  await expect(
    page.getByRole("button", { name: "Open Two Sum", exact: true }),
  ).toBeVisible();
  await page.goto("http://127.0.0.1:8174/resume");
  await page
    .getByLabel("Resume text", { exact: true })
    .fill("Education Skills Projects JavaScript Python SQL Git React. Built a data application that processed 200 records and reduced latency 20%. email@example.com https://github.com/demo");
  await page
    .getByRole("button", { name: "Rate my resume", exact: true })
    .click();
  await expect(
    page.getByText("100", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("100", { exact: true }),
  ).toBeVisible();
  await page.goto("http://127.0.0.1:8174/interview");
  await page
    .getByRole("button", { name: "Start or resume interview", exact: true })
    .click();
  await page
    .getByLabel("Interview answer", { exact: true })
    .fill("I compared alternatives and measured the result.");
  await page
    .getByRole("button", { name: "Save answer draft", exact: true })
    .click();
  await expect(page.getByText("Draft saved.", { exact: true })).toBeVisible();
  await page.reload();
  await page
    .getByRole("button", { name: "Start or resume interview", exact: true })
    .click();
  await expect(
    page.getByLabel("Interview answer", { exact: true }),
  ).toHaveValue("I compared alternatives and measured the result.");
  await page
    .getByRole("button", { name: "Finish and save interview", exact: true })
    .click();
  await expect(page.getByText("1/10 answered", { exact: false })).toBeVisible();
});
