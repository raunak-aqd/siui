import { expect, test } from "@playwright/test";

const halo = / 0px 0px 8px 1px$/;

test.beforeEach(async ({ page }) => {
  await page.goto("/components/input");
});

test("checks and corrects a matter number with the keyboard", async ({ page }) => {
  const specimen = page.getByRole("region", { name: "Matter number entry" });
  const number = specimen.getByRole("textbox", { name: "Matter number", exact: true });
  const check = specimen.getByRole("button", { name: "Check format" });
  const feedback = specimen.getByRole("status");
  const group = specimen.locator('[data-slot="input-group"]');
  const errorIcon = group.locator('[data-slot="field-error-icon"]');

  await expect(group).toHaveCSS("transition-property", "box-shadow");
  await expect(group).toHaveCSS("box-shadow", "none");

  await expect(number).toHaveAccessibleDescription("Example 2026-0042");
  await expect(number).toHaveJSProperty("required", true);
  await expect(number).not.toHaveAttribute("aria-invalid", "true");
  await number.focus();
  await page.keyboard.press("Enter");
  await expect(feedback).toHaveText("Enter a matter number.");

  await page.keyboard.type("2026-004");
  await page.keyboard.press("Tab");
  await expect(check).toBeFocused();
  await page.keyboard.press("Space");
  await expect(number).toBeFocused();
  await expect(number).toHaveAttribute("aria-invalid", "true");
  await expect(errorIcon).toBeVisible();
  await expect(group).toHaveCSS("border-top-style", "dashed");
  await expect(group).toHaveCSS("outline-style", "solid");
  await expect(group).toHaveCSS("outline-width", "2px");
  await expect(group).toHaveCSS("outline-offset", "-1px");
  await expect(group).toHaveCSS("box-shadow", halo);
  await expect(number).toHaveCSS("border-top-width", "0px");
  await expect(number).toHaveCSS("outline-style", "none");
  await expect(number).toHaveCSS("box-shadow", "none");
  await expect(feedback).toHaveText("Enter four digits on each side of the hyphen.");
  await expect(number).toHaveAccessibleDescription(/Example 2026-0042.*four digits/);

  await page.keyboard.press("End");
  await page.keyboard.type("2");
  await expect(number).toHaveValue("2026-0042");
  await expect(number).not.toHaveAttribute("aria-invalid", "true");
  await expect(errorIcon).toHaveCount(0);
  await expect(group).toHaveCSS("border-top-style", "solid");
  await expect(number).toHaveAccessibleDescription("Example 2026-0042");
  await expect(feedback).toHaveText("Matter number format is valid.");

  await page.keyboard.press("Backspace");
  await expect(number).toHaveAttribute("aria-invalid", "true");
  await expect(feedback).toHaveText("Enter four digits on each side of the hyphen.");
  await page.keyboard.press("Tab");
  await expect(check).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expect(number).toBeFocused();
  await expect(number).toBeEmpty();
  await expect(number).not.toHaveAttribute("aria-invalid");
  await expect(number).toHaveAccessibleDescription("Example 2026-0042");
  await expect(feedback).toBeEmpty();
  await number.fill("2026-0042");
  await expect(feedback).toBeEmpty();
  await number.press("Enter");
  await expect(feedback).toHaveText("Matter number format is valid.");
  await page.keyboard.press("Tab");
  await expect(check).toBeFocused();
  await expect(group).toHaveCSS("outline-style", "none");
  await expect(group).toHaveCSS("transition-duration", "0.22s");
  await expect(group).toHaveCSS("box-shadow", "none");
});

test("keeps the assigned number focusable and skips the disabled field", async ({ page }) => {
  const specimen = page.getByRole("region", { name: "Matter number entry" });
  const check = specimen.getByRole("button", { name: "Check format" });
  const assigned = specimen.getByRole("textbox", { name: "Assigned matter number" });
  const pending = specimen.getByRole("textbox", { name: "Pending matter number" });
  const notes = specimen.getByRole("textbox", { name: "Intake notes" });
  const expectedFocusColor = await specimen.evaluate(element => {
    const sample = document.createElement("span");
    sample.hidden = true;
    sample.style.color = "var(--siui-field-focus, var(--primary))";
    element.append(sample);
    const color = getComputedStyle(sample).color;
    sample.remove();
    return color;
  });

  await expect(assigned).toHaveJSProperty("readOnly", true);
  await expect(assigned).toHaveAccessibleDescription("Read only");
  await expect(pending).toBeDisabled();
  await expect(pending).toHaveAccessibleDescription("Available after intake approval.");
  await check.click();
  await expect(specimen.getByRole("status")).toHaveText("Enter a matter number.");
  await page.keyboard.press("Tab");
  await expect(check).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(specimen.getByRole("button", { name: "Reset" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(specimen.getByRole("button", { name: "Missing value" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(specimen.getByRole("button", { name: "Invalid format" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(assigned).toBeFocused();
  await expect(assigned).toHaveCSS("transition-property", "box-shadow");
  await expect(assigned).toHaveCSS("transition-duration", "0.22s");
  await expect(assigned).toHaveCSS("outline-width", "2px");
  await expect(assigned).toHaveCSS("outline-offset", "-1px");
  await expect(assigned).toHaveCSS("outline-style", "solid");
  await expect(assigned).toHaveCSS("outline-color", expectedFocusColor);
  await expect(assigned).toHaveCSS("border-top-color", expectedFocusColor);
  await expect(assigned).toHaveCSS("box-shadow", halo);
  await expect(assigned).toHaveCSS("border-top-left-radius", "6px");
  await page.keyboard.type("9");
  await expect(assigned).toHaveValue("2026-0042");
  await page.keyboard.press("Tab");
  await expect(notes).toBeFocused();
  await expect(assigned).toHaveCSS("box-shadow", "none");
  await expect(notes).toHaveCSS("transition-duration", "0.22s");
  await expect(notes).toHaveCSS("outline-width", "2px");
  await expect(notes).toHaveCSS("outline-offset", "-1px");
  await expect(notes).toHaveCSS("outline-style", "solid");
  await expect(notes).toHaveCSS("outline-color", expectedFocusColor);
  await expect(notes).toHaveCSS("border-top-color", expectedFocusColor);
  await expect(notes).toHaveCSS("box-shadow", halo);
  await expect(pending).toHaveCSS("outline-style", "none");
  await notes.pressSequentially("Confirm filing date");
  await expect(notes).toHaveValue("Confirm filing date");
  await page.keyboard.press("Shift+Tab");
  await expect(assigned).toBeFocused();
});

test("mirrors the panels in RTL and keeps the identifier left to right", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const specimen = page.getByRole("region", { name: "Matter number entry" });
  const number = specimen.getByRole("textbox", { name: "Matter number", exact: true });
  const direction = page.getByRole("button", { name: "Right-to-left layout" });
  if ((await direction.getAttribute("aria-pressed")) !== "true") {
    await direction.click();
  }

  await expect(specimen).toHaveCSS("direction", "rtl");
  await expect(number).toHaveCSS("direction", "ltr");
  const icon = specimen.locator('[data-slot="input-group-addon"] svg');
  await icon.click();
  await expect(number).toBeFocused();
  await expect.poll(() => specimen.evaluate(element => {
    const icon = element.querySelector('[data-slot="input-group-addon"] svg')?.getBoundingClientRect();
    const entry = element.querySelector("input[required]")?.getBoundingClientRect();
    const record = element.querySelector("input[readonly]")?.getBoundingClientRect();
    if (!icon || !entry || !record) return null;
    return { iconAtStart: icon.left >= entry.right, entryOnRight: entry.left > record.right };
  })).toEqual({ iconAtStart: true, entryOnRight: true });
  await number.fill("2026-0042");
  await number.press("Enter");
  await expect(specimen.getByRole("status")).toHaveText("Matter number format is valid.");
});

for (const mode of ["reduce", "no-preference"] as const) {
  test(`keeps wrapped RTL feedback stable during swaps with motion set to ${mode}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: mode });
    await page.setViewportSize({ width: 320, height: 800 });
    await page.getByRole("button", { name: "Right-to-left layout" }).click();
    await page.getByRole("button", { name: "Dark mode" }).click();
    await page.evaluate(() => document.fonts.ready);
    const specimen = page.getByRole("region", { name: "Matter number entry" });
    const number = specimen.getByRole("textbox", { name: "Matter number", exact: true });
    const status = specimen.getByRole("status");
    const group = specimen.locator('[data-slot="input-group"]');
    const feedback = specimen.locator('[data-slot="matter-number-feedback"]');
    const invalid = feedback.locator('[data-feedback="format"]');
    const valid = feedback.locator('[data-feedback="valid"]');
    const geometry = () => specimen.evaluate((element) => {
      const selectors = ["form", '[data-slot="matter-number-feedback"]', '[type="submit"]', '[type="reset"]', "textarea"];
      return selectors.map((selector) => {
        const { x, y, width, height } = element.querySelector(selector)!.getBoundingClientRect();
        return { x, y, width, height };
      });
    });

    await expect(specimen).toHaveCSS("direction", "rtl");
    await expect(page.locator("html")).toContainClass("dark");
    const initial = await geometry();
    await number.fill("invalid");
    await number.press("Enter");
    await expect(number).toBeFocused();
    await expect(group).toHaveCSS("box-shadow", halo);
    await expect(group).toHaveCSS("transition-property", mode === "reduce" ? "none" : "box-shadow");
    await expect(invalid).toHaveCSS("transition-property", mode === "reduce" ? "none" : "translate");
    if (mode === "no-preference") {
      await expect(group).toHaveCSS("transition-duration", "0.22s");
      await expect(group).toHaveCSS("transition-timing-function", "cubic-bezier(0.2, 0.7, 0.3, 1)");
      await expect(invalid).toHaveCSS("transition-duration", "0.22s");
      await expect(invalid).toHaveCSS("transition-timing-function", "cubic-bezier(0.2, 0.7, 0.3, 1)");
    }
    await expect(status).toHaveText("Enter four digits on each side of the hyphen.");
    await expect(number).toHaveAccessibleDescription(/Example 2026-0042.*four digits/);
    await expect(invalid).toHaveCSS("border-right-width", "2px");
    expect(await geometry()).toEqual(initial);
    await expect(invalid).toHaveCSS("visibility", "visible");
    if (mode === "no-preference") await expect(invalid).toHaveCSS("translate", "0px");
    expect(await invalid.evaluate((row) => {
      const copy = row.querySelector("span")!;
      const range = document.createRange();
      range.selectNodeContents(copy);
      const lines = Array.from(range.getClientRects());
      const bounds = row.parentElement!.getBoundingClientRect();
      return lines.length >= 2 && lines.every((line) =>
        line.left >= bounds.left && line.right <= bounds.right && line.bottom <= bounds.bottom,
      );
    })).toBe(true);

    for (const [value, incoming, message] of [
      ["2026-0042", valid, "Matter number format is valid."],
      ["2026-004", invalid, "Enter four digits on each side of the hyphen."],
      ["2026-0042", valid, "Matter number format is valid."],
    ] as const) {
      const swap = await incoming.evaluateHandle((row) => {
        const samples: { duration: number | null; travel: number; opacity: string; visibility: string }[] = [];
        new MutationObserver((_, observer) => {
          observer.disconnect();
          const motion = row.getAnimations().find((animation) =>
            animation instanceof CSSTransition && animation.transitionProperty === "translate"
          );
          const duration = motion?.effect?.getComputedTiming().activeDuration;
          if (motion && typeof duration === "number") {
            motion.pause();
            motion.currentTime = duration / 2;
          }
          const style = getComputedStyle(row);
          samples.push({
            duration: typeof duration === "number" ? duration : null,
            travel: parseFloat(style.translate.split(" ")[1] ?? "0"),
            opacity: style.opacity,
            visibility: style.visibility,
          });
        }).observe(row, { attributeFilter: ["data-current"] });
        return samples;
      });
      await number.fill(value);
      await expect(status).toHaveText(message);
      const samples = await swap.jsonValue();
      expect(samples).toHaveLength(1);
      const [sample] = samples;
      expect(sample.opacity).toBe("1");
      expect(sample.visibility).toBe("visible");
      const outgoing = incoming === valid ? invalid : valid;
      await expect(outgoing).toHaveCSS("visibility", "hidden");
      if (mode === "reduce") {
        expect(sample.duration).toBeNull();
        expect(sample.travel).toBe(0);
      } else {
        expect(sample.duration).toBe(220);
        expect(sample.travel).toBeGreaterThan(0);
        expect(sample.travel).toBeLessThan(2);
      }
      expect(await geometry()).toEqual(initial);
    }
    await expect(number).toHaveAccessibleDescription("Example 2026-0042");
    expect(await geometry()).toEqual(initial);
    await expect(invalid).toHaveCSS("visibility", "hidden");
    await expect(valid).toHaveCSS("opacity", "1");
    await expect(valid.locator("svg")).toBeVisible();
    await specimen.getByRole("button", { name: "Reset" }).click();
    await expect(status).toBeEmpty();
    expect(await geometry()).toEqual(initial);
    await expect(valid).toHaveCSS("visibility", "hidden");
    expect(await geometry()).toEqual(initial);
  });
}

test("keeps one system focus perimeter and a distinct invalid boundary in forced colors", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  const specimen = page.getByRole("region", { name: "Matter number entry" });
  const number = specimen.getByRole("textbox", { name: "Matter number", exact: true });
  const group = specimen.locator('[data-slot="input-group"]');

  await number.press("Enter");
  await expect(number).toBeFocused();
  await expect(group).toHaveCSS("outline-width", "2px");
  await expect(group).toHaveCSS("outline-style", "solid");
  await expect(group).toHaveCSS("box-shadow", "none");
  await expect(specimen.locator('[data-slot="field-error-glow"]')).toHaveCSS("animation-name", "none");
  await expect(number).toHaveCSS("outline-style", "none");
  await number.press("Tab");
  await expect(group).toHaveCSS("outline-style", "none");
  await expect(group).toHaveCSS("border-top-style", "dashed");
  await expect(specimen.getByRole("status")).toHaveText("Enter a matter number.");
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`replays each error in place with motion set to ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    const specimen = page.getByRole("region", { name: "Matter number entry" });
    const number = specimen.getByRole("textbox", { name: "Matter number", exact: true });
    const status = specimen.getByRole("status");
    const glow = specimen.locator('[data-slot="field-error-glow"]');
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const geometry = () => specimen.evaluate((section) =>
      [...section.querySelectorAll('input, button, [data-slot="matter-number-feedback"]')].map((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        const { scale, transform, translate } = getComputedStyle(element);
        return { x: x + scrollX, y: y + scrollY, width, height, scale, transform, translate };
      })
    );
    const before = await geometry();
    let previousGlow;
    for (const [label, value, message] of [
      ["Missing value", "", "Enter a matter number."],
      ["Invalid format", "2026-004", "Enter four digits on each side of the hyphen."],
      ["Invalid format", "2026-004", "Enter four digits on each side of the hyphen."],
    ]) {
      const example = specimen.getByRole("button", { name: label });
      await example.click();
      expect(await number.getAttribute("aria-invalid")).toBe("true");
      expect(await number.inputValue()).toBe(value);
      expect(await status.textContent()).toBe(message);
      await expect(number).toHaveAccessibleDescription(`Example 2026-0042 ${message}`);
      await expect(example).toBeFocused();
      if (previousGlow) {
        expect(await previousGlow.evaluate((element) => element.isConnected)).toBe(false);
        await previousGlow.dispose();
      }
      previousGlow = await glow.elementHandle();
      const pulse = await glow.evaluate((element) => {
        const animation = element.getAnimations()[0];
        const duration = animation?.effect?.getComputedTiming().activeDuration;
        if (typeof duration !== "number") return null;
        animation.pause();
        animation.currentTime = duration / 4;
        const peak = getComputedStyle(element).opacity;
        animation.finish();
        return { duration, peak, settled: getComputedStyle(element).opacity };
      });
      expect(pulse).toEqual(reducedMotion === "reduce" ? null : { duration: 220, peak: "1", settled: "0" });
      expect(await geometry()).toEqual(before);
    }
    await previousGlow?.dispose();
  });
}
