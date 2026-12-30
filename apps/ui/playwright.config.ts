import { defineConfig } from "@playwright/test";

const demo = process.env.NEXT_PUBLIC_DEMO === "1";
const offline = process.env.UNDOOM_UI_OFFLINE === "1";
const port = Number(process.env.PLAYWRIGHT_PORT ?? 18305);
const baseURL = `http://127.0.0.1:${port}`;
const api = "http://127.0.0.1:18306";

if (!demo && process.env.NEXT_PUBLIC_UNDOOM_API !== api) {
  throw new Error(`Build and test with NEXT_PUBLIC_DEMO=1 or NEXT_PUBLIC_UNDOOM_API=${api}`);
}

export default defineConfig({
  testDir: "e2e",
  testMatch: demo ? "demo.spec.ts" : offline ? "offline.spec.ts" : "local.spec.ts",
  workers: 1,
  use: { baseURL },
  webServer: [
    ...(demo || offline ? [] : [{
      command: "../../.venv/bin/python e2e/serve.py",
      url: `${api}/api/meta`,
      reuseExistingServer: false,
      gracefulShutdown: { signal: "SIGTERM" as const, timeout: 5000 },
    }]),
    {
      command: `npm start -- --hostname 127.0.0.1 --port ${port}`,
      url: baseURL,
      reuseExistingServer: false,
    },
  ],
});
