import { expect, test } from "@playwright/test";

test("tamu yang checkout diminta login", async ({ page }) => {
  await page.goto("/product/lavender-oat");
  await page.getByRole("button", { name: /Add to Cart/ }).click();
  await page.goto("/cart");
  await expect(page.getByText("Lavender & Oat")).toBeVisible();
  await page.getByLabel("Recipient Full Name").fill("Clara Vance");
  await page.getByLabel("Email for Confirmation").fill("clara@studio.com");
  await page.getByLabel("Street Address").fill("412 Valencia St");
  await page.getByLabel("Postal Code").fill("94103");
  await page.getByRole("button", { name: /Place Order/ }).click();
  await expect(page).toHaveURL(/\/login\?callbackURL=\/cart/);
});

test("kata sandi salah menampilkan pesan error", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email Address").fill("tidak-ada@example.com");
  await page.getByLabel("Password").fill("salahsalah");
  await page.getByRole("button", { name: "Sign In" }).click();
  await expect(page.locator(".error-text")).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
});

test("tamu yang membuka admin dialihkan ke login", async ({ page }) => {
  await page.goto("/admin/products");
  await expect(page).toHaveURL(/\/login/);
});
