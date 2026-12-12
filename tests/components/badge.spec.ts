import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const previewSelector = 'section[aria-labelledby="live-preview"]';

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
  await expect(link).toHaveCSS("transition-duration", "0.2s");

  for (let i = 0; i < 80; i++) {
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
      const audit = await new AxeBuilder({ page }).include(previewSelector).withTags(["wcag2aa"]).analyze();
      expect(audit.violations).toEqual([]);
    });
  });
}
