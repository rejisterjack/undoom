import { expect, test } from "@playwright/test";

test("the synthetic failure, fix and suite are read-only on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const calls: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/")) calls.push(request.url());
  });
  const response = await page.goto("/");
  expect(response?.headers()["content-security-policy"]).toContain("connect-src 'self';");
  await expect(page.getByText("Synthetic demo.")).toBeVisible();
  await page.getByRole("link", { name: /ticket-1042/ }).click();
  await expect(page.getByRole("heading", { name: "ticket-1042" })).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);
  await page.getByText("Messages and tool requests").first().click();
  await expect(page.locator("pre").first()).toContainText("Where is order 1042?");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.getByRole("link", { name: /fixed replay/ }).click();
  await expect(page.locator(".removed")).toContainText("refund_order");
  await expect(page.getByText("Order 1042 has shipped.", { exact: true })).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);
  await page.getByText("Replay steps").click();
  await expect(page.locator("details[open] .timeline")).toContainText("lookup_order");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.getByRole("link", { name: "View regression suite" }).click();
  await expect(page.getByText("Forbidden calls · refund_order")).toBeVisible();
  await page.goto("/runs/missing");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  expect(calls).toEqual([]);
});
