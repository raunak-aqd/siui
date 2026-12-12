import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { directionCookie, modeCookie } from "../../components/guide/navigation";

async function openIntake(page: Page) {
  await page.goto("/components/questionnaire");
  const preview = page.getByRole("region", { name: "Live preview" });
  const form = preview.getByRole("form", { name: "Northbank supplier renewal" });
  const progress = form.getByRole("progressbar", { name: "Questionnaire progress" });
  await expect(progress).toHaveAttribute("aria-valuenow", "1");
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  return {
    form,
    progress,
    next: form.getByRole("button", { name: "Next", exact: true }),
    previous: form.getByRole("button", { name: "Previous", exact: true }),
    skip: form.getByRole("button", { name: "Skip", exact: true }),
    save: form.getByRole("button", { name: "Save intake", exact: true }),
    status: form.getByRole("status"),
    group: form.getByRole("group"),
    alert: form.getByRole("alert"),
    scope: form.getByRole("textbox", { name: "Other review scope" }),
  };
}

async function watchGeometry(...landmarks: Locator[]) {
  const read = () => Promise.all(landmarks.map((landmark) => landmark.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return [x + window.scrollX, y + window.scrollY, width, height];
  })));
  const baseline = await read();
  return async () => {
    const current = await read();
    baseline.forEach((rect, index) => rect.forEach((value, edge) => {
      expect(Math.abs(value - current[index][edge]), `Landmark ${index + 1}, edge ${edge}`).toBeLessThanOrEqual(1);
    }));
  };
}

test("validates required steps, preserves choices on backtracking, and announces the result", async ({ page }) => {
  const { form, progress, next, previous, skip, save, status, group, alert, scope } = await openIntake(page);
  const terms = form.getByRole("radio", { name: /^Renewal terms/ });
  const pricing = form.getByRole("radio", { name: /^Pricing and term/ });
  const draft = form.getByRole("checkbox", { name: "Draft renewal" });
  const agreement = form.getByRole("checkbox", { name: "Signed services agreement and amendments" });
  const actions = form.locator('[data-slot="questionnaire-actions"]');
  const stable = await watchGeometry(actions, progress, status, page.getByRole("navigation", { name: "Adjacent components" }));
  const stableRequired = await watchGeometry(scope, terms, next);

  await expect(skip).toHaveCount(0);
  await expect(previous).toHaveCount(0);
  await expect(group).toHaveCount(1);
  await next.press("Enter");
  await expect(terms).toBeFocused();
  await expect(terms).toHaveAttribute("aria-invalid", "true");
  await expect(group).toHaveAccessibleDescription(/Choose a review scope or enter one to continue/);
  await expect(alert).toHaveText("Choose a review scope or enter one to continue.");
  await expect(alert).toHaveCSS("animation-duration", "0.22s");
  await stableRequired();
  await stable();

  await page.keyboard.press("Space");
  await expect(terms).toBeChecked();
  await page.keyboard.press("ArrowDown");
  await expect(pricing).toBeFocused();
  await expect(pricing).toBeChecked();
  await expect(pricing.locator("..")).toHaveCSS("outline-style", "solid");
  await expect(alert).toHaveCount(0);
  await stableRequired();

  await page.keyboard.press("Enter");
  await expect(group).toBeFocused();
  await expect(group).toHaveAccessibleName("Which documents are ready?");
  await expect(progress).toHaveAttribute("aria-valuetext", "Question 2 of 3");
  await expect(progress).toHaveAttribute("aria-live", "polite");
  await expect(terms).toHaveCount(0);
  await expect(scope).toHaveCount(0);
  await expect(skip).toBeVisible();
  await stable();

  await page.keyboard.press("Tab");
  await expect(draft).toBeFocused();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  await expect(agreement).toBeFocused();
  await page.keyboard.press("Space");
  await expect(draft).toBeChecked();
  await expect(agreement).toBeChecked();
  await previous.press("Enter");
  await expect(pricing).toBeChecked();
  await next.press("Space");
  await expect(draft).toBeChecked();
  await expect(agreement).toBeChecked();
  await next.press("Enter");
  await expect(group).toBeFocused();
  await expect(progress).toHaveAttribute("aria-valuenow", "3");
  await expect(skip).toHaveCount(0);
  await stable();

  await save.press("Enter");
  await expect(alert).toHaveText("Choose an answer to save the intake.");
  const yes = form.getByRole("radio", { name: "Yes, the use will change" });
  await expect(yes).toBeFocused();
  await page.keyboard.press("1");
  await expect(yes).toBeChecked();
  await status.evaluate((element) => {
    element.addEventListener("animationstart", (event) => {
      const entrance = (event.target as HTMLElement).getAnimations()[0];
      entrance.pause();
      entrance.currentTime = 70;
    }, { once: true });
  });
  await page.keyboard.press("Enter");
  await expect(status).toHaveText("Intake saved. Privacy counsel will review the proposed use.");
  await expect(status).toHaveAttribute("aria-atomic", "true");
  const receipt = status.locator(":scope > span");
  await expect.poll(() => receipt.evaluate((element) => element.getAnimations()[0]?.currentTime)).toBe(70);
  const opacity = await receipt.evaluate((element) => Number(getComputedStyle(element).opacity));
  expect(opacity).toBeGreaterThan(0.72);
  expect(opacity).toBeLessThan(1);
  await stable();
  await status.evaluate(async (element) => {
    const [entrance] = element.getAnimations({ subtree: true });
    entrance.play();
    await entrance.finished;
  });
  await stable();

  const results = await new AxeBuilder({ page })
    .include('section[aria-labelledby="live-preview"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

for (const direction of ["ltr", "rtl"] as const) {
  test(`slides complete steps and grows progress from inline start (${direction})`, async ({ page, context, baseURL }) => {
    if (direction === "rtl") {
      await page.setViewportSize({ width: 320, height: 780 });
      await context.addCookies([
        { name: directionCookie, value: "rtl", url: baseURL },
        { name: modeCookie, value: "dark", url: baseURL },
      ]);
    }

    const { form, group, progress, next, previous, scope } = await openIntake(page);
    const title = group.locator('[data-slot="questionnaire-title"]');
    const choices = group.locator('[data-slot="questionnaire-choices"]');
    const firstStep = form.locator('[data-slot="questionnaire-item"]').first();
    const firstChoices = firstStep.locator('[data-slot="questionnaire-choices"]');
    const segment = progress.locator("[data-reached]").nth(1);
    const fill = segment.locator(":scope > span");
    const stable = await watchGeometry(group, progress, segment, next);
    const forwardSign = direction === "ltr" ? 1 : -1;
    const horizontalTravel = (locator: Locator) => locator.evaluate((element) => {
      const translate = getComputedStyle(element).translate;
      return translate === "none" ? 0 : parseFloat(translate);
    });

    await expect(page.locator("html")).toHaveAttribute("dir", direction);
    await expect(title).toHaveCSS("translate", "0px");
    await expect(choices).toHaveCSS("translate", "0px");
    await expect(fill).toHaveCSS("scale", "0 1");
    await form.evaluate((element) => {
      element.addEventListener("transitionrun", (event) => {
        const target = event.target as HTMLElement;
        const { propertyName } = event as TransitionEvent;
        const isPanelTravel = propertyName === "translate" && target.parentElement?.dataset.slot === "questionnaire-item";
        const isFillGrowth = propertyName === "scale" && target.parentElement?.dataset.reached === "true";
        if (!isPanelTravel && !isFillGrowth) return;
        const transition = target.getAnimations().find((animation) =>
          animation instanceof CSSTransition && animation.transitionProperty === propertyName
        );
        if (transition) {
          // Reversed transitions are shortened, so pause at a fraction of this one's duration.
          const duration = Number(transition.effect?.getComputedTiming().duration ?? 220);
          transition.pause();
          transition.currentTime = duration * 0.32;
        }
      });
    });

    await scope.fill("Review the renewal terms.");
    if (direction === "ltr") await next.click();
    else await next.press("Enter");
    await expect(group).toBeFocused();
    await expect(group).toHaveAccessibleName("Which documents are ready?");
    await expect(progress).toHaveAttribute("aria-valuenow", "2");
    await expect(firstStep).toHaveAttribute("inert", "");
    await expect.poll(async () => forwardSign * await horizontalTravel(choices)).toBeGreaterThan(0);
    expect(await horizontalTravel(title)).toBeCloseTo(await horizontalTravel(choices));
    await expect.poll(async () => forwardSign * await horizontalTravel(firstChoices)).toBeLessThan(0);
    await expect.poll(() => fill.evaluate((element) => element.getBoundingClientRect().width)).toBeGreaterThan(0);
    const fillBox = (await fill.boundingBox())!;
    const segmentBox = (await segment.boundingBox())!;
    expect(fillBox.width).toBeLessThan(segmentBox.width);
    const start = (box: typeof fillBox) => direction === "ltr" ? box.x : box.x + box.width;
    expect(start(fillBox)).toBeCloseTo(start(segmentBox));
    await stable();

    await previous.press("Enter");
    await expect(group).toBeFocused();
    await expect(group).toHaveAccessibleName("What should Legal review?");
    await expect(progress).toHaveAttribute("aria-valuenow", "1");
    await expect.poll(async () => forwardSign * await horizontalTravel(choices)).toBeLessThan(0);
    await expect(fill).toHaveCSS("scale", "0 1");
    await expect(scope).toHaveValue("Review the renewal terms.");
    await scope.focus();
    await expect(choices).toHaveCSS("translate", "0px");
    await stable();
  });
}

test.describe("narrow dark RTL with reduced motion", () => {
  test.use({ viewport: { width: 320, height: 780 }, colorScheme: "dark", reducedMotion: "reduce" });

  test.beforeEach(async ({ baseURL, context }) => {
    await context.addCookies([
      { name: directionCookie, value: "rtl", url: baseURL },
      { name: modeCookie, value: "dark", url: baseURL },
    ]);
  });

  test("preserves freeform answers, skips an optional question, and keeps wrapped steps steady", async ({ page }) => {
    const { form, progress, next, previous, skip, save, status, group, alert, scope } = await openIntake(page);
    const primary = form.locator('[data-slot="questionnaire-actions"]');
    const navigation = page.getByRole("navigation", { name: "Adjacent components" });
    const stable = await watchGeometry(progress, primary, next.or(save), status, navigation);
    const firstNext = (await next.boundingBox())!;

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveClass(/dark/);
    expect(await form.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(
      await form.evaluate((element) => element.clientWidth)
    );
    await scope.fill("Check termination and notice obligations for the existing renewal.");
    await scope.press("Enter");
    await expect(group).toBeFocused();
    const choices = group.locator('[data-slot="questionnaire-choices"]');
    await expect(choices).toHaveCSS("translate", "none");
    await expect(choices).toHaveCSS("transition-property", "none");
    const reachedFill = progress.locator('[data-reached="true"] > span').nth(1);
    await expect(reachedFill).toHaveCSS("transition-property", "none");
    await expect(reachedFill).toHaveCSS("scale", "1");
    const previousBox = (await previous.boundingBox())!;
    const skipBox = (await skip.boundingBox())!;
    expect(previousBox.x - (skipBox.x + skipBox.width)).toBeGreaterThanOrEqual(4);
    expect(skipBox.x - (firstNext.x + firstNext.width)).toBeGreaterThanOrEqual(4);
    await stable();
    await next.press("Space");
    await expect(alert).toHaveText("Select at least one document or skip this question.");
    await expect(alert).toHaveCSS("animation-name", "none");
    await stable();
    await skip.press("Enter");
    await expect(progress).toHaveAttribute("aria-valuenow", "3");
    await expect(group).toBeFocused();
    await stable();

    await previous.press("Enter");
    await expect(form.getByRole("checkbox", { checked: true })).toHaveCount(0);
    await previous.press("Enter");
    await expect(scope).toHaveValue("Check termination and notice obligations for the existing renewal.");
    await next.press("Enter");
    await next.press("Enter");
    await expect(progress).toHaveAttribute("aria-valuenow", "3");
    const unknown = form.getByRole("radio", { name: "Still checking with the supplier" });
    await page.keyboard.press("3");
    await expect(unknown).toBeFocused();
    await expect(unknown).toBeChecked();
    await expect(unknown.locator("..")).toHaveCSS("transition-property", "none");
    await save.press("Enter");
    await expect(save).toBeFocused();
    await expect(status).toHaveText("Intake saved. Privacy counsel will confirm how the data will be used.");
    await expect(status.locator(":scope > span")).toHaveCSS("animation-name", "none");
    await stable();
  });
});
