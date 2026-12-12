import { expect, test, type Locator, type Page } from "@playwright/test";

import { directionCookie, modeCookie } from "../components/guide/navigation";

async function openSpecimen(page: Page, slug: string) {
  await page.goto(`/components/${slug}`);
  const preview = page.getByRole("region", { name: "Live preview" });
  await expect(preview).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  return preview;
}

async function watchGeometry(anchors: Record<string, Locator>) {
  const read = () => Promise.all(Object.entries(anchors).map(async ([name, locator]) => ({
    name,
    bounds: await locator.evaluate((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x: x + window.scrollX, y: y + window.scrollY, width, height };
    }),
  })));
  const baseline = await read();

  return async (state: string) => {
    const current = await read();
    for (const [index, { name, bounds }] of current.entries()) {
      for (const key of ["x", "y", "width", "height"] as const) {
        const delta = Math.abs(bounds[key] - baseline[index].bounds[key]);
        expect(delta, `${state}: ${name} ${key} moved by ${delta} CSS px`).toBeLessThanOrEqual(1);
      }
    }
  };
}

async function finishFeedback(scope: Locator) {
  await scope.evaluate(async (element) => {
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    const finite = element.getAnimations({ subtree: true }).filter(
      (animation) => Number.isFinite(animation.effect?.getComputedTiming().endTime),
    );
    await Promise.allSettled(finite.map((animation) => animation.finished));
  });
}

for (const scenario of [
  { motion: "no-preference", dir: "ltr", mode: "light" },
  { motion: "reduce", dir: "rtl", mode: "dark" },
] as const) {
  test.describe(`narrow ${scenario.dir.toUpperCase()}, motion ${scenario.motion}`, () => {
    test.use({ viewport: { width: 375, height: 812 }, reducedMotion: scenario.motion });

    test.beforeEach(async ({ baseURL, context }) => {
      await context.addCookies([
        { name: directionCookie, value: scenario.dir, url: baseURL },
        { name: modeCookie, value: scenario.mode, url: baseURL },
      ]);
    });

    test("review action stays in place through pending and saved", async ({ page }) => {
      const preview = await openSpecimen(page, "button");
      const save = preview.getByRole("button", { name: "Save review" });
      const notes = preview.getByRole("textbox");
      const status = preview.getByRole("status");
      await save.focus();
      const stable = await watchGeometry({
        save,
        notes,
        navigation: page.getByRole("navigation", { name: "Adjacent components" }),
      });

      await save.press("Enter");
      await expect(status).toHaveText("Saving review.");
      await expect(save).toHaveAttribute("aria-busy", "true");
      await stable("pending");
      await finishFeedback(status);
      await expect(save).toHaveAttribute("aria-busy", "true");
      await stable("settled pending");

      await expect(status).toHaveText("Review saved.");
      await stable("saved");
      await finishFeedback(status);
      await stable("settled saved");
    });

    test("validation reserves room for the longest message beside fixed actions", async ({ page }) => {
      const preview = await openSpecimen(page, "input");
      const input = preview.getByRole("textbox", { name: "Matter number", exact: true });
      const check = preview.getByRole("button", { name: "Check format" });
      const reset = preview.getByRole("button", { name: "Reset" });
      const status = preview.getByRole("status");
      const feedback = preview.locator('[data-slot="validation-feedback"]');
      await check.focus();
      const stable = await watchGeometry({
        input,
        check,
        reset,
        navigation: page.getByRole("navigation", { name: "Adjacent components" }),
      });

      await check.press("Enter");
      await expect(status).toHaveText("Error. Enter a matter number.");
      await expect(input).toBeFocused();
      await stable("empty error");
      await finishFeedback(feedback);
      await stable("settled empty error");

      await input.fill("bad");
      await expect(status).toHaveText("Error. Enter four digits on each side of the hyphen.");
      await stable("format error");
      await finishFeedback(feedback);
      await stable("settled format error");

      await input.fill("2026-0042");
      await expect(status).toHaveText("Valid format. Matter number format is valid.");
      await stable("valid");
      await finishFeedback(feedback);
      await stable("settled valid");

      await reset.press("Enter");
      await expect(status).toBeEmpty();
      await stable("reset");
    });

    test("failure and retry toasts leave the inline actions in place", async ({ page }) => {
      const preview = await openSpecimen(page, "sonner");
      const send = preview.getByRole("button", { name: "Send matter update" });
      const retry = preview.getByRole("button", { name: "Retry matter update" });
      const notifications = page.getByRole("region", { name: "Matter notifications" });
      await send.focus();
      const stable = await watchGeometry({
        send,
        retry,
        instructions: preview.getByText("Press Alt+T to focus notifications."),
        navigation: page.getByRole("navigation", { name: "Adjacent components" }),
      });

      await send.press("Enter");
      await expect(preview.getByText("Retry needed", { exact: true })).toBeVisible();
      await stable("failed");
      await expect(notifications.getByText("Matter update could not be sent")).toBeVisible();
      await finishFeedback(notifications);
      await stable("settled failure");

      await retry.press("Enter");
      await expect(preview.getByText("Sent to reviewers", { exact: true })).toBeVisible();
      await stable("retried");
      await expect(notifications.getByText("Matter update sent", { exact: true })).toBeVisible();
      await expect(notifications.getByText("Matter update could not be sent")).toHaveCount(0);
      await finishFeedback(notifications);
      await stable("settled retry");
    });
  });
}
