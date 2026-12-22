import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://ebrahemalwasti.github.io",
  base: "/portfolio/",
  output: "static",
  build: { assets: "assets/generated", inlineStylesheets: "never" },
  compressHTML: true,
});
