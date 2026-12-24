import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("home, all navigation, 14 case studies, all five experience entries and internal links", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("./");
  await expect(page.locator(".project")).toHaveCount(14);
  await expect(page.locator(".skill-group")).toHaveCount(13);
  const destinations = await page
    .locator(".nav a")
    .evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? ""));
  for (const hash of destinations) {
    await page.locator(`.nav a[href="${hash}"]`).click();
    await expect(page).toHaveURL(new RegExp(hash + "$"));
  }
  for (const item of await page.locator(".project").all()) {
    const details = item.locator("details");
    await details.locator("summary").click();
    await expect(details).toHaveAttribute("open", "");
    await expect(item.locator(".diagram-desktop")).toBeVisible();
    await details.locator("summary").click();
    await expect(details).not.toHaveAttribute("open", "");
  }
  for (const item of await page.locator(".job details").all()) {
    await item.locator("summary").click();
    await expect(item).toHaveAttribute("open", "");
    await item.locator("summary").click();
  }
  expect(
    await page
      .locator("a[href^='#']")
      .evaluateAll(
        (links) =>
          links.filter((a) => !document.getElementById(a.getAttribute("href")?.slice(1) ?? ""))
            .length,
      ),
  ).toBe(0);
  expect(errors).toEqual([]);
});
test("project and skill search, facets, empty results and resets", async ({ page }) => {
  await page.goto("./#projects");
  await page.locator("#project-search").fill("LangGraph");
  await expect(page.locator(".project:visible")).toHaveCount(1);
  await page.locator("#project-search").fill("not-a-project-123");
  await expect(page.locator("#no-projects")).toBeVisible();
  await page.locator("#reset-projects").click();
  await expect(page.locator(".project:visible")).toHaveCount(14);
  for (const [field, value, count] of [
    ["category", "Computer Vision", 3],
    ["tech", "YOLO", 2],
    ["maturity", "Production", 1],
    ["category", "featured", 6],
  ] as const) {
    await page.locator("#" + field).selectOption(value);
    await expect(page.locator(".project:visible")).toHaveCount(count);
    await page.locator("#reset-projects").click();
  }
  await page.locator("#skill-search").fill("graph");
  await expect(page.locator(".skill-group:visible")).toHaveCount(3);
  await page.locator("#skill-search").fill("not-a-skill-123");
  await expect(page.locator("#no-skills")).toBeVisible();
  await page.locator("#reset-skills").click();
  await page.locator("#skill-domain").selectOption("Programming");
  await expect(page.locator(".skill-group:visible")).toHaveCount(1);
  await page.locator("#reset-skills").click();
  await expect(page.locator(".skill-group:visible")).toHaveCount(13);
});
test("theme persistence, legacy links, history and public resume", async ({ page, request }) => {
  await page.goto("./");
  await page.locator("#theme").click();
  const theme = await page.locator("html").getAttribute("data-theme");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme ?? "");
  await page.goto("./#project-pharmamind-x");
  await expect(page.locator("#pharmamind-x details")).toHaveAttribute("open", "");
  await page.goto("./#recap");
  await expect(page.locator("#recap details")).toHaveAttribute("open", "");
  await page.locator("#recap details a[href='#realorscreen']").click();
  await expect(page).toHaveURL(/#realorscreen$/);
  await expect(page.locator("#realorscreen details")).toHaveAttribute("open", "");
  await page.goBack();
  await expect(page).toHaveURL(/#recap$/);
  await page.goForward();
  await expect(page).toHaveURL(/#realorscreen$/);
  const href = await page.locator("#download-cv").getAttribute("href");
  expect(href).toContain("/portfolio/assets/documents/");
  const pdf = await request.get(href ?? "");
  expect(pdf.ok()).toBeTruthy();
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  const download = page.waitForEvent("download");
  await page.locator("#download-cv").click();
  expect((await download).suggestedFilename()).toBe("Ebrahem_Alwasti_CV_V4.pdf");
  await expect(page.locator("#contact a[href^='https://www.linkedin.com/']").first()).toBeVisible();
});
test("responsive layout and keyboard-operable mobile navigation", async ({ page }) => {
  await page.goto("./");
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#menu").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#nav")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#nav")).toBeHidden();
  await page.locator("#menu").click();
  await page.locator(".nav a[href='#projects']").click();
  await expect(page.locator("#nav")).toBeHidden();
  await page.locator("#smartqa summary").click();
  await expect(page.locator("#smartqa .diagram-mobile")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test("core content is available without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4321/portfolio/");
  await expect(page.locator(".project")).toHaveCount(14);
  await expect(page.locator("#nav")).toBeVisible();
  await page.locator("#alpr summary").click();
  await expect(page.locator("#alpr details")).toHaveAttribute("open", "");
  await expect(page.locator("#view-cv")).toBeVisible();
  await context.close();
});
test("axe: light/dark homepage and expanded case study", async ({ page }) => {
  await page.goto("./");
  for (const theme of ["light", "dark"]) {
    if ((await page.locator("html").getAttribute("data-theme")) !== theme)
      await page.locator("#theme").click();
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
    ).toEqual([]);
  }
  await page.locator("#alpr summary").click();
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) }))).toEqual(
    [],
  );
});
