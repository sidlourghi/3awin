import { defineConfig, devices } from "@playwright/test";


export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:3100", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] }, grepInvert: /@mobile/ },
    { name: "mobile", use: { ...devices["Pixel 7"] }, grep: /@mobile/ },
  ],
  webServer: [
    { command: "node e2e/start-api.cjs", cwd: __dirname, url: "http://127.0.0.1:8100/api/v1/categories/", reuseExistingServer: false, timeout: 120_000 },
    { command: "npx next dev -p 3100", cwd: __dirname, url: "http://localhost:3100/en", env: { BACKEND_URL: "http://127.0.0.1:8100" }, reuseExistingServer: false, timeout: 120_000 },
  ],
});
