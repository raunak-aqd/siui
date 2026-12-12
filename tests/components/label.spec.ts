import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { directionCookie, modeCookie } from "../../components/guide/navigation";

const emailName = "Outside counsel email";
const billingName = "Client billing matter code";
const letterName = "Include the signed engagement letter";

function handoff(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" });
  return {
    preview,
    email: preview.getByRole("textbox", { name: emailName, exact: true }),
    billing: preview.getByRole("textbox", { name: billingName, exact: true }),
    letter: preview.getByRole("checkbox", { name: letterName, exact: true }),
    label: (name: string) => preview.locator("label").filter({ hasText: name }),
    adjacent: page.getByRole("navigation", { name: "Adjacent components" }),
  };
}

function landmarks(...controls: Locator[]) {
  return Promise.all(controls.map((control) => control.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return [x + window.scrollX, y + window.scrollY, width, height];
  })));
}

function expectSteady(before: number[][], after: number[][]) {
  before.forEach((rect, index) => rect.forEach((value, edge) => {
    expect(Math.abs(value - after[index][edge]), `Landmark ${index + 1}, ${["x", "y", "width", "height"][edge]}`).toBeLessThanOrEqual(1);
  }));
}

test("uses visible native labels for focus, selection and disabled fields", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.goto("/components/label");
  const { email, billing, letter, label, adjacent } = handoff(page);

  for (const [name, control] of [[emailName, email], [billingName, billing], [letterName, letter]] as const) {
    await expect(label(name)).toBeVisible();
    const association = await label(name).evaluate((element: HTMLLabelElement) => ({
      id: element.control?.id,
      count: (element.control as HTMLInputElement | HTMLButtonElement | null)?.labels?.length,
    }));
    expect(association).toEqual({ id: await control.getAttribute("id"), count: 1 });
  }
  await expect(email).toHaveAccessibleDescription("Use the address on the engagement letter.");
  await expect(billing).toHaveAccessibleDescription("Finance assigns a code after approving the engagement.");
  await expect(letter).toHaveAccessibleDescription("Attach the executed copy to the handoff packet.");
  await expect(billing).toBeDisabled();
  await expect(letter).not.toBeChecked();

  await label(emailName).click();
  await expect(email).toBeFocused();
  await email.fill("intake@lex.example");
  await expect(label(emailName)).toBeVisible();
  await expect(email).toHaveValue("intake@lex.example");

  const disabledLabel = (await label(billingName).boundingBox())!;
  await page.mouse.click(disabledLabel.x + disabledLabel.width / 2, disabledLabel.y + disabledLabel.height / 2);
  await expect(billing).not.toBeFocused();
  await expect(billing).toHaveValue("Pending approval");

  await page.evaluate(() => document.fonts.ready);
  const before = await landmarks(email, billing, letter, label(letterName), adjacent);
  await label(letterName).click();
  await expect(letter).toBeChecked();
  expectSteady(before, await landmarks(email, billing, letter, label(letterName), adjacent));

  await label(emailName).click();
  await page.keyboard.press("Tab");
  await expect(letter).toBeFocused();
  await expect(letter).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Space");
  await expect(letter).not.toBeChecked();
  await page.keyboard.press("Shift+Tab");
  await expect(email).toBeFocused();
  await expect(email).toHaveCSS("outline-width", "2px");
  await email.evaluate((element) => Promise.allSettled(element.getAnimations().map((animation) => animation.finished)));
  expectSteady(before, await landmarks(email, billing, letter, label(letterName), adjacent));
});

test("keeps wrapped labels aligned and feedback immediate in narrow dark RTL", async ({ baseURL, context, page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await context.addCookies([
    { name: directionCookie, value: "rtl", url: baseURL },
    { name: modeCookie, value: "dark", url: baseURL },
  ]);
  await page.goto("/components/label");
  await page.evaluate(() => document.fonts.ready);
  const { preview, email, billing, letter, label, adjacent } = handoff(page);
  const letterLabel = label(letterName);
  const check = letter.locator('[data-slot="checkbox-check-icon"]');

  await expect(page.locator("html")).toContainClass("dark");
  await expect(preview).toHaveCSS("direction", "rtl");
  await expect(email).toHaveCSS("direction", "ltr");
  await expect(email).toHaveCSS("text-align", "right");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const [checkboxBox, labelBox, emailBox, emailLabelBox] = await Promise.all([
    letter.boundingBox(), letterLabel.boundingBox(), email.boundingBox(), label(emailName).boundingBox(),
  ]);
  expect(checkboxBox!.x).toBeGreaterThan(labelBox!.x);
  expect(labelBox!.height).toBeGreaterThan(30);
  expect(emailLabelBox!.x + emailLabelBox!.width).toBeCloseTo(emailBox!.x + emailBox!.width, 0);

  await label(emailName).click();
  await expect(email).toBeFocused();
  await expect(email).toHaveCSS("transition-property", "none");
  await page.keyboard.press("Tab");
  await expect(letter).toBeFocused();
  const before = await landmarks(email, billing, letter, letterLabel, adjacent);
  const scroll = await page.evaluate(() => window.scrollY);
  await page.keyboard.press("Space");
  await expect(letter).toBeChecked();
  await expect(check).toHaveCSS("opacity", "1");
  await expect(check).toHaveCSS("transition-property", "none");
  await expect(letter).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  expectSteady(before, await landmarks(email, billing, letter, letterLabel, adjacent));

  const accessibility = await new AxeBuilder({ page })
    .include('[aria-labelledby="live-preview"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});
