import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/components/checkbox");
});

test("selects available evidence by keyboard and announces the current count", async ({ page }) => {
  const evidence = page.getByRole("group", { name: "Select evidence documents" });
  const bulk = evidence.getByRole("checkbox", { name: "Select all available documents" });
  const agreement = evidence.getByRole("checkbox", { name: "Executed services agreement" });
  const statement = evidence.getByRole("checkbox", { name: "Witness statement" });
  const archive = evidence.getByRole("checkbox", { name: "Correspondence archive" });
  const status = page.getByRole("region", { name: "Live preview" }).getByRole("status");
  const indicator = bulk.locator('[data-slot="checkbox-indicator"]');
  const mixedIndicator = indicator.locator('[data-slot="checkbox-mixed-icon"]');
  const checkedIndicator = indicator.locator('[data-slot="checkbox-check-icon"]');

  await expect(bulk).toHaveAttribute("aria-checked", "mixed");
  await expect(indicator).toHaveAttribute("data-state", "indeterminate");
  await expect(mixedIndicator).toHaveCSS("opacity", "1");
  await expect(checkedIndicator).toHaveCSS("opacity", "0");
  await expect(agreement).toBeChecked();
  await expect(statement).not.toBeChecked();
  await expect(archive).toBeDisabled();
  await expect(archive).toHaveAccessibleDescription("ZIP · Restricted access");
  await expect(status).toHaveText("1 of 2 available selected");

  await agreement.focus();
  await page.keyboard.press("Shift+Tab");
  await expect(bulk).toBeFocused();
  await expect(bulk).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Space");
  await expect(bulk).toBeChecked();
  await expect(indicator).toHaveAttribute("data-state", "checked");
  await expect(checkedIndicator).toHaveCSS("opacity", "1");
  await expect(mixedIndicator).toHaveCSS("opacity", "0");
  await expect(agreement).toBeChecked();
  await expect(statement).toBeChecked();
  await expect(archive).not.toBeChecked();
  await expect(status).toHaveText("2 of 2 available selected");

  await page.keyboard.press("Space");
  await expect(bulk).toHaveAttribute("aria-checked", "false");
  await expect(agreement).not.toBeChecked();
  await expect(statement).not.toBeChecked();
  await expect(status).toHaveText("0 of 2 available selected");

  await page.keyboard.press("Tab");
  await expect(agreement).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(statement).toBeFocused();
  await page.keyboard.press("Space");
  await expect(bulk).toHaveAttribute("aria-checked", "mixed");
  await expect(status).toHaveText("1 of 2 available selected");

  await page.keyboard.press("Tab");
  await expect(archive).not.toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(statement).toBeFocused();
});

test.describe("narrow RTL with reduced motion", () => {
  test.use({ viewport: { width: 320, height: 812 }, reducedMotion: "reduce" });

  test("mirrors checkbox placement and updates from its label without a transition", async ({ page }) => {
    await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click();
    await page.getByRole("button", { name: "Dark mode" }).click();
    const evidence = page.getByRole("group", { name: "Select evidence documents" });
    const statement = evidence.getByRole("checkbox", { name: "Witness statement" });
    const label = evidence.getByText("Witness statement", { exact: true });
    const status = page.getByRole("region", { name: "Live preview" }).getByRole("status");
    const count = status.locator('bdi[lang="en"][dir="ltr"]');

    await expect(page.locator("html")).toContainClass("dark");
    await expect(evidence).toHaveCSS("direction", "rtl");
    await expect(status).toHaveCSS("direction", "rtl");
    await expect(count).toHaveText("1 of 2 available selected");
    const checkboxBounds = await statement.boundingBox();
    const labelBounds = await label.boundingBox();
    expect(checkboxBounds!.x).toBeGreaterThan(labelBounds!.x + labelBounds!.width);
    await expect(statement).toHaveCSS("transition-property", "none");
    await expect(statement.locator('[data-slot="checkbox-check-icon"]')).toHaveCSS("transition-property", "none");
    await label.click();
    await expect(statement).toBeChecked();
    await expect(evidence.getByRole("checkbox", { name: "Select all available documents" })).toBeChecked();
    await expect(count).toHaveText("2 of 2 available selected");
  });
});

test("transitions both glyphs when the mixed checkbox is checked", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const bulk = page.getByRole("checkbox", { name: "Select all available documents" });
  const motion = await bulk.evaluate(async (control: HTMLButtonElement) => {
    const glyphs = [...control.querySelectorAll("svg")];
    glyphs.forEach((glyph) => getComputedStyle(glyph).opacity);
    control.click();
    await new Promise(requestAnimationFrame);
    return glyphs.map((glyph) =>
      glyph.getAnimations().some((animation) =>
        animation instanceof CSSTransition && animation.transitionProperty === "opacity"
      )
    );
  });
  expect(motion).toEqual([true, true]);
  await expect(bulk).toBeChecked();
});
