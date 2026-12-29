import { expect, test } from "@playwright/test";

test("beranda menampilkan produk dari database", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Curated Arrangements" })).toBeVisible();
  await expect(page.locator("#arrangements .product-card").first()).toBeVisible();
});

test("cari produk di Shop lalu buka detailnya", async ({ page }) => {
  await page.goto("/shop");
  await page.getByPlaceholder("Search stems or bouquets…").fill("lavender");
  await page.getByRole("link", { name: /Lavender & Oat/ }).click();
  await expect(page).toHaveURL(/\/product\/lavender-oat/);
  await expect(page.getByRole("heading", { name: "Lavender & Oat", level: 1 })).toBeVisible();
});

test("alamat yang tidak ada menampilkan halaman 404", async ({ page }) => {
  await page.goto("/tidak-ada");
  await expect(page.getByRole("heading", { name: "Page Not Found" })).toBeVisible();
});
