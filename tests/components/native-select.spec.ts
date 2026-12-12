import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

const longTeam = "Privacy and Data Protection Review Team";

function routing(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" });
  const form = preview.getByRole("form", { name: "Route contract review" });

  return {
    form,
    team: form.getByRole("combobox", { name: "Review team" }),
    hint: form.getByText("The external panel is unavailable during onboarding."),
    save: form.getByRole("button", { name: "Save routing" }),
    clear: form.getByRole("button", { name: "Clear" }),
    status: form.getByRole("status"),
    adjacent: page.getByRole("navigation", { name: "Adjacent components" }),
  };
}

async function geometry(...locators: Locator[]) {
  return Promise.all(locators.map((locator) => locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return [x + scrollX, y + scrollY, width, height];
  })));
}

function expectStable(actual: number[][], baseline: number[][]) {
  actual.forEach((rect, index) => rect.forEach((value, metric) => {
    expect(Math.abs(value - baseline[index][metric])).toBeLessThanOrEqual(1);
  }));
}

test("uses native validation, typeahead, submission and reset with a steady receipt", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.goto("/components/native-select");
  const { form, team, hint, save, clear, status, adjacent } = routing(page);
  const anchors = [team, hint, save, clear, status, adjacent];

  await expect(team).toHaveJSProperty("tagName", "SELECT");
  await expect(team).toHaveAttribute("name", "review-team");
  await expect(team).toHaveAccessibleDescription("The external panel is unavailable during onboarding.");
  await expect(team.locator("option:checked")).toHaveText("Choose a review team");
  await expect(team.locator('optgroup[label="In-house"] > option')).toHaveCount(2);
  await expect(team.locator('optgroup[label="Outside counsel"] > option[value="panel"]')).toBeDisabled();
  await expect(status).toHaveText("Unassigned");
  await page.evaluate(() => document.fonts.ready);
  const baseline = await geometry(...anchors);

  await save.focus();
  await page.keyboard.press("Enter");
  await expect(team).toBeFocused();
  expect(await team.evaluate((element: HTMLSelectElement) => element.validity.valueMissing)).toBe(true);
  await expect(status).toHaveText("Unassigned");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Tab");
  await expect(save).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(team).toBeFocused();
  await expect(team).toHaveCSS("outline-style", "solid");
  await expect(team).toHaveCSS("outline-width", "2px");
  await expect(team).toHaveCSS("transition-duration", "0.22s");
  await expect(team).not.toHaveCSS("box-shadow", "none");

  await page.keyboard.press("p");
  await expect(team).toHaveValue("privacy");
  await expect(team).toBeFocused();
  await expect(status).toHaveText("Unassigned");
  expect(await form.evaluate((element: HTMLFormElement) => new FormData(element).get("review-team"))).toBe("privacy");
  await page.keyboard.press("Tab");
  await expect(save).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(status).toHaveText(`Assigned to ${longTeam}`);
  await expect(save).toBeFocused();
  const receipt = status.locator(":scope > span");
  await expect(receipt).toHaveCSS("animation-duration", "0.22s");
  await expect(receipt).toHaveCSS("animation-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)");
  expectStable(await geometry(...anchors), baseline);
  await expect(receipt).toHaveCSS("opacity", "1");
  expectStable(await geometry(...anchors), baseline);

  await page.keyboard.press("Tab");
  await expect(clear).toBeFocused();
  await page.keyboard.press("Space");
  await expect(team).toHaveValue("");
  await expect(clear).toBeFocused();
  await expect(status).toHaveText(`Assigned to ${longTeam}`);
  expect(await form.evaluate((element: HTMLFormElement) => new FormData(element).has("review-team"))).toBe(false);
  expectStable(await geometry(...anchors), baseline);
});

test("keeps the indicator trailing and the wrapped receipt steady in narrow dark RTL", async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await context.addCookies([
    { name: "siui-direction", value: "rtl", url: baseURL! },
    { name: "siui-mode", value: "dark", url: baseURL! },
  ]);
  await page.goto("/components/native-select");
  const { form, team, hint, save, clear, status, adjacent } = routing(page);
  const anchors = [team, hint, save, clear, status, adjacent];
  const icon = form.locator('[data-slot="native-select-icon"]');
  await page.evaluate(() => document.fonts.ready);
  await expect(team).toHaveCSS("direction", "rtl");
  await expect(team).toHaveCSS("color-scheme", "dark");
  expect(await team.evaluate((element) => parseFloat(getComputedStyle(element).transitionDuration))).toBeLessThan(0.001);
  await expect(team).toHaveCSS("text-overflow", "ellipsis");
  await expect(icon).toHaveCSS("pointer-events", "none");
  const [fieldBox, iconBox] = await geometry(team, icon);
  expect(iconBox[0] - fieldBox[0]).toBeCloseTo(10, 0);
  expect(fieldBox[3]).toBeGreaterThanOrEqual(44);
  const baseline = await geometry(...anchors);

  await team.selectOption("privacy");
  await save.focus();
  await page.keyboard.press("Shift+Tab");
  await expect(team).toBeFocused();
  await expect(team).toHaveCSS("outline-color", "rgb(252, 210, 24)");
  await page.keyboard.press("Tab");
  const scrollBeforeSave = await page.evaluate(() => scrollY);
  await page.keyboard.press("Space");
  await expect(status).toHaveText(`Assigned to ${longTeam}`);
  const receipt = status.locator(":scope > span");
  await expect(receipt).toHaveCSS("animation-name", "none");
  await expect(receipt).toHaveCSS("opacity", "1");
  expect(await receipt.locator("bdi").evaluate((element) => element.getClientRects().length)).toBeGreaterThan(1);
  expectStable(await geometry(...anchors), baseline);
  expect(await page.evaluate(() => scrollY)).toBe(scrollBeforeSave);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  const { violations } = await new AxeBuilder({ page })
    .include('[aria-labelledby="live-preview"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])).toEqual([]);
});
