import { execFileSync } from "node:child_process";
import { cpSync } from "node:fs";

if (process.env.GITHUB_ACTIONS === "true") {
  const options = { cwd: "dock-demo", stdio: "inherit" };
  execFileSync("npm", ["ci"], options);
  execFileSync("npm", ["run", "build", "--", "--base", "/theatron/dock-demo/"], options);
  cpSync("dock-demo/dist", "dist/dock-demo", { recursive: true });
}
