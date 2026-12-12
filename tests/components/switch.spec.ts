import { expect, test, type Locator } from "@playwright/test";
import { everySide, hitAreaProbes } from "../hit-area";

test.beforeEach(async ({ page }) => {
  await page.goto("/components/switch");
});

test("updates matter preferences by keyboard and skips the required setting", async ({ page }) => {
  const preferences = page.getByRole("region", { name: "Matter notifications" });
  const updates = preferences.getByRole("switch", { name: "Matter updates" });
  const digest = preferences.getByRole("switch", { name: "Weekly digest" });
  const deadlines = preferences.getByRole("switch", { name: "Deadline reminders" });
  const arabicUpdates = page.getByRole("switch", { name: "تحديثات القضايا" });

  const settings = [updates, digest, deadlines];
  for (const setting of settings) {
    await expect(setting).toHaveAttribute("data-size", "default");
  }
  const tracks = await Promise.all(settings.map(async (setting) => {
    const { x, width, height } = (await setting.boundingBox())!;
    return { x, width, height };
  }));
  expect(tracks).toEqual(Array.from({ length: settings.length }, () => tracks[0]));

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
  await expect(digest).toHaveAttribute("aria-checked", "true");

  await page.keyboard.press("Shift+Tab");
  await expect(updates).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(updates).not.toBeChecked();
  await expect(updates).toHaveAttribute("aria-checked", "false");
  await expect(updates).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(digest).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(arabicUpdates).toBeFocused();
  const disabledTrack = (await deadlines.boundingBox())!;
  await page.mouse.click(disabledTrack.x + disabledTrack.width / 2, disabledTrack.y + disabledTrack.height / 2);
  await expect(deadlines).toBeChecked();
});

async function thumbInsets(control: Locator) {
  return control.evaluate((element) => {
    const track = element.getBoundingClientRect();
    const thumb = element.querySelector('[data-slot="switch-thumb"]');
    if (!thumb) throw new Error("Switch thumb is missing");
    const bounds = thumb.getBoundingClientRect();
    const rtl = getComputedStyle(element).direction === "rtl";
    const left = bounds.left - track.left;
    const right = track.right - bounds.right;

    return {
      start: rtl ? right : left,
      end: rtl ? left : right,
      top: bounds.top - track.top,
      bottom: track.bottom - bounds.bottom,
      thumb: bounds.width,
    };
  });
}

for (const direction of ["ltr", "rtl"] as const) {
  test(`centers both sizes and keeps 2px end insets in ${direction}`, async ({ page }) => {
    if (direction === "rtl") {
      await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click();
    }

    for (const { name, tone, size, travel, thumb, initial } of [
      { name: "Matter updates", tone: "default", size: "default", travel: 14, thumb: 16, initial: true },
      { name: "Small switch", tone: "default", size: "sm", travel: 10, thumb: 12, initial: false },
    ]) {
      const control = page.getByRole("switch", { name });
      await expect(control).toHaveCSS("direction", direction);
      await expect(control).toHaveAttribute("data-tone", tone);
      await expect(control).toHaveAttribute("data-size", size);
      const expectPlacement = async (checked: boolean) => {
        await expect(control).toHaveAttribute("aria-checked", String(checked));
        await expect.poll(() => thumbInsets(control)).toEqual({
          start: checked ? travel + 2 : 2,
          end: checked ? 2 : travel + 2,
          top: 2,
          bottom: 2,
          thumb,
        });
      };

      await expectPlacement(initial);
      await control.press("Space");
      await expectPlacement(!initial);
      await control.click();
      await expectPlacement(initial);
    }
  });
}

test("mirrors the Arabic example without changing the guide direction", async ({ page }) => {
  const arabicUpdates = page.getByRole("switch", { name: "تحديثات القضايا" });
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(arabicUpdates).toHaveCSS("direction", "rtl");
  await expect.poll(() => thumbInsets(arabicUpdates)).toMatchObject({ start: 16, end: 2 });
  await arabicUpdates.focus();
  await page.keyboard.press("Space");
  await expect(arabicUpdates).not.toBeChecked();
  await expect(arabicUpdates).toHaveAttribute("aria-checked", "false");
  await expect.poll(() => thumbInsets(arabicUpdates)).toMatchObject({ start: 2, end: 16 });
});

for (const mode of ["light", "dark"] as const) {
  test(`uses the action palette when checked and neutral colors when off in ${mode} mode`, async ({ page }) => {
    if (mode === "dark") await page.getByRole("button", { name: "Dark mode" }).click();
    await expect(page.locator("html")).toHaveCSS("color-scheme", mode);

    const control = page.getByRole("switch", { name: "Matter updates" });
    const thumb = control.locator('[data-slot="switch-thumb"]');
    const expectCheckedColors = async () => {
      await expect(control).toBeChecked();
      await expect(control).toHaveCSS("background-color", "rgb(23, 23, 23)");
      await expect(thumb).toHaveCSS("background-color", "rgb(252, 210, 24)");
    };

    await expectCheckedColors();
    if (mode === "dark") {
      await expect(control).toHaveCSS("box-shadow", /rgb\(136, 136, 136\) 0px 0px 0px 1px inset/);
      await control.evaluate((element) => element.setAttribute("aria-invalid", "true"));
      await expect(control).toHaveCSS("box-shadow", /rgb\(245, 245, 245\) 0px 0px 0px 1px inset/);
      await expectCheckedColors();
      await control.evaluate((element) => element.removeAttribute("aria-invalid"));
    }
    const disabled = page.getByRole("switch", { name: "Deadline reminders" });
    await expect(disabled).toHaveCSS("background-color", "rgb(23, 23, 23)");
    await expect(disabled.locator('[data-slot="switch-thumb"]')).toHaveCSS("background-color", "rgb(252, 210, 24)");

    await control.hover();
    await expectCheckedColors();
    await page.mouse.down();
    try {
      await expectCheckedColors();
    } finally {
      await page.mouse.move(0, 0);
      await page.mouse.up();
    }
    await control.press("Space");
    await expect(control).not.toBeChecked();
    await expect(control).toHaveCSS("background-color", "rgb(138, 138, 138)");
    await expect(thumb).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await control.press("Space");
    await expect(control).toBeFocused();
    await expectCheckedColors();
  });
}

test("inherits custom action colors and falls back to ink and gold without them", async ({ page }) => {
  const control = page.getByRole("switch", { name: "Matter updates" });
  const thumb = control.locator('[data-slot="switch-thumb"]');
  await page.locator("html").evaluate((root) => {
    root.style.setProperty("--siui-action-background", "#123456");
    root.style.setProperty("--siui-action-foreground", "#FEDCBA");
  });
  await expect(control).toHaveCSS("background-color", "rgb(18, 52, 86)");
  await expect(thumb).toHaveCSS("background-color", "rgb(254, 220, 186)");

  await page.locator("html").evaluate((root) => {
    root.style.setProperty("--siui-action-background", "initial");
    root.style.setProperty("--siui-action-foreground", "initial");
  });
  await expect(control).toHaveCSS("background-color", "rgb(23, 23, 23)");
  await expect(thumb).toHaveCSS("background-color", "rgb(252, 210, 24)");
});

test("keeps the explicit tone samples comparable and their thumbs legible in both modes", async ({ page }) => {
  const samples = page.getByRole("region", { name: "Switch tones" });
  for (const mode of ["light", "dark"]) {
    if (mode === "dark") {
      await page.getByRole("button", { name: "Dark mode" }).click();
      await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    }

    const trackColors = new Set<string>();
    for (const [name, tone] of [["Blue", "blue"], ["Ink", "ink"]]) {
      const control = samples.getByRole("switch", { name, exact: true });
      await expect(control).toBeChecked();
      await expect(control).toHaveAttribute("data-tone", tone);
      await expect(control).toHaveAttribute("data-size", "default");

      const colors = await control.evaluate((track) => {
        const thumb = track.querySelector('[data-slot="switch-thumb"]');
        const context = document.createElement("canvas").getContext("2d");
        if (!thumb || !context) throw new Error("Cannot measure the switch colors");
        const color = (element: Element) => getComputedStyle(element).backgroundColor;
        const luminance = (value: string) => {
          context.fillStyle = value;
          context.fillRect(0, 0, 1, 1);
          const rgb = context.getImageData(0, 0, 1, 1).data.slice(0, 3);
          const [r, g, b] = Array.from(rgb, (channel) => {
            const normalized = channel / 255;
            return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        return {
          track: color(track),
          trackLuminance: luminance(color(track)),
          thumbLuminance: luminance(color(thumb)),
        };
      });

      trackColors.add(colors.track);
      expect(colors.thumbLuminance).toBe(1);
      const lighter = Math.max(colors.trackLuminance, colors.thumbLuminance);
      const darker = Math.min(colors.trackLuminance, colors.thumbLuminance);
      expect((lighter + 0.05) / (darker + 0.05)).toBeGreaterThanOrEqual(3);
    }
    expect(trackColors.size).toBe(2);
  }
});

test("interpolates thumb position and track color and reverses during travel", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const control = page.getByRole("switch", { name: "Small switch" });
  await expect(control).not.toBeChecked();
  const thumb = control.locator('[data-slot="switch-thumb"]');
  for (const part of [control, thumb]) {
    await expect(part).toHaveCSS("transition-duration", "0.22s");
    await expect(part).toHaveCSS("transition-timing-function", "cubic-bezier(0.645, 0.045, 0.355, 1)");
  }

  const motion = await control.evaluate(async (track: HTMLButtonElement) => {
    const thumb = track.querySelector('[data-slot="switch-thumb"]');
    if (!thumb) throw new Error("Switch thumb is missing");

    const sample = () => ({
      x: thumb.getBoundingClientRect().left - track.getBoundingClientRect().left,
      color: getComputedStyle(track).backgroundColor,
      thumbColor: getComputedStyle(thumb).backgroundColor,
    });
    const nextFrame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));
    const record = async (reverse: boolean) => {
      const frames = [];
      const start = performance.now();
      let reversal: { before: number; after: number } | undefined;

      track.click();
      while (performance.now() - start < 400) {
        await nextFrame();
        const frame = sample();
        frames.push(frame);
        if (reverse && !reversal && frame.x > 4 && frame.x < 10) {
          track.click();
          reversal = { before: frame.x, after: sample().x };
        }
      }

      return { frames, end: sample(), reversal };
    };

    const off = sample();
    const forward = await record(false);
    const backward = await record(false);
    const interrupted = await record(true);
    return { off, forward, backward, interrupted };
  });

  expect(motion.off.x).toBe(2);
  expect(motion.forward.end.x).toBe(12);
  expect(motion.forward.end.color).not.toBe(motion.off.color);
  expect(motion.forward.frames.some(({ x }) => x > 2.5 && x < 11.5)).toBe(true);
  expect(motion.forward.frames.some(({ color }) => color !== motion.off.color && color !== motion.forward.end.color)).toBe(true);
  expect(motion.forward.end.thumbColor).not.toBe(motion.off.thumbColor);
  expect(motion.forward.frames.some(({ thumbColor }) => thumbColor !== motion.off.thumbColor && thumbColor !== motion.forward.end.thumbColor)).toBe(true);
  expect(motion.backward.end).toEqual(motion.off);
  expect(motion.interrupted.reversal).toBeDefined();
  expect(motion.interrupted.reversal!.after).toBeCloseTo(motion.interrupted.reversal!.before, 0);
  expect(motion.interrupted.end).toEqual(motion.off);
  await expect(control).not.toBeChecked();
});

test("reaches the switch outside its painted track on a narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const updates = page.getByRole("switch", { name: "Matter updates" });
  await expect(updates).toBeChecked();
  await updates.scrollIntoViewIfNeeded();
  const track = (await updates.boundingBox())!;
  await page.mouse.click(track.x + track.width / 2, track.y - 8);
  await expect(updates).not.toBeChecked();
});

test("respects reduced motion on the track and thumb", async ({ page }) => {
  const updates = page.getByRole("switch", { name: "Matter updates" });
  const thumb = updates.locator('[data-slot="switch-thumb"]');

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(thumb).toHaveCSS("transition-property", /\binset-inline-start\b/);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(updates).toHaveCSS("transition-property", "none");
  await expect(thumb).toHaveCSS("transition-property", "none");
  await updates.focus();
  await page.keyboard.press("Space");
  await expect(updates).not.toBeChecked();
  await expect.poll(() => thumbInsets(updates)).toMatchObject({ start: 2, end: 16 });
});

test("keeps a centered hit area of at least 40px around both switch sizes", async ({ page }) => {
  await page.goto("/components/switch");
  for (const size of ["default", "sm"]) {
    const control = page.locator(`[data-slot="switch"][data-size="${size}"]`).first();
    // The Switch reserves a 44px square, above the 40px minimum.
    const probes = await hitAreaProbes(control, 44);
    expect(Math.max(probes.width, probes.height)).toBeLessThan(40);
    expect(probes.inside).toEqual(everySide(true));
    expect(probes.outside).toEqual(everySide(false));
  }
});
