import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const html = readFileSync("dist/index.html", "utf8");
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
assert.equal(new Set(ids).size, ids.length, "Duplicate document IDs");
for (const m of html.matchAll(/href="#([^"]+)"/g))
  assert.ok(ids.includes(m[1]), `Missing anchor ${m[1]}`);
for (const m of html.matchAll(/(?:href|src)="\/portfolio\/([^"#?]+)"/g))
  assert.ok(existsSync(join("dist", m[1])), `Missing asset ${m[1]}`);
assert.match(html, /<link rel="canonical" href="https:\/\/ebrahemalwasti.github.io\/portfolio\/">/);
assert.ok(existsSync("dist/404.html"));
assert.ok(existsSync("dist/assets/documents/Ebrahem_Alwasti_CV_V4.pdf"));
assert.ok(!html.includes("data:application/pdf;base64"), "PDF must be a separate asset");
assert.ok(!html.includes("data:image/png;base64"), "Preview must be a separate asset");
console.log("Generated static routes, assets, metadata and internal anchors validated.");
