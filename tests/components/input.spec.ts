import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/components/input");
});

test("checks and corrects a matter number with the keyboard", async ({ page }) => {
  const specimen = page.getByRole("region", { name: "Matter number entry" });
  const number = specimen.getByRole("textbox", { name: "Matter number", exact: true });
  const check = specimen.getByRole("button", { name: "Check format" });
  const feedback = specimen.getByRole("status");
  const group = specimen.locator('[data-slot="input-group"]');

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
  await expect(group).toHaveCSS("border-top-style", "dashed");
  await expect(group).toHaveCSS("outline-style", "solid");
  await expect(group).toHaveCSS("outline-width", "2px");
  await expect(group).toHaveCSS("outline-offset", "-1px");
  await expect(group).toHaveCSS("box-shadow", "none");
  await expect(number).toHaveCSS("border-top-width", "0px");
  await expect(number).toHaveCSS("outline-style", "none");
  await expect(number).toHaveCSS("box-shadow", "none");
  await expect(feedback).toHaveText("Enter four digits on each side of the hyphen.");
  await expect(number).toHaveAccessibleDescription(/Example 2026-0042.*four digits/);

  await page.keyboard.press("End");
  await page.keyboard.type("2");
  await expect(number).toHaveValue("2026-0042");
  await expect(number).not.toHaveAttribute("aria-invalid", "true");
  await expect(group).toHaveCSS("border-top-style", "solid");
  await expect(number).toHaveAccessibleDescription("Example 2026-0042");
  await expect(feedback).toHaveText("Matter number format is valid.");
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
  await expect(assigned).toBeFocused();
  await assigned.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)).then(() => undefined));
  await expect(assigned).toHaveCSS("outline-width", "2px");
  await expect(assigned).toHaveCSS("outline-offset", "-1px");
  await expect(assigned).toHaveCSS("outline-style", "solid");
  await expect(assigned).toHaveCSS("outline-color", expectedFocusColor);
  await expect(assigned).toHaveCSS("border-top-color", expectedFocusColor);
  await expect(assigned).toHaveCSS("box-shadow", "none");
  await expect(assigned).toHaveCSS("border-top-left-radius", "6px");
  await page.keyboard.type("9");
  await expect(assigned).toHaveValue("2026-0042");
  await page.keyboard.press("Tab");
  await expect(notes).toBeFocused();
  await notes.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)).then(() => undefined));
  await expect(notes).toHaveCSS("outline-width", "2px");
  await expect(notes).toHaveCSS("outline-offset", "-1px");
  await expect(notes).toHaveCSS("outline-style", "solid");
  await expect(notes).toHaveCSS("outline-color", expectedFocusColor);
  await expect(notes).toHaveCSS("border-top-color", expectedFocusColor);
  await expect(notes).toHaveCSS("box-shadow", "none");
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

test("keeps validation feedback available with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const specimen = page.getByRole("region", { name: "Matter number entry" });
  const number = specimen.getByRole("textbox", { name: "Matter number", exact: true });
  const check = specimen.getByRole("button", { name: "Check format" });

  await expect(number).toHaveCSS("transition-property", "none");
  await expect(check).toHaveCSS("transition-property", "none");
  await number.fill("invalid");
  await number.press("Enter");
  await expect(number).toBeFocused();
  await expect(specimen.getByRole("status")).toHaveText("Enter four digits on each side of the hyphen.");
});
