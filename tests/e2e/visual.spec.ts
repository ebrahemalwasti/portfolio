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
    test(`visual parity: ${theme} ${size.width}px`, async ({ browser, request }) => {
      test.skip(
        !(await request.get("/baseline/")).ok(),
        "Historical baseline checkout is unavailable",
      );
      const a = await browser.newContext({
        viewport: size,
        colorScheme: theme,
        reducedMotion: "reduce",
      });
      const b = await browser.newContext({
        viewport: size,
        colorScheme: theme,
        reducedMotion: "reduce",
      });
      const old = await a.newPage(),
        current = await b.newPage();
      await old.goto("http://127.0.0.1:4321/baseline/");
      await current.goto("http://127.0.0.1:4321/portfolio/");
      await expect(current.locator("h1")).toBeVisible();
      await old.locator("#project-count").waitFor();
      await current.locator("#project-count").waitFor();
      const states = ["#home", "#projects", "#alpr"];
      for (const state of states) {
        await old.goto("http://127.0.0.1:4321/baseline/" + state);
        await current.goto("http://127.0.0.1:4321/portfolio/" + state);
        if (state === "#alpr") {
          await expect(old.locator("#alpr details")).toHaveAttribute("open", "");
          await expect(current.locator("#alpr details")).toHaveAttribute("open", "");
        }
        await expect(current.locator(state)).toBeVisible();
        await old.waitForTimeout(300);
        await current.waitForTimeout(300);
        const original = await old.screenshot({ animations: "disabled" }),
          refactored = await current.screenshot({ animations: "disabled" });
        const ratio = imageDifference(original, refactored);
        await test
          .info()
          .attach(`baseline-${state.slice(1)}`, { body: original, contentType: "image/png" });
        await test
          .info()
          .attach(`refactored-${state.slice(1)}`, { body: refactored, contentType: "image/png" });
        expect(ratio, `changed pixel ratio for ${state}: ${ratio}`).toBeLessThan(0.025);
      }
      await a.close();
      await b.close();
    });
  }
}
test("all public professional section text is preserved", async ({ browser, request }) => {
  test.skip(!(await request.get("/baseline/")).ok(), "Historical baseline checkout is unavailable");
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const old = await ctx.newPage(),
    current = await ctx.newPage();
  await old.goto("http://127.0.0.1:4321/baseline/");
  await current.goto("http://127.0.0.1:4321/portfolio/");
  // Normalize word boundaries between HTML nodes and ignore non-content search option order.
  const extract = (page: typeof old) =>
    page.locator("main>section").evaluateAll((sections) =>
      sections.map((section) => {
        const clone = section.cloneNode(true) as HTMLElement;
        clone.querySelectorAll("select,svg,button,input,img").forEach((el) => el.remove());
        const walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
        const text: string[] = [];
        let n: Node | null;
        while ((n = walker.nextNode())) {
          const s = (n.textContent ?? "").trim();
          if (s) text.push(s);
        }
        return [section.id, text.join(" ").replace(/\s+/g, " ").trim()];
      }),
    );
  const previous = await extract(old),
    next = await extract(current);
  // The View PDF action is a native anchor now and is usable without JavaScript.
  for (const [i, entry] of previous.entries()) {
    const actual = next[i];
    expect(actual?.[0]).toBe(entry[0]);
    if (entry[0] === "resume") {
      expect(actual?.[1]?.replace("View PDF ↗ ", "")).toBe(entry[1]);
    } else if (entry[0] === "home") {
      // Only the approved role wording and ALPR entry link differ from the historical hero.
      expect(actual?.[1]).toBe(
        entry[1]
          ?.replace("AI/ML Engineer & Technical Lead", "AI/ML Engineer & AI Team Lead")
          .replace("Explore my work", "View ALPR case study"),
      );
      await expect(current.locator("#home .actions a").first()).toHaveAttribute("href", "#alpr");
    } else expect(actual?.[1]).toBe(entry[1]);
  }
  await ctx.close();
});
