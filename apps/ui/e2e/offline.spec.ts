import { expect, test } from "@playwright/test";

test("a stopped API leaves no fixture data or false missing record state", async ({ page }) => {
  for (const path of ["/", "/runs/unknown", "/diff/unknown", "/suite"]) {
    await page.goto(path);
    await expect(page.getByText("API unreachable.")).toBeVisible();
    await expect(page.getByRole("main")).not.toContainText(/ticket-1042|Page not found|No cases yet|No runs yet/);
    await expect(page.locator("form")).toHaveCount(0);
  }
});
