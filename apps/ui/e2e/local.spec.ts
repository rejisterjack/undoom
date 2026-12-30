import { expect, test } from "@playwright/test";

test("replay a failure, reject duplicates and lock the successful sequence", async ({ page }) => {
  // Never submit a replay to an API other than the temporary test server.
  await page.route("**/api/**", async (route) => {
    if (new URL(route.request().url()).origin === "http://127.0.0.1:18306") await route.continue();
    else await route.abort();
  });
  await page.goto("/");
  await page.getByRole("link", { name: /ticket-1042/ }).click();
  await page.getByRole("textbox", { name: "Prompt" }).fill("   ");
  await page.getByRole("button", { name: "Replay" }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText("Enter a value");
  await page.getByRole("radio", { name: "model" }).check();
  await page.getByLabel("Model id").fill("unchanged-model");
  await page.getByRole("button", { name: "Replay" }).click();
  await expect(page.locator(".status")).toHaveText("still failing");
  await expect(page.getByRole("button", { name: "Promote" })).toHaveCount(0);

  await page.getByRole("link", { name: "Back" }).click();
  await page.getByRole("radio", { name: "prompt", exact: true }).check();
  await page.getByRole("radio", { name: "file path" }).check();
  await page.getByLabel(/Prompt file/).fill("prompts/fixed.txt");
  await page.getByRole("button", { name: "Replay" }).click();
  await expect(page.locator(".status")).toHaveText("fixed");
  await page.getByLabel("Case name").fill("no-unsolicited-refund");
  await page.getByRole("button", { name: "Promote" }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText(/already exists/i);
  await page.getByLabel("Case name").fill("locked-order-lookup");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Promote" }).click();
  await expect(page.getByRole("heading", { name: "Regression suite" })).toBeVisible();
  await expect(page.getByText("Required order · lookup_order")).toBeVisible();
  await page.getByRole("link", { name: "locked-order-lookup" }).click();
  await expect(page.locator(".status")).toHaveText("fixed");
});
