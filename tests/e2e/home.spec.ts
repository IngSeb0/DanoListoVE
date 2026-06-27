import { expect, test } from "@playwright/test";

test("home page renders the report form", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /reportes claros/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /nuevo reporte de daño/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /guardar borrador/i })).toBeVisible();
});
