import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/browser",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:5176",
    headless: true,
    launchOptions: process.env.CHROMIUM_PATH
      ? {
          executablePath: process.env.CHROMIUM_PATH,
          args: ["--no-sandbox", "--disable-dev-shm-usage", "--no-zygote"],
        }
      : {},
  },
  webServer: [
    {
      command: "node server/index.js",
      url: "http://127.0.0.1:3002/api/health",
      reuseExistingServer: false,
      env: {
        DB_PATH: ":memory:",
        HOST: "127.0.0.1",
        NODE_ENV: "test",
        OPENAI_API_KEY: "",
        OPENAI_MODEL: "",
      },
    },
    {
      command: "npm exec vite -- --host 127.0.0.1 --port 5176",
      url: "http://127.0.0.1:5176",
      reuseExistingServer: false,
    },
  ],
});
