import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { resolve, extname, sep } from "node:path";
import { execFileSync } from "node:child_process";
const baselinePath = process.env.PORTFOLIO_BASELINE;
let baseline;
try {
  baseline = baselinePath
    ? readFileSync(baselinePath)
    : execFileSync("git", ["show", "a87765403b2452ca2760e07aed76f9a3f935a72f:index.html"], {
        maxBuffer: 2 * 1024 * 1024,
      });
} catch {
  /* Baseline-only tests explicitly skip when historical data cannot be accessed. */
}
const root = resolve("dist");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".xml": "application/xml",
  ".txt": "text/plain",
};
createServer((req, res) => {
  try {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    if (url.pathname === "/baseline/" && baseline) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(baseline);
      return;
    }
    if (!url.pathname.startsWith("/portfolio/")) {
      res.writeHead(404);
      res.end();
      return;
    }
    let path = resolve(
      root,
      decodeURIComponent(url.pathname.slice("/portfolio/".length)) || "index.html",
    );
    if (!path.startsWith(root + sep)) {
      res.writeHead(403);
      res.end();
      return;
    }
    if (existsSync(path) && statSync(path).isDirectory()) path = resolve(path, "index.html");
    if (!existsSync(path) || !statSync(path).isFile()) {
      res.writeHead(404);
      res.end(readFileSync("dist/404.html"));
      return;
    }
    res.writeHead(200, {
      "Content-Type": mime[extname(path)] ?? "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(readFileSync(path));
  } catch {
    res.writeHead(400);
    res.end();
  }
}).listen(4321, "127.0.0.1");
