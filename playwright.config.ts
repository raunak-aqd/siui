import { defineConfig, devices } from "@playwright/test";

const localPort = Number(process.env.PLAYWRIGHT_PORT || 3197);
const localBaseURL = `http://127.0.0.1:${localPort}`;
const externalBaseURL = process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  workers: 2,
  reporter: "list",
  use: {
    ...devices["Desktop Chrome"],
    channel: "chrome",
    baseURL: externalBaseURL || localBaseURL,
    trace: "retain-on-failure",
  },
  webServer: externalBaseURL
    ? undefined
    : {
        command: `pnpm dev --hostname 127.0.0.1 --port ${localPort}`,
        url: `${localBaseURL}/components`,
        timeout: 120_000,
        reuseExistingServer: !process.env.CI,
      },
});
