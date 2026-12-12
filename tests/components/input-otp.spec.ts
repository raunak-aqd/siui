import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { directionCookie, modeCookie } from "../../components/guide/navigation";

function specimen(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" });
  const field = preview.getByRole("textbox", { name: "Verification code" });
  const slots = preview.locator('[data-slot="input-otp-slot"]');
  const frame = preview.locator("[data-input-otp-container]");
  const verify = preview.getByRole("button", { name: "Verify code" });
  const clear = preview.getByRole("button", { name: "Clear" });
  const invitation = preview.getByRole("complementary", { name: "Demo invitation" });
  const adjacent = page.getByRole("navigation", { name: "Adjacent components" });
  return {
    preview, field, slots, frame, verify, clear, invitation,
    status: preview.getByRole("status"),
    result: preview.locator('[data-current="true"]'),
    landmarks: [frame, verify, clear, invitation, adjacent],
  };
}

function geometry(landmarks: Locator[]) {
  return Promise.all(landmarks.map((landmark) => landmark.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return [x + window.scrollX, y + window.scrollY, width, height];
  })));
}

async function expectSteady(before: number[][], landmarks: Locator[]) {
  const after = await geometry(landmarks);
  before.forEach((rect, index) => rect.forEach((value, edge) => {
    expect(Math.abs(value - after[index][edge]), `Landmark ${index + 1}, edge ${edge + 1}`).toBeLessThanOrEqual(1);
  }));
}

test("pastes and corrects a fictional invitation code in one keyboard field", async ({ context, page }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.goto("/components/input-otp");
  await page.evaluate(() => document.fonts.ready);
  const { preview, field, frame, slots, verify, clear, status, result, invitation, landmarks } = specimen(page);
  const before = await geometry(landmarks);

  await expect(preview.getByRole("textbox")).toHaveCount(1);
  await expect(preview.getByRole("separator")).toHaveCount(0);
  await expect(field).toHaveAccessibleDescription("Type or paste the six digits from the demo invitation.");
  await expect(field).toHaveAttribute("inputmode", "numeric");
  await expect(field).toHaveAttribute("autocomplete", "off");
  await expect(slots).toHaveCount(6);
  await preview.getByText("Verification code", { exact: true }).click();
  await expect(field).toBeFocused();
  await expect(frame).toHaveCSS("outline-style", "solid");
  await field.press("Tab");
  await expect(verify).toBeFocused();
  await verify.press("Tab");
  await expect(clear).toBeFocused();
  await clear.press("Shift+Tab");
  await verify.press("Space");
  await expect(field).toBeFocused();
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await expect(field).toHaveAccessibleDescription(/Enter all six digits/);
  await expect(slots.first()).toHaveCSS("border-top-style", "dashed");
  await expectSteady(before, landmarks);

  const code = await invitation.locator("code").innerText();
  await page.evaluate((value) => navigator.clipboard.writeText(value), code);
  await field.press("ControlOrMeta+v");
  await expect(field).toHaveValue("031746");
  await expect(slots).toHaveText(["0", "3", "1", "7", "4", "6"]);
  await expect(field).not.toHaveAttribute("aria-invalid");
  await expect(status).toBeEmpty();
  await expect(slots.last()).toHaveAttribute("data-active", "true");
  await field.press("Backspace");
  await field.press("8");
  await field.press("Enter");
  await expect(field).toBeFocused();
  await expect(field).toHaveValue("031748");
  await expect(status).toHaveText(/That code doesn’t match/);
  await expectSteady(before, landmarks);

  await preview.evaluate((element) => {
    function pauseFeedback(event: Event) {
      const target = event.target as HTMLElement;
      if (!target.textContent?.includes("Code verified")) return;
      const [entrance] = target.getAnimations();
      entrance.pause();
      entrance.currentTime = 90;
      element.removeEventListener("animationstart", pauseFeedback);
    }
    element.addEventListener("animationstart", pauseFeedback);
  });
  await expect(slots.last()).toHaveAttribute("data-active", "true");
  await field.press("Backspace");
  await field.press("6");
  await field.press("Enter");
  await expect(field).toBeFocused();
  await expect(status).toHaveText(/Code verified/);
  await expect(result).toHaveCSS("animation-duration", "0.22s");
  await expect.poll(() => result.evaluate((element) => element.getAnimations()[0]?.currentTime)).toBe(90);
  const travel = await result.evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).f);
  expect(travel).toBeGreaterThan(0);
  expect(travel).toBeLessThan(3);
  await expectSteady(before, landmarks);

  await clear.click();
  await expect(field).toBeFocused();
  await expect(field).toHaveValue("");
  await expect(result).toHaveCount(0);
  await expect(status).toBeEmpty();
  await expectSteady(before, landmarks);
  await field.fill("031746");
  await field.press("Enter");
  await expect(status).toHaveText(/Code verified/);
  await expect(result).toHaveCSS("transform", "none");
  await expectSteady(before, landmarks);
  await page.reload();
  await expect(field).toHaveValue("");
});

test("fits and preserves digit order, focus and wrapped feedback in dark RTL with reduced motion", async ({
  baseURL, context, page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await context.addCookies([
    { name: directionCookie, value: "rtl", url: baseURL },
    { name: modeCookie, value: "dark", url: baseURL },
  ]);
  await page.goto("/components/input-otp");
  await page.evaluate(() => document.fonts.ready);
  const { preview, field, frame, slots, verify, status, result, landmarks } = specimen(page);
  const before = await geometry(landmarks);
  await expect(page.locator("html")).toContainClass("dark");
  await expect(preview).toHaveCSS("direction", "rtl");
  await expect(frame).toHaveCSS("direction", "ltr");
  await expect(field).toHaveCSS("direction", "ltr");
  await expect(frame).toHaveCSS("transition-property", "none");
  const positions = await slots.evaluateAll((elements) => elements.map((slot) => slot.getBoundingClientRect().left));
  expect(positions).toEqual([...positions].sort((a, b) => a - b));

  await field.focus();
  await field.pressSequentially("09174");
  await field.press("z");
  await expect(field).toHaveValue("09174");
  await field.press("6");
  const scroll = await page.evaluate(() => window.scrollY);
  await field.press("Enter");
  await expect(status).toHaveText(/That code doesn’t match/);
  await expect(result).toHaveCSS("animation-name", "none");
  await expect(field).toBeFocused();
  await expectSteady(before, landmarks);
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await field.press("Home");
  await expect(slots.first()).toHaveAttribute("data-active", "true");
  await field.press("ArrowRight");
  await expect(slots.nth(1)).toHaveAttribute("data-active", "true");
  await field.press("3");
  await expect(field).toHaveValue("031746");
  await field.press("Tab");
  await expect(verify).toBeFocused();
  await verify.press("Enter");
  await expect(verify).toBeFocused();
  await expect(status).toHaveText(/Code verified/);
  await expect(result).toHaveCSS("transform", "none");
  await expectSteady(before, landmarks);

  const axe = await new AxeBuilder({ page }).include("#live-preview + div")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(axe.violations).toEqual([]);
});

test("keeps the field perimeter and error styling in forced colors", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/components/input-otp");
  const { field, frame, slots, status } = specimen(page);
  await field.focus();
  await expect(frame).toHaveCSS("outline-style", "solid");
  await expect(frame).toHaveCSS("outline-width", "2px");
  await field.press("Enter");
  await expect(slots.first()).toHaveCSS("border-top-style", "dashed");
  await expect(status).toHaveText(/Enter all six digits/);
});
