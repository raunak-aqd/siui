import { defineConfig, devices } from "@playwright/test";

const externalBaseURL = process.env.PLAYWRIGHT_BASE_URL;
const conductorPort = process.env.CONDUCTOR_PORT;
const localPort = process.env.PLAYWRIGHT_PORT
  ? Number(process.env.PLAYWRIGHT_PORT)
  : conductorPort
    ? Number(conductorPort) + 1
    : 3197;

if (!externalBaseURL && (!Number.isInteger(localPort) || localPort < 1 || localPort > 65535)) {
  throw new Error("Set PLAYWRIGHT_PORT to a valid TCP port or use a valid CONDUCTOR_PORT.");
}

const localBaseURL = `http://127.0.0.1:${localPort}`;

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
        reuseExistingServer: !process.env.CI && (!conductorPort || Boolean(process.env.PLAYWRIGHT_PORT)),
      },
});
