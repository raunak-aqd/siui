import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator } from "@playwright/test";

const previewSelector = 'section[aria-labelledby="live-preview"]';
const statusVariants = ["neutral", "info", "success", "warning", "danger"];

async function readStatusStyles(badges: Locator) {
  return badges.evaluateAll((elements) => {
    const context = document.createElement("canvas").getContext("2d")!;
    function luminance(color: string) {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((channel) => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }

    return elements.map((element) => {
      const { color, backgroundColor, borderTopLeftRadius, paddingInlineEnd } = getComputedStyle(element);
      const [light, dark] = [luminance(color), luminance(backgroundColor)].sort((a, b) => b - a);
      return {
        variant: element.getAttribute("data-variant"),
        contrast: (light + 0.05) / (dark + 0.05),
        pair: [color, backgroundColor],
        radius: parseFloat(borderTopLeftRadius),
        padding: parseFloat(paddingInlineEnd),
      };
    });
  });
}

test.beforeEach(async ({ page }) => {
  await page.goto("/components/badge");
  await expect(page.getByRole("heading", { name: "Badge", exact: true })).toBeVisible();
});

test("reads lifecycle labels and tabs to the linked badge", async ({ page }) => {
  const preview = page.getByRole("region", { name: "Live preview" });
  const lifecycle = preview.getByRole("list", { name: "Matter lifecycle" });
  const link = preview.getByRole("link", { name: "Review details", exact: true });
  const badges = lifecycle.locator('[data-slot="badge"]');

  await expect(badges).toHaveText([
    "Intake",
    "In review",
    "Awaiting signed instructions from the client’s authorized representative",
    "Closed",
  ]);
  await expect(badges.nth(1)).toHaveAttribute("data-variant", "gold");
  await expect(badges.nth(1)).toHaveCSS("background-color", "rgb(23, 23, 23)");
  await expect(badges.nth(1)).toHaveCSS("color", "rgb(252, 210, 24)");
  await expect(badges.nth(1).locator("svg")).toHaveCSS("color", "rgb(252, 210, 24)");
  const marks = await badges.locator('svg[aria-hidden="true"]').evaluateAll((icons) =>
    icons.map((icon) => icon.innerHTML)
  );
  expect(new Set(marks).size).toBe(4);
  await expect(lifecycle.getByRole("img")).toHaveCount(0);
  await expect(link).toHaveAccessibleName("Review details");
  await expect(link).toHaveCSS("transition-duration", "0.22s");
  await expect(link).toHaveCSS("transition-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)");

  await page.getByRole("link", { name: "Skip to content" }).press("Enter");
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    if (await link.evaluate((element) => element.matches(":focus"))) break;
    expect(await lifecycle.locator(":focus").count()).toBe(0);
  }
  await expect(link).toBeFocused();
  await expect(link).toHaveCSS("outline-style", "solid");
  await expect(link).toHaveCSS("outline-width", "2px");
  await expect(link).toHaveCSS("box-shadow", "none");
  await page.keyboard.press("Enter");
  await expect(preview.getByRole("heading", { name: "Matter review details" })).toBeFocused();
  const audit = await new AxeBuilder({ page }).include(previewSelector).withTags(["wcag2aa"]).analyze();
  expect(audit.violations).toEqual([]);
});

for (const mode of ["light", "dark"]) {
  test(`shows matching readable status pairs in both shapes and the Colors foundation in ${mode}`, async ({ page }) => {
    if (mode === "dark") await page.getByRole("button", { name: "Dark mode", exact: true }).click();
    await expect(page.locator("html")).toHaveClass(new RegExp(`\\b${mode}\\b`));
    const preview = page.getByRole("region", { name: "Live preview" });
    const clean = preview.getByRole("list", { name: "Compact clean" }).locator('[data-slot="badge"]');
    const classic = preview.getByRole("list", { name: "Classic pill" }).locator('[data-slot="badge"]');
    const labels = ["Queued", "Assigned", "Verified", "Needs review", "Rejected"];
    await expect(clean).toHaveText(labels);
    await expect(classic).toHaveText(labels);
    for (const badges of [clean, classic]) {
      const tops = await badges.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().top));
      expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(1);
    }
    const compactStyles = await readStatusStyles(clean);
    const pillStyles = await readStatusStyles(classic);
    expect(compactStyles.map(({ variant }) => variant)).toEqual(statusVariants);
    expect(new Set(compactStyles.map(({ pair }) => pair[1])).size).toBe(statusVariants.length);
    for (const [index, compact] of compactStyles.entries()) {
      const pill = pillStyles[index];
      expect(compact.contrast, `${mode} ${compact.variant}`).toBeGreaterThanOrEqual(4.5);
      expect(pill).toMatchObject({ variant: compact.variant, pair: compact.pair });
      expect(compact.radius).toBeLessThan(pill.radius);
      expect(compact.padding).toBeLessThan(pill.padding);
      const mark = clean.nth(index).locator('[aria-hidden="true"]');
      await expect(mark).toHaveCount(1);
      await expect(mark).toHaveCSS(index === 0 ? "background-color" : "color", compact.pair[0]);
    }
    const glyphs = await clean.locator("svg").evaluateAll((icons) => icons.map((icon) => icon.innerHTML));
    expect(new Set(glyphs).size).toBe(4);
    await expect(preview.getByRole("img")).toHaveCount(0);

    await page.goto("/design/colors");
    await expect(page.locator("html")).toHaveClass(new RegExp(`\\b${mode}\\b`));
    const palette = page.getByRole("region", { name: "Status badge colors" });
    await expect(palette.locator('[data-slot="badge"]')).toHaveText(labels);
    expect(await readStatusStyles(palette.locator('[data-slot="badge"]'))).toEqual(compactStyles);
  });
}

for (const width of [320, 375]) {
  test.describe(`RTL at ${width}px with reduced motion`, () => {
    test.use({ viewport: { width, height: 812 }, reducedMotion: "reduce" });

    test("wraps the long label, keeps its mark at inline start, and passes dark contrast", async ({ page }) => {
      await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click();
      await page.getByRole("button", { name: "Dark mode", exact: true }).click();
      await expect(page.locator("html")).toHaveClass(/\bdark\b/);
      const preview = page.getByRole("region", { name: "Live preview" });
      const long = preview.getByText(/^Awaiting signed instructions/);
      const link = preview.getByRole("link", { name: "Review details", exact: true });

      await expect(long).toHaveCSS("direction", "rtl");
      await expect(link).toHaveCSS("transition-property", "none");
      await link.press("Tab");
      await page.keyboard.press("Shift+Tab");
      await expect(link).toBeFocused();
      await expect(link).toHaveCSS("outline-style", "solid");
      await expect(link).toHaveCSS("outline-color", "rgb(252, 210, 24)");
      const layout = await long.evaluate((badge) => {
        const range = document.createRange();
        range.selectNode(badge.lastChild!);
        const lines = Array.from(range.getClientRects());
        const box = badge.getBoundingClientRect();
        const mark = badge.querySelector("svg")!.getBoundingClientRect();
        return {
          lines: lines.length,
          fits: lines.every((line) => line.left >= box.left && line.right <= box.right && line.bottom <= box.bottom),
          markAtStart: mark.left >= lines[0].right,
          overflows: document.documentElement.scrollWidth > innerWidth,
        };
      });
      expect(layout).toEqual({ lines: expect.any(Number), fits: true, markAtStart: true, overflows: false });
      expect(layout.lines).toBeGreaterThan(1);
      for (const name of ["Compact clean", "Classic pill"]) {
        const status = preview.getByRole("list", { name }).getByText("Needs review");
        await expect(status).toHaveCSS("direction", "rtl");
        expect(await status.evaluate((badge) => {
          const label = document.createRange();
          label.selectNode(badge.lastChild!);
          return badge.querySelector("svg")!.getBoundingClientRect().left >= label.getBoundingClientRect().right;
        })).toBe(true);
      }
      const audit = await new AxeBuilder({ page }).include(previewSelector).withTags(["wcag2aa"]).analyze();
      expect(audit.violations).toEqual([]);

      await page.goto("/design/colors");
      const palette = page.getByRole("region", { name: "Status badge colors" });
      await expect(palette).toHaveCSS("direction", "rtl");
      await expect(palette.locator('[data-slot="badge"]')).toHaveCount(statusVariants.length);
      expect(await page.locator("html").evaluate((root) => root.scrollWidth)).toBe(width);
    });
  });
}
