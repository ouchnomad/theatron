import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const figmaDump =
  process.argv[2] ?? path.join(root, ".figma", "latest-dump.txt");

const raw = readFileSync(figmaDump, "utf8");
const codeBlock = raw.split("\n\nSUPER CRITICAL:")[0];

const assetPrefixMatch = codeBlock.match(
  /const assetPathPrefix = "([^"]+)"/
);
if (!assetPrefixMatch) throw new Error("assetPathPrefix not found");
const remotePrefix = assetPrefixMatch[1];

const assetDir = path.join(root, "public", "figma-assets");
mkdirSync(assetDir, { recursive: true });

const assetIds = [
  ...new Set(
    [...codeBlock.matchAll(/\$\{assetPathPrefix\}\/([a-z0-9]+\.[a-z0-9]+)/g)].map(
      (m) => m[1]
    )
  ),
];

console.log(`Downloading ${assetIds.length} assets…`);
for (const id of assetIds) {
  const url = `${remotePrefix}/${id}`;
  const dest = path.join(assetDir, id);
  if (existsSync(dest)) continue;
  execFileSync("curl", ["-fsSL", url, "-o", dest], { stdio: "pipe" });
}

let code = codeBlock;
code = code.replace(
  /const assetPathPrefix = "[^"]+";/,
  'const assetPathPrefix = `${import.meta.env.BASE_URL}figma-assets`;'
);
code = code.replace(/^import[\s\S]*?from[\s\S]*?;\n/gm, "");
code = code.replace(/<CodeConnectSnippet[\s\S]*?<\/CodeConnectSnippet>/g, "");

if (!/function SFSymbol/.test(code)) {
  code =
    "function SFSymbol() {\n  return <span aria-hidden className=\"leading-none\">‹</span>;\n}\n\n" +
    code;
}

code =
  `/* Generated from Figma node 34424:159085 — edit via scripts/build-superapp-from-figma.mjs */\n// @ts-nocheck\n` +
  code;

code = code.replace(
  "export default function SuperApp()",
  "export function SuperAppScreen()"
);

const outPath = path.join(root, "src", "screens", "SuperAppScreen.tsx");
writeFileSync(outPath, code, "utf8");
console.log(`Wrote ${outPath}`);

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}