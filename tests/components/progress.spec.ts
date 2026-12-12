import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

function specimen(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" });
  const bar = preview.getByRole("progressbar", { name: "Exhibits reviewed" });

  return {
    status: preview.getByRole("status"),
    count: preview.locator('[data-slot="review-count"]'),
    countStrip: preview.locator('[data-slot="review-count"] [data-digit]'),
    visibleMessage: preview.locator('p[data-current="true"]'),
    bar,
    fill: bar.locator('[data-slot="progress-indicator"]'),
    advance: preview.getByRole("button", { name: "Mark next reviewed" }),
    reset: preview.getByRole("button", { name: "Reset review" }),
    exhibits: preview.getByRole("list", { name: "Arbitration exhibits" }),
    adjacent: page.getByRole("navigation", { name: "Adjacent components" }),
  };
}

async function geometry(page: Page) {
  const { bar, advance, reset, exhibits, adjacent } = specimen(page);
  const rows = await exhibits.getByRole("listitem").all();
  return Promise.all([bar, ...rows, advance, reset, adjacent].map((locator) =>
    locator.evaluate((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return [x + scrollX, y + scrollY, width, height];
    }),
  ));
}

async function expectStable(page: Page, before: Awaited<ReturnType<typeof geometry>>) {
  const after = await geometry(page);
  after.forEach((box, index) => box.forEach((dimension, edge) => {
    expect(Math.abs(dimension - before[index][edge]), `anchor ${index}, ${["x", "y", "width", "height"][edge]}`).toBeLessThanOrEqual(1);
  }));
}

async function settleLayout(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
}

function fillMetrics(fill: Locator) {
  return fill.evaluate((element) => {
    const track = element.parentElement!.getBoundingClientRect();
    const indicator = element.getBoundingClientRect();

    return {
      fraction: indicator.width / track.width,
      leftGap: indicator.left - track.left,
      rightGap: track.right - indicator.right,
      animations: element.getAnimations().length,
    };
  });
}

test("exposes the review count, animates the fill and retains keyboard focus at completion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/components/progress");
  const { bar, fill, status, visibleMessage, advance, reset, exhibits, count, countStrip } = specimen(page);

  await expect(bar).toHaveAttribute("aria-valuemin", "0");
  await expect(bar).toHaveAttribute("aria-valuemax", "4");
  await expect(bar).toHaveAttribute("aria-valuenow", "2");
  await expect(bar).toHaveAttribute("aria-valuetext", "2 of 4 exhibits reviewed");
  await expect(status).toContainText("Next for review: Delay notice and response.");
  expect(await visibleMessage.evaluate((element) => element.getAnimations().length)).toBe(0);
  await expect(fill).toHaveCSS("transition-duration", "0.22s");
  await expect(fill).toHaveCSS("transition-timing-function", "cubic-bezier(0.645, 0.045, 0.355, 1)");
  expect(await fillMetrics(fill)).toMatchObject({ fraction: 0.5, leftGap: 0 });

  await page.getByRole("link", { name: "All components" }).focus();
  await page.keyboard.press("Tab");
  await expect(advance).toBeFocused();
  await expect(advance).toHaveCSS("outline-style", "solid");
  await settleLayout(page);
  const before = await geometry(page);

  // Sample a real frame from the transition started by the keyboard action.
  const sample = await fill.evaluateHandle((element) => ({
    frame: new Promise<number>((resolve) => {
      element.addEventListener("transitionstart", () => {
        function sampleFrame() {
          const fraction = element.getBoundingClientRect().width / element.parentElement!.getBoundingClientRect().width;
          if (fraction > 0.51) resolve(fraction);
          else requestAnimationFrame(sampleFrame);
        }
        requestAnimationFrame(sampleFrame);
      }, { once: true });
    }),
  }));
  const textSample = await visibleMessage.evaluateHandle((element) => ({
    frame: new Promise<Array<{ opacity: number; y: number; blur: string }>>((resolve) => {
      const slot = element.parentElement!;
      function readSwap(event: Event) {
        const incoming = event.target as HTMLElement;
        if ((event as TransitionEvent).propertyName !== "opacity" || incoming.dataset.current !== "true") return;
        slot.removeEventListener("transitionrun", readSwap);
        const layers = [element, incoming];
        const animations = layers.flatMap((layer) => layer.getAnimations());
        animations.forEach((animation) => { animation.currentTime = 70; });
        resolve(layers.map((layer) => {
          const style = getComputedStyle(layer);
          return {
            opacity: Number(style.opacity),
            y: parseFloat(style.translate.split(" ")[1]),
            blur: style.filter,
          };
        }));
      }
      slot.addEventListener("transitionrun", readSwap);
    }),
  }));
  await page.keyboard.press("Space");
  await expect(bar).toHaveAttribute("aria-valuenow", "3");
  await expect(status).toHaveText("3 of 4 exhibits reviewed. Next for review: Revised loss schedule.");
  // The visible count rolls its digit; only the final value is text.
  await expect(count).toHaveText("3 of 4");
  await expect(countStrip).toHaveAttribute("data-digit", "3");
  const intermediate = await sample.evaluate(({ frame }) => frame);
  await sample.dispose();
  expect(intermediate).toBeGreaterThan(0.51);
  expect(intermediate).toBeLessThan(0.75);
  const [outgoing, incoming] = await textSample.evaluate(({ frame }) => frame);
  await textSample.dispose();
  expect(outgoing.y).toBeLessThan(0);
  expect(incoming.y).toBeGreaterThan(0);
  for (const layer of [outgoing, incoming]) {
    expect(layer.opacity).toBeGreaterThan(0);
    expect(layer.opacity).toBeLessThan(1);
    expect(layer.blur).toMatch(/^blur\(0\.\d+px\)$/);
  }
  await expectStable(page, before);

  await page.keyboard.press("Enter");
  await expect(bar).toHaveAttribute("aria-valuetext", "4 of 4 exhibits reviewed");
  await expect(bar).toHaveAttribute("data-state", "complete");
  await expect(status).toContainText("Review complete. The bundle is ready for counsel’s sign-off.");
  await expect(advance).toHaveAttribute("aria-disabled", "true");
  await expect(advance).toBeFocused();
  await page.keyboard.press("Space");
  await expect(bar).toHaveAttribute("aria-valuenow", "4");
  await expect(exhibits.locator('[aria-hidden="false"]').filter({ hasText: "Reviewed" })).toHaveCount(4);
  await expect.poll(async () => (await fillMetrics(fill)).fraction).toBe(1);
  await expectStable(page, before);

  await page.keyboard.press("Tab");
  await expect(reset).toBeFocused();
  await reset.click();
  await expect(bar).toHaveAttribute("aria-valuetext", "0 of 4 exhibits reviewed");
  await expect(status).toContainText("Next for review: Executed services agreement.");
  await expect(reset).toBeFocused();
  // Reverse the fill before it settles at zero and verify the latest count wins.
  await advance.click();
  await expect(bar).toHaveAttribute("aria-valuenow", "1");
  await expect.poll(async () => (await fillMetrics(fill)).fraction).toBe(0.25);
  await expectStable(page, before);
});

test("mirrors the fill and immediately shows final states in narrow dark RTL with reduced motion", async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await context.addCookies([
    { name: "siui-direction", value: "rtl", url: baseURL! },
    { name: "siui-mode", value: "dark", url: baseURL! },
  ]);
  await page.goto("/components/progress");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);

  const { bar, fill, status, visibleMessage, advance, reset, count, countStrip } = specimen(page);
  await expect(bar).toHaveAttribute("aria-valuenow", "2");
  expect(await fillMetrics(fill)).toMatchObject({ fraction: 0.5, rightGap: 0, animations: 0 });

  // Exercise wrapped copy at 200% text zoom as well as default sizing.
  for (const fontSize of ["", "200%"]) {
    await page.locator("html").evaluate((element, size) => { element.style.fontSize = size; }, fontSize);
    await settleLayout(page);
    const before = await geometry(page);

    await advance.press("Space");
    expect(await fillMetrics(fill)).toMatchObject({ fraction: 0.75, rightGap: 0, animations: 0 });
    await expect(count).toHaveText("3 of 4");
    expect(await countStrip.evaluate((element) => element.getAnimations().length)).toBe(0);
    await advance.press("Enter");
    expect(await fillMetrics(fill)).toMatchObject({ fraction: 1, rightGap: 0, animations: 0 });
    expect(await visibleMessage.evaluate((element) => ({
      opacity: getComputedStyle(element).opacity,
      transition: getComputedStyle(element).transitionProperty,
      translate: getComputedStyle(element).translate,
      filter: getComputedStyle(element).filter,
    }))).toEqual({ opacity: "1", transition: "none", translate: "none", filter: "none" });
    await expect(status).toContainText("Review complete.");
    await expect(advance).toBeFocused();
    await expect(advance).toHaveCSS("outline-style", "solid");
    await expectStable(page, before);
    expect(await page.locator("html").evaluate((element) => element.scrollWidth)).toBe(320);

    await page.keyboard.press("Tab");
    await expect(reset).toBeFocused();
    await page.keyboard.press("Space");
    expect(await fillMetrics(fill)).toMatchObject({ fraction: 0, rightGap: 0, animations: 0 });
    await expect(bar).toHaveAttribute("aria-valuenow", "0");
    await expectStable(page, before);
    await advance.press("Enter");
    await advance.press("Enter");
  }

  const results = await new AxeBuilder({ page })
    .include('[aria-labelledby="live-preview"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
