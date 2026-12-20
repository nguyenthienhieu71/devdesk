// Run after npm run build. Uses a disposable database and a loopback test port.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
const dir = mkdtempSync(join(tmpdir(), "devdesk-production-"));
const child = spawn(process.execPath, ["server/index.js"], {
  env: {
    ...process.env,
    NODE_ENV: "production",
    HOST: "127.0.0.1",
    PORT: "3198",
    DB_PATH: join(dir, "desk.sqlite"),
    APP_ORIGIN: "https://desk.example.com",
    ADMIN_EMAIL: "admin@example.com",
    ADMIN_PASSWORD: randomBytes(24).toString("hex"),
    OPENAI_API_KEY: "",
    OPENAI_MODEL: "",
  },
  stdio: ["ignore", "pipe", "pipe"],
});
try {
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(Error("Production server timeout")),
      15000,
    );
    child.stdout.on("data", (chunk) => {
      if (String(chunk).includes("DevDesk API")) {
        clearTimeout(timeout);
        resolve();
      }
    });
    child.once("exit", () => {
      clearTimeout(timeout);
      reject(Error("Production server exited"));
    });
  });
  const response = await fetch("http://127.0.0.1:3198/");
  if (!response.ok) throw Error("HTML failed");
  const html = await response.text();
  const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^\"]+)"/g)].map(
    (m) => m[1],
  );
  for (const asset of assets)
    if (!(await fetch("http://127.0.0.1:3198" + asset)).ok)
      throw Error("Asset failed");
  const denied = await fetch("http://127.0.0.1:3198/api/tickets");
  if (denied.status !== 401) throw Error("Unauthenticated access");
  console.log(
    `Production smoke passed: HTML, ${assets.length} assets, unauthorized API blocked.`,
  );
} finally {
  const exited = once(child, "exit");
  child.kill();
  await exited;
  rmSync(dir, { recursive: true, force: true });
}
