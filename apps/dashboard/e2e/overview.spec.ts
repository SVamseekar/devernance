import { expect, test } from "@playwright/test";

test("registry selection follows the system through readiness and evidence export", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel(/email/i).fill("auditor@example.com");
  await page.getByLabel(/password/i).fill("dev-local-password-only");
  await page.getByRole("button", { name: /sign in/i }).click();
  await page.waitForURL(/\/command/);

  await page.goto("/systems");
  await page.getByRole("button", { name: /Support RAG Copilot/ }).click();
  const id = new URL(page.url()).searchParams.get("systemId");
  expect(id).toBeTruthy();
  await page.getByRole("link", { name: /^Readiness.*100/ }).click();
  await expect(page.getByLabel("AI system", { exact: true })).toHaveValue(id!);
  await expect(page.getByText("Score breakdown")).toBeVisible();
  await page.goto("/evidence?systemId=" + id);
  await expect(page.getByRole("combobox", { name: "System", exact: true })).toContainText("Support RAG Copilot");
  await page.getByRole("button", { name: "Export evidence" }).click();
  const picker = page.getByRole("dialog", { name: "Export evidence" });
  await expect(picker.getByRole("combobox")).toHaveValue(id!);
  const [response] = await Promise.all([
    page.waitForResponse(r => r.url().endsWith("/systems/" + id + "/evidence-pack")),
    picker.getByRole("button", { name: "Export JSON" }).click(),
  ]);
  expect(response.ok()).toBe(true);
  await expect(page.getByText(/Sealed pack for Support RAG Copilot/)).toBeVisible();
  await page.goto("/settings", {waitUntil: "networkidle"});
  await expect(page.getByText(/Ask a workspace admin/)).toBeVisible();
  await expect(page.locator("#api-keys, #operations")).toHaveCount(0);

});

test("dashboard pages fit mobile and desktop widths for an admin", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/login");
  await page.getByLabel(/email/i).fill("admin@example.com");
  await page.getByLabel(/password/i).fill("dev-local-password-only");
  await page.getByRole("button", { name: /sign in/i }).click();
  await page.waitForURL(/\/command/);

  for (const route of [
    "/command", "/systems", "/readiness", "/approvals", "/evidence", "/evals",
    "/contracts", "/audit", "/governance", "/reg-monitor", "/corpus", "/proposals",
    "/public-claims", "/onboarding", "/settings",
  ]) {
    await page.goto(route, { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    await expect(page).toHaveURL(new RegExp(route + "$"));
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), route + " at " + width).toBe(0);
    }
  }
  await expect(page.locator("#api-keys")).toBeVisible();
  expect(errors).toEqual([]);
});
