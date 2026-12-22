// Branch-based Pages publishes the repository root. Only production output is mirrored there.
import {
  existsSync,
  readdirSync,
  statSync,
  readFileSync,
  mkdirSync,
  copyFileSync,
  rmSync,
} from "node:fs";
import { join, dirname } from "node:path";
const check = process.argv.includes("--check");
function list(folder, prefix = "") {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name),
      relative = join(prefix, name);
    return statSync(path).isDirectory() ? list(path, relative) : [relative];
  });
}
if (!existsSync("dist/index.html"))
  throw new Error("Build the site before creating a Pages release");
const files = list("dist");
const permitted = (path) =>
  ["index.html", "404.html", "robots.txt", "sitemap.xml", "favicon.svg"].includes(path) ||
  path.startsWith("assets/");
for (const file of files) {
  if (!permitted(file)) throw new Error(`Unexpected build output: ${file}`);
  if (check) {
    if (!existsSync(file) || !readFileSync(file).equals(readFileSync(join("dist", file))))
      throw new Error(`Stale deployment artifact: ${file}`);
  } else {
    mkdirSync(dirname(file), { recursive: true });
    copyFileSync(join("dist", file), file);
  }
}
if (existsSync("assets/generated")) {
  for (const path of list("assets/generated", "assets/generated")) {
    if (!files.includes(path)) {
      if (check) throw new Error(`Stale generated asset: ${path}`);
      rmSync(path);
    }
  }
}
console.log(`${check ? "Validated" : "Mirrored"} ${files.length} Pages artifacts.`);
