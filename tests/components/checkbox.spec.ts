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
    const check = statement.locator('[data-slot="checkbox-check-icon"]');
    await expect(check).toHaveCSS("transition-property", "none");
    await expect(check.locator(":scope > path")).toHaveCSS("mask-image", "none");
    await label.click();
    await expect(statement).toBeChecked();
    await expect(check).toHaveCSS("opacity", "1");
    await expect(evidence.getByRole("checkbox", { name: "Select all available documents" })).toBeChecked();
    await expect(count).toHaveText("2 of 2 available selected");
  });
});

test("draws the check on Space while applying the checked state immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click();
  await page.getByRole("button", { name: "Dark mode" }).click();

  const bulk = page.getByRole("checkbox", { name: "Select all available documents" });
  const agreement = page.getByRole("checkbox", { name: "Executed services agreement" });
  const check = bulk.locator('[data-slot="checkbox-check-icon"]');
  const draw = check.locator("mask path");
  await expect(agreement.locator("mask path")).toHaveCSS("stroke-dashoffset", "0px");
  await expect(bulk).toHaveAttribute("aria-checked", "mixed");
  await expect(bulk).toHaveCSS("direction", "rtl");
  await bulk.focus();

  // Sample the actual transitions at fixed times even if browser frames are slow.
  await draw.evaluate((path: SVGPathElement) => {
    path.addEventListener("transitionrun", () => {
      for (const transition of path.ownerSVGElement!.getAnimations({ subtree: true })) {
        transition.pause();
        transition.currentTime = 90;
      }
    }, { once: true });
  });
  await page.keyboard.press("Space");

  await expect(bulk).toHaveAttribute("aria-checked", "true");
  await expect(bulk).toBeFocused();
  await expect(bulk.locator('[data-slot="checkbox-mixed-icon"]')).toHaveCSS("opacity", "0");
  await expect.poll(() => draw.evaluate((path) => path.getAnimations()[0]?.playState)).toBe("paused");
  const stroke = await check.evaluate((icon) => {
    const path = icon.querySelector("mask path")!;
    const offset = () => parseFloat(getComputedStyle(path).strokeDashoffset);
    const early = offset();
    const rotation = parseFloat(getComputedStyle(icon).rotate);
    const transitions = icon.getAnimations({ subtree: true });
    const duration = path.getAnimations()[0].effect!.getComputedTiming().duration;
    for (const transition of transitions) transition.currentTime = 165;
    const late = offset();
    for (const transition of transitions) transition.finish();
    return { early, late, rotation, duration };
  });
  await expect(check.locator(":scope > path")).toHaveCSS("mask-image", /url\(/);
  expect(stroke.early).toBeGreaterThan(0.4);
  expect(stroke.early).toBeLessThan(0.9);
  expect(stroke.late).toBeGreaterThan(0);
  expect(stroke.late).toBeLessThan(stroke.early);
  expect(stroke.rotation).toBeGreaterThan(0);
  expect(stroke.duration).toBe(280);
  await expect(draw).toHaveCSS("stroke-dashoffset", "0px");
  await expect(check).toHaveCSS("rotate", "0deg");
});

test("retargets the stroke during rapid pointer clicks with stable control bounds", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const evidence = page.getByRole("group", { name: "Select evidence documents" });
  const statement = evidence.getByRole("checkbox", { name: "Witness statement" });
  const agreement = evidence.getByRole("checkbox", { name: "Executed services agreement" });
  const draw = statement.locator("mask path");
  await statement.scrollIntoViewIfNeeded();
  await expect(draw).toHaveCSS("stroke-dashoffset", "1px");
  const bounds = (await statement.boundingBox())!;
  const neighborBounds = await agreement.boundingBox();
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height / 2;

  // Record the checked state and starting offset of each resulting transition.
  const samples = await draw.evaluateHandle((path) => {
    const control = path.closest('[role="checkbox"]')!;
    const samples: Array<{ state: string | null; from: number }> = [];
    path.addEventListener("transitionrun", () => {
      const effect = path.getAnimations()[0]?.effect;
      const start = effect instanceof KeyframeEffect && effect.getKeyframes()[0].strokeDashoffset;
      if (typeof start === "string") {
        samples.push({ state: control.getAttribute("aria-checked"), from: parseFloat(start) });
      }
    });
    return samples;
  });

  await page.mouse.click(x, y, { delay: 0 });
  await page.mouse.click(x, y, { delay: 90 });
  await page.mouse.click(x, y, { delay: 35 });
  await expect(statement).toBeChecked();
  await expect.poll(async () => (await samples.jsonValue()).map(({ state }) => state))
    .toEqual(["true", "false", "true"]);
  const [, exit, reentry] = await samples.jsonValue();
  expect(exit.from).toBeGreaterThan(0);
  expect(exit.from).toBeLessThan(1);
  expect(reentry.from).toBeGreaterThan(exit.from);
  expect(reentry.from).toBeLessThan(1);
  expect(await statement.boundingBox()).toEqual(bounds);
  expect(await agreement.boundingBox()).toEqual(neighborBounds);
  await expect(draw).toHaveCSS("stroke-dashoffset", "0px");
  expect(await statement.boundingBox()).toEqual(bounds);
  expect(await agreement.boundingBox()).toEqual(neighborBounds);
});

test("shows distinct static mixed and checked glyphs in forced colors", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "no-preference" });
  const bulk = page.getByRole("checkbox", { name: "Select all available documents" });
  const check = bulk.locator('[data-slot="checkbox-check-icon"]');
  const mixed = bulk.locator('[data-slot="checkbox-mixed-icon"]');

  await expect(bulk).toHaveAttribute("aria-checked", "mixed");
  await expect(mixed).toHaveCSS("opacity", "1");
  await expect(check).toHaveCSS("opacity", "0");
  await expect(bulk).toHaveCSS("transition-property", "none");
  await expect(check).toHaveCSS("transition-property", "none");
  await expect(check.locator(":scope > path")).toHaveCSS("mask-image", "none");
  await bulk.focus();
  await expect(bulk).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Space");
  await expect(bulk).toBeChecked();
  await expect(check).toHaveCSS("opacity", "1");
  await expect(mixed).toHaveCSS("opacity", "0");
  const colors = await bulk.evaluate((control) => {
    const { backgroundColor, color } = getComputedStyle(control);
    return { backgroundColor, color };
  });
  expect(colors.color).not.toBe(colors.backgroundColor);
});
