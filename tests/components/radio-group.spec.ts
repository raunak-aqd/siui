import { expect, test } from "@playwright/test";
import { everySide, hitAreaProbes } from "../hit-area";

for (const { rtl, reduced } of [
  { rtl: false, reduced: false },
  { rtl: false, reduced: true },
  { rtl: true, reduced: true },
]) {
  test.describe(`${rtl ? "RTL" : "LTR"}${reduced ? " with reduced motion" : ""}`, () => {
    test.use(reduced
      ? { viewport: { width: 320, height: 812 }, reducedMotion: "reduce", colorScheme: "dark" }
      : { reducedMotion: "no-preference" });

    test("selects an approval route with Radix keyboard and focus behavior", async ({ page }) => {
      await page.goto("/components/radio-group");
      await expect(page.getByRole("heading", { name: "Radio Group", exact: true })).toBeVisible();
      if (rtl) {
        await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click();
      }

      const preview = page.getByRole("region", { name: "Live preview" });
      const group = preview.getByRole("radiogroup", { name: "Approval routing mode" });
      const owner = group.getByRole("radio", { name: "Matter owner", exact: true });
      const sequence = group.getByRole("radio", { name: "Sequential review", exact: true });
      const parallel = group.getByRole("radio", { name: "Parallel review", exact: true });
      const committee = group.getByRole("radio", { name: "Committee review", exact: true });
      const selected = group.getByRole("radio", { checked: true });

      await expect(group).toHaveCSS("direction", rtl ? "rtl" : "ltr");
      await expect(group.getByRole("radio")).toHaveCount(4);
      await expect(selected).toHaveCount(1);
      await expect(owner).toBeChecked();
      await expect(owner).toHaveAccessibleDescription("Send approval to the assigned matter owner.");
      await expect(sequence).toHaveAccessibleDescription("Send to each approver in order.");
      await expect(parallel).toHaveAccessibleDescription("Send to all approvers at the same time.");
      await expect(committee).toHaveAccessibleDescription("Available once an approval committee is configured.");
      await expect(committee).toBeDisabled();
      await expect(committee).not.toBeChecked();

      // Start at the page's back link so sidebar entries cannot affect tab traversal.
      await page.getByRole("link", { name: "All components", exact: true }).focus();
      await page.keyboard.press("Tab");
      await expect(owner).toBeFocused();
      await expect(owner).toHaveCSS("outline-style", "solid");
      const forward = rtl ? "ArrowLeft" : "ArrowRight";
      const backward = rtl ? "ArrowRight" : "ArrowLeft";
      await page.keyboard.press(forward);
      await expect(sequence).toBeFocused();
      await expect(sequence).toBeChecked();
      const dot = sequence.locator('[data-slot="radio-group-indicator"] > span');
      await expect(dot).toBeVisible();
      await expect(dot).toHaveCSS("animation-name", reduced ? "none" : "siui-radio-select");
      if (!reduced) {
        await expect(dot).toHaveCSS("animation-duration", "0.22s");
        await expect(dot).toHaveCSS("animation-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)");
      }
      await expect(owner).not.toBeChecked();

      await page.keyboard.press(backward);
      await expect(owner).toBeFocused();
      await expect(owner).toBeChecked();
      await page.keyboard.press("ArrowUp");
      await expect(parallel).toBeFocused();
      await expect(parallel).toBeChecked();
      await page.keyboard.press("ArrowDown");
      await expect(owner).toBeFocused();
      await expect(owner).toBeChecked();

      await page.keyboard.press("Tab");
      await expect(group.getByRole("radio").and(page.locator(":focus"))).toHaveCount(0);
      await page.keyboard.press("Shift+Tab");
      await expect(owner).toBeFocused();
      // Give an unchecked item focus to exercise Space independently of arrow selection.
      await parallel.focus();
      await expect(parallel).not.toBeChecked();
      await page.keyboard.press("Space");
      await expect(parallel).toBeChecked();
      await expect(parallel).toBeFocused();
      await expect(selected).toHaveCount(1);
      await group.getByText("Matter owner", { exact: true }).click();
      await expect(owner).toBeChecked();

      if (rtl) {
        for (const width of [320, 375]) {
          await page.setViewportSize({ width, height: 812 });
          expect(await group.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
          const control = await owner.boundingBox();
          const label = await group.getByText("Matter owner", { exact: true }).boundingBox();
          expect(control!.x).toBeGreaterThan(label!.x + label!.width);
        }
      }
    });
  });
}

test("extends each radio to a centered 40px hit area that selects it", async ({ page }) => {
  await page.goto("/components/radio-group");
  const group = page.getByRole("region", { name: "Live preview" }).getByRole("radiogroup", { name: "Approval routing mode" });
  const target = group.getByRole("radio", { checked: false }).first();
  // The specimen's option labels cover each whole row; set them aside to probe the primitive.
  await group.locator("label").evaluateAll((labels) => labels.forEach((label) => { (label as HTMLElement).style.pointerEvents = "none"; }));
  const probes = await hitAreaProbes(target);
  expect([probes.width, probes.height]).toEqual([16, 16]);
  expect(probes.inside).toEqual(everySide(true));
  expect(probes.outside).toEqual(everySide(false));
  const id = await target.evaluate((element) => element.id);
  const box = (await target.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2 - 19, box.y + box.height / 2);
  await expect(group.locator(`[id="${id}"]`)).toHaveAttribute("aria-checked", "true");
});
