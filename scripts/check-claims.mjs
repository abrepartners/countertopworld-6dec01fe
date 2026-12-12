// Build guard: a business fact changed in src/data/claims.json must not survive
// as a stale phrase anywhere in the copy. Fails the build with file:line hits.
import fs from "node:fs";
import path from "node:path";
const claims = JSON.parse(fs.readFileSync(new URL("../src/data/claims.json", import.meta.url)));
const banned = claims.bannedStale || [];
const roots = ["src", "scripts", "index.html"];
const exts = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".html", ".json"]);
let hits = [];
function walk(p) {
  const st = fs.statSync(p);
  if (st.isDirectory()) { for (const f of fs.readdirSync(p)) walk(path.join(p, f)); return; }
  if (!exts.has(path.extname(p)) || p.endsWith("claims.json") || p.endsWith("check-claims.mjs")) return;
  const lines = fs.readFileSync(p, "utf8").split("\n");
  lines.forEach((line, i) => { for (const b of banned) if (line.includes(b)) hits.push(`${p}:${i + 1}: ${b}`); });
}
for (const r of roots) if (fs.existsSync(r)) walk(r);
// Single-source guard (2026-12-12): the live template-to-install value must be
// read from claims.json, never typed into copy. cityPages.ts is the one allowed
// literal (prerender.mjs loads it dependency-free), and it must match claims.json.
const liveValues = [claims.turnaroundDays, claims.turnaroundAdj].filter(Boolean);
const LITERAL_OK = new Set([path.join("src", "data", "cityPages.ts")]);
function walkLive(p) {
  const st = fs.statSync(p);
  if (st.isDirectory()) { for (const f of fs.readdirSync(p)) walkLive(path.join(p, f)); return; }
  if (!exts.has(path.extname(p)) || p.endsWith("claims.json") || p.endsWith("check-claims.mjs") || LITERAL_OK.has(p)) return;
  fs.readFileSync(p, "utf8").split("\n").forEach((line, i) => {
    for (const v of liveValues) if (line.includes(v)) hits.push(`${p}:${i + 1}: hardcoded "${v}" (use claims.json)`);
    if (/\b\d+\s*[–-]\s*\d+ business days?\b/.test(line) && /template|install|fabricat|turnaround/i.test(line)) hits.push(`${p}:${i + 1}: hardcoded business-day range (use claims.json)`);
  });
}
for (const r of ["src", "scripts"]) if (fs.existsSync(r)) walkLive(r);
const cityPath = path.join("src", "data", "cityPages.ts");
if (fs.existsSync(cityPath) && claims.turnaroundPhrase && !fs.readFileSync(cityPath, "utf8").includes(claims.turnaroundPhrase)) {
  hits.push(`${cityPath}: builder FAQ must say "${claims.turnaroundPhrase}" to match claims.json`);
}
if (hits.length) { console.error("STALE CLAIMS FOUND (update these to match src/data/claims.json):\n" + hits.join("\n")); process.exit(1); }
console.log(`check-claims: clean (${banned.length} stale phrases checked)`);
