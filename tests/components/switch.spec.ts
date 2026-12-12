import { expect, test, type Locator } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/components/switch");
});

test("updates matter preferences by keyboard and skips the required setting", async ({ page }) => {
  const preferences = page.getByRole("region", { name: "Matter notifications" });
  const updates = preferences.getByRole("switch", { name: "Matter updates" });
  const digest = preferences.getByRole("switch", { name: "Weekly digest" });
  const deadlines = preferences.getByRole("switch", { name: "Deadline reminders" });
  const arabicUpdates = page.getByRole("switch", { name: "تحديثات القضايا" });

  await expect(updates).toBeChecked();
  await expect(updates).toHaveAccessibleDescription(
    "Get notified when someone updates a matter you follow.",
  );
  await expect(digest).not.toBeChecked();
  await expect(deadlines).toBeDisabled();
  await expect(deadlines).toBeChecked();
  await expect(deadlines).toHaveAccessibleDescription(
    "Required by your workspace administrator.",
  );

  await updates.focus();
  await page.keyboard.press("Tab");
  await expect(digest).toBeFocused();
  await expect(digest).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Space");
  await expect(digest).toBeChecked();
  await expect(preferences.getByText("On", { exact: true })).toHaveCount(3);

  await page.keyboard.press("Shift+Tab");
  await expect(updates).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(updates).not.toBeChecked();
  await expect(preferences.getByText("Off", { exact: true })).toBeVisible();
  await expect(updates).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(digest).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(arabicUpdates).toBeFocused();
  await expect(deadlines).toBeChecked();
});

async function thumbOffset(control: Locator) {
  return control.evaluate((element) => {
    const track = element.getBoundingClientRect();
    const thumb = element.querySelector('[data-slot="switch-thumb"]');
    if (!thumb) throw new Error("Switch thumb is missing");
    const bounds = thumb.getBoundingClientRect();
    return bounds.left + bounds.width / 2 - (track.left + track.width / 2);
  });
}

test("moves the thumb toward inline-end and mirrors the travel in Arabic", async ({ page }) => {
  const updates = page.getByRole("switch", { name: "Matter updates" });
  const arabicUpdates = page.getByRole("switch", { name: "تحديثات القضايا" });

  await expect(arabicUpdates).toHaveCSS("direction", "rtl");
  await expect.poll(() => thumbOffset(updates)).toBeGreaterThan(3);
  await expect.poll(() => thumbOffset(arabicUpdates)).toBeLessThan(-3);

  await updates.click();
  await arabicUpdates.focus();
  await page.keyboard.press("Space");
  await expect(arabicUpdates).not.toBeChecked();
  await expect(page.getByText("متوقف", { exact: true })).toBeVisible();
  await expect.poll(() => thumbOffset(updates)).toBeLessThan(-3);
  await expect.poll(() => thumbOffset(arabicUpdates)).toBeGreaterThan(3);
});

test("respects reduced motion on the track and thumb", async ({ page }) => {
  const updates = page.getByRole("switch", { name: "Matter updates" });
  const thumb = updates.locator('[data-slot="switch-thumb"]');

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(thumb).toHaveCSS("transition-property", /translate|transform/);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(updates).toHaveCSS("transition-property", "none");
  await expect(thumb).toHaveCSS("transition-property", "none");
  await updates.focus();
  await page.keyboard.press("Space");
  await expect(updates).not.toBeChecked();
  await expect.poll(() => thumbOffset(updates)).toBeLessThan(-3);
});
