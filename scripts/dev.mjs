import { spawn } from "node:child_process";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PORT = 5173;
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

function freePort(port) {
  try {
    const out = execFileSync("lsof", [`-tiTCP:${port}`, "-sTCP:LISTEN"], {
      encoding: "utf8",
    }).trim();
    if (!out) return;
    for (const pid of out.split("\n")) {
      if (!pid) continue;
      try {
        process.kill(Number(pid), "SIGTERM");
      } catch {
        /* уже завершён */
      }
    }
  } catch {
    /* порт свободен */
  }
}

freePort(PORT);

console.log(`Песочница: http://localhost:${PORT}/`);
console.log(`В сети:    http://<ваш-IP>:${PORT}/  (телефон в той же Wi‑Fi)\n`);

const vite = spawn("npx", ["vite", "--host"], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, FORCE_COLOR: "1" },
});

vite.on("exit", (code) => process.exit(code ?? 0));

process.on("SIGINT", () => vite.kill("SIGINT"));
process.on("SIGTERM", () => vite.kill("SIGTERM"));