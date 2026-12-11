import { defineConfig, devices } from "@playwright/test"

// The built site in a real browser: what the unit tests' host can't show,
// such as dragging, real focus, layout and colour contrast.
export default defineConfig({
  testDir: "e2e",
  testMatch: "*.e2e.ts",
  fullyParallel: true,
  forbidOnly: !!process.env["CI"],
  reporter: process.env["CI"] ? "github" : "list",
  use: { baseURL: "http://localhost:5201/", ...devices["Desktop Chrome"] },
  webServer: {
    command: "bun run site:build && bun run site:preview",
    url: "http://localhost:5201/",
    reuseExistingServer: !process.env["CI"],
    timeout: 120_000
  }
})
