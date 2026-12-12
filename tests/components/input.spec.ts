import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/components/input");
});

test("checks and corrects a matter number with the keyboard", async ({ page }) => {
  const specimen = page.getByRole("region", { name: "Matter number entry" });
  const number = specimen.getByRole("textbox", { name: "Matter number", exact: true });
  const check = specimen.getByRole("button", { name: "Check format" });
  const feedback = specimen.getByRole("status");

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
  await expect(feedback).toHaveText("Enter four digits on each side of the hyphen.");
  await expect(number).toHaveAccessibleDescription(/Example 2026-0042.*four digits/);

  await page.keyboard.press("End");
  await page.keyboard.type("2");
  await expect(number).toHaveValue("2026-0042");
  await expect(number).not.toHaveAttribute("aria-invalid", "true");
  await expect(number).toHaveAccessibleDescription("Example 2026-0042");
  await expect(feedback).toHaveText("Matter number format is valid.");
});

test("keeps the assigned number focusable and skips the disabled field", async ({ page }) => {
  const specimen = page.getByRole("region", { name: "Matter number entry" });
  const check = specimen.getByRole("button", { name: "Check format" });
  const assigned = specimen.getByRole("textbox", { name: "Assigned matter number" });
  const pending = specimen.getByRole("textbox", { name: "Pending matter number" });

  await expect(assigned).toHaveJSProperty("readOnly", true);
  await expect(assigned).toHaveAccessibleDescription("Read only");
  await expect(pending).toBeDisabled();
  await expect(pending).toHaveAccessibleDescription("Available after intake approval.");
  await check.focus();
  await page.keyboard.press("Tab");
  await expect(assigned).toBeFocused();
  await page.keyboard.type("9");
  await expect(assigned).toHaveValue("2026-0042");
  await page.keyboard.press("Tab");
  await expect(specimen.locator(":focus")).toHaveCount(0);
  await page.keyboard.press("Shift+Tab");
  await expect(assigned).toBeFocused();
});

test("mirrors the panels in RTL and keeps the identifier left to right", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const specimen = page.getByRole("region", { name: "Matter number entry" });
  const number = specimen.getByRole("textbox", { name: "Matter number", exact: true });
  const assigned = specimen.getByRole("textbox", { name: "Assigned matter number" });
  const direction = page.getByRole("button", { name: "Right-to-left layout" });
  if ((await direction.getAttribute("aria-pressed")) !== "true") {
    await direction.click();
  }

  await expect(specimen).toHaveCSS("direction", "rtl");
  await expect(number).toHaveCSS("direction", "ltr");
  await expect.poll(async () => {
    const entryBounds = await number.boundingBox();
    const recordBounds = await assigned.boundingBox();
    return entryBounds && recordBounds && entryBounds.x > recordBounds.x + recordBounds.width;
  }).toBe(true);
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
