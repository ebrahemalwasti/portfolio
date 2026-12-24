import { readFileSync } from "node:fs";
const projects = JSON.parse(
  readFileSync("src/content/projects.json", "utf8"),
) as typeof import("../../src/content/projects.json");
import { test, expect } from "@playwright/test";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
function imageDifference(a: Buffer, b: Buffer): number {
  const x = PNG.sync.read(a),
    y = PNG.sync.read(b);
  expect([x.width, x.height]).toEqual([y.width, y.height]);
  return (
    pixelmatch(x.data, y.data, undefined, x.width, x.height, { threshold: 0.1 }) /
    (x.width * x.height)
  );
}
for (const theme of ["light", "dark"] as const) {
  for (const size of [
    { width: 1363, height: 936 },
    { width: 390, height: 844 },
  ]) {
    test(`interactive artwork and gallery: ${theme} ${size.width}px`, async ({ page }) => {
      const failed: string[] = [];
      page.on("response", (r) => {
        if (!r.ok()) failed.push(r.url());
      });
      await page.setViewportSize(size);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("./");
      if (theme === "light") await page.locator("#theme").click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator("#motion")).toHaveAccessibleName("Play animation");
      const canvas = page.locator("#weave.ready");
      // Read the drawing surface itself so sticky navigation and hover
      // styles cannot obscure the frame after scrolling on small screens.
      const snapshot = async () => {
        const data = await canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL());
        return Buffer.from(data.substring(data.indexOf(",") + 1), "base64");
      };
      const first = await snapshot();
      await page.locator("#next-form").click();
      await expect(page.locator("#figure-title")).toHaveText("Orbital wave");
      const second = await snapshot();
      expect(imageDifference(first, second)).toBeGreaterThan(0.015);
      await page.locator("#previous-form").click();
      await page.mouse.move(0, 0);
      expect(imageDifference(first, await snapshot())).toBeLessThan(0.005);
      await page.locator("#motion").click();
      await expect(page.locator("#motion")).toHaveAccessibleName("Pause animation");
      await page.locator("#motion").click();
      await expect(page.locator("#motion")).toHaveAccessibleName("Play animation");
      await page.getByRole("link", { name: "Explore work" }).click();
      await expect(page.locator(".cover")).toHaveCount(6);
      await expect(page.locator(".art span").first()).toHaveCSS("background-image", /fields.webp/);
      await page.locator('.cover[href="#pharmamind-x"]').click();
      await expect(page.locator("#pharmamind-x details")).toHaveAttribute("open", "");
      await expect(page.locator("#pharmamind-x summary")).toBeInViewport();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      ).toBeTruthy();
      expect(failed).toEqual([]);
    });
  }
}
test("all project details survive static rendering", async ({ page }) => {
  await page.goto("./");
  for (const project of projects) {
    const row = page.locator("#" + project.id);
    await expect(row.locator(".p-title")).toHaveText(project.title);
    await expect(row.locator(".project-desc")).toHaveText(project.summary);
    await expect(row.locator(".case-grid p")).toHaveText(
      project.sections.map((section) => section.body),
    );
    await expect(row.locator(".chip")).toHaveText(project.technologies);
  }
});
