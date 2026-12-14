import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = path.join(root, "src/screens/SuperAppScreen.tsx");
let s = readFileSync(file, "utf8");

s = s.replace(/<SafariBar[^/]*\/>\s*/g, "");

s = s.replace(
  /^import \{ HostUiTopbar \} from "\.\.\/components\/HostUiTopbar";\nimport "\.\.\/components\/HostUiTopbar\.css";\n/m,
  ""
);

const emptyTopbarRe =
  /<div className="bg-\[var\(--static_monochrome-black\\\/100,black\)\][^]*?data-name="HostUI: Topbar">[\s\S]*?<\/div>(?=<div className="bg-\[var\(--superapp-surface)/;

if (emptyTopbarRe.test(s) && !s.includes("function HostUiTopbar(")) {
  if (!s.includes('from "../components/HostUiTopbar"')) {
    s = s.replace(
      /^(\/\* Generated from Figma[\s\S]*?\/\/ @ts-nocheck\n)/,
      `$1import { HostUiTopbar } from "../components/HostUiTopbar";\nimport "../components/HostUiTopbar.css";\n`
    );
  }
  s = s.replace(emptyTopbarRe, `<HostUiTopbar />`);
}

writeFileSync(file, s, "utf8");
console.log("Patched SuperAppScreen: SafariBar removed, topbar OK");