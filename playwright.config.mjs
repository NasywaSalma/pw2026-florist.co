import { defineConfig, devices } from "@playwright/test";

// Test end-to-end di folder e2e. Server dev dinyalakan otomatis jika belum jalan.
// Database harus sudah diisi dengan npm run db:seed.
export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://localhost:3000" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
