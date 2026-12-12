import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

type Box = { x: number; y: number; width: number; height: number };

async function documentBox(locator: Locator): Promise<Box> {
  return locator.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { x: rect.x + scrollX, y: rect.y + scrollY, width: rect.width, height: rect.height };
  });
}

function expectSameBox(actual: Box, expected: Box) {
  for (const key of ["x", "y", "width", "height"] as const) {
    expect(Math.abs(actual[key] - expected[key]), key).toBeLessThanOrEqual(1);
  }
}

function anchors(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" });
  return {
    preview,
    signOff: preview.getByRole("button", { name: "Request sign-off", exact: true }),
    registry: preview.getByRole("button", { name: "Record registry notice", exact: true }),
    order: preview.getByRole("button", { name: "Record court order", exact: true }),
    reset: preview.getByRole("button", { name: "Reset example", exact: true }),
    latest: preview.getByRole("status", { name: "Latest follow-up", exact: true }),
    nav: page.getByRole("navigation", { name: "Adjacent components" }),
  };
}

// Capture geometry on settled font metrics so a late web font cannot move a wrap.
async function fontsReady(page: Page) {
  await page.evaluate(async () => { await document.fonts.ready; });
}

async function measure(page: Page) {
  const { registry, order, reset, latest, nav } = anchors(page);
  return Promise.all([registry, order, reset, latest, nav].map(documentBox));
}

test("loads the deadline as a note and compares polite and urgent docket updates", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/components/alert");
  await expect(page.getByRole("heading", { name: "Alert", exact: true })).toBeVisible();
  const { preview, signOff, registry, order, reset, latest } = anchors(page);
  const feedback = preview.getByTestId("docket-feedback");
  const docketStatus = feedback.getByRole("status");

  // The server-rendered deadline is titled and glyphed, but not live.
  const deadline = preview.getByRole("note", { name: "Defence due in 4 days", exact: true });
  await expect(deadline).toBeVisible();
  await expect(deadline).toContainText("Wed 16 Dec 2026, 16:00 GST");
  await expect(deadline.locator(":scope > svg")).toHaveAttribute("aria-hidden", "true");
  await expect(deadline).not.toHaveAttribute("aria-live");
  await expect(preview.getByRole("alert")).toHaveCount(0);
  await expect(docketStatus).toHaveText("");
  await expect(feedback.getByText("No docket updates since 09:00 GST.")).toBeVisible();
  await expect(latest).toHaveText("No follow-up recorded yet.");

  // The next step sits at inline end beside the copy on a wide alert.
  const deadlineBox = (await deadline.boundingBox())!;
  const signOffBox = (await signOff.boundingBox())!;
  expect(deadlineBox.x + deadlineBox.width - (signOffBox.x + signOffBox.width)).toBeLessThan(24);
  expect(signOffBox.y - deadlineBox.y).toBeLessThan(16);

  await fontsReady(page);
  const before = await measure(page);

  await signOff.focus();
  await page.keyboard.press("Enter");
  await expect(latest).toHaveText("Sign-off requested from Layla Haddad, supervising partner.");
  await expect(signOff).toHaveAttribute("aria-disabled", "true");
  await expect(signOff).toBeFocused();

  // Registry notice: one polite announcement role, no nested alert.
  await page.keyboard.press("Tab");
  await expect(registry).toBeFocused();
  await page.keyboard.press("Space");
  await expect(docketStatus).toContainText("Registry accepted the bundle index");
  await expect(docketStatus.locator("[role]")).toHaveCount(0);
  await expect(preview.getByRole("alert")).toHaveCount(0);
  await expect(preview.getByRole("status")).toHaveCount(2);
  const notice = docketStatus.locator('[data-slot="alert"]');
  await expect(notice).toHaveCSS("animation-name", "siui-alert-reveal");
  await expect(notice).toHaveCSS("animation-duration", "0.22s");
  await expect(notice).toHaveCSS("opacity", "1");
  await expect(notice.locator(":scope > svg")).toHaveCSS("animation-name", "siui-alert-glyph");
  expectSameBox(await documentBox(registry), before[0]);
  await expect(registry).toBeFocused();

  // Court order: urgent alert, titled, with the deadline alert updated in place.
  await page.keyboard.press("Tab");
  await expect(order).toBeFocused();
  await page.keyboard.press("Enter");
  const urgent = preview.getByRole("alert", { name: "Deadline moved to Mon 14 Dec, 12:00 GST", exact: true });
  await expect(urgent).toBeVisible();
  await expect(urgent).toHaveAttribute("data-variant", "destructive");
  await expect(urgent).toHaveCSS("opacity", "1");
  await expect(docketStatus).toHaveText("");
  await expect(preview.getByRole("note", { name: "Defence due in 2 days", exact: true })).toContainText(
    "Mon 14 Dec 2026, 12:00 GST",
  );
  await expect(order).toBeFocused();
  const during = await measure(page);
  during.forEach((box, index) => expectSameBox(box, before[index]));

  await page.keyboard.press("Tab");
  await expect(reset).toBeFocused();
  await page.keyboard.press("Tab");
  const notify = urgent.getByRole("button", { name: "Notify matter team", exact: true });
  await expect(notify).toBeFocused();
  await expect(notify).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(latest).toHaveText("Matter team notified of the 14 Dec deadline.");
  await expect(notify).toHaveAttribute("aria-disabled", "true");
  await expect(notify).toBeFocused();

  await page.waitForTimeout(300);
  const settled = await measure(page);
  settled.forEach((box, index) => expectSameBox(box, before[index]));

  await reset.click();
  await expect(preview.getByRole("alert")).toHaveCount(0);
  await expect(preview.getByRole("note", { name: "Defence due in 4 days", exact: true })).toBeVisible();
  await expect(latest).toHaveText("No follow-up recorded yet.");
  await expect(signOff).not.toHaveAttribute("aria-disabled");
  (await measure(page)).forEach((box, index) => expectSameBox(box, before[index]));
});

for (const width of [320, 375]) {
  test(`wraps and mirrors in dark RTL at ${width}px with motion reduced`, async ({ page, context, baseURL }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await context.addCookies([
      { name: "siui-direction", value: "rtl", url: baseURL! },
      { name: "siui-mode", value: "dark", url: baseURL! },
    ]);
    await page.goto("/components/alert");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    const { preview, registry, order } = anchors(page);
    await expect(preview.getByRole("alert")).toHaveCount(0);

    await fontsReady(page);
    const before = await measure(page);
    await order.press("Enter");
    const urgent = preview.getByRole("alert", { name: "Deadline moved to Mon 14 Dec, 12:00 GST", exact: true });
    await expect(urgent).toBeVisible();
    await expect(urgent).toHaveCSS("animation-name", "none");
    await expect(urgent).toHaveCSS("opacity", "1");
    // The urgent rule sits at inline start, which is the right edge in RTL.
    await expect(urgent).toHaveCSS("border-right-width", "4px");
    await expect(urgent).toHaveCSS("border-left-width", "1px");
    (await measure(page)).forEach((box, index) => expectSameBox(box, before[index]));
    const scan = await new AxeBuilder({ page })
      .include('[aria-labelledby="live-preview"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(scan.violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target).join(", ")}`)).toEqual([]);

    // On a narrow alert the action wraps below the copy and stays inside it.
    const description = urgent.locator('[data-slot="alert-description"]');
    const notify = urgent.getByRole("button", { name: "Notify matter team", exact: true });
    const alertBox = (await urgent.boundingBox())!;
    const descriptionBox = (await description.boundingBox())!;
    const notifyBox = (await notify.boundingBox())!;
    expect(notifyBox.y).toBeGreaterThanOrEqual(descriptionBox.y + descriptionBox.height);
    expect(notifyBox.x).toBeGreaterThanOrEqual(alertBox.x);
    expect(notifyBox.x + notifyBox.width).toBeLessThanOrEqual(alertBox.x + alertBox.width);
    // In RTL the action aligns to the inline start (right) edge of the copy.
    expect(Math.abs(notifyBox.x + notifyBox.width - (descriptionBox.x + descriptionBox.width))).toBeLessThanOrEqual(1);

    await registry.press("Enter");
    await expect(preview.getByRole("alert")).toHaveCount(0);
    await expect(preview.getByTestId("docket-feedback").getByRole("status")).toContainText(
      "Registry accepted the bundle index",
    );
    (await measure(page)).forEach((box, index) => expectSameBox(box, before[index]));

    // Labels wrap rather than overflow, including at 200% text zoom.
    const overflow = () =>
      preview.evaluate((root) =>
        [...root.querySelectorAll<HTMLElement>("button, [data-slot=alert-title], [data-slot=alert-description]")]
          .filter((element) => element.offsetParent && element.scrollWidth > element.clientWidth + 1)
          .map((element) => element.textContent),
      );
    expect(await overflow()).toEqual([]);
    expect(await page.locator("html").evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(width);
    await page.locator("html").evaluate((element) => { element.style.fontSize = "200%"; });
    await fontsReady(page);
    expect(await overflow()).toEqual([]);
    expect(await page.locator("html").evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(width);

    // Every word of the urgent alert, including the date and order reference, stays inside it.
    await order.press("Enter");
    await expect(urgent).toBeVisible();
    const escaped = await urgent.evaluate((alert) => {
      const bounds = alert.getBoundingClientRect();
      const escaped: string[] = [];
      const walker = document.createTreeWalker(alert, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const range = document.createRange();
        range.selectNodeContents(walker.currentNode);
        for (const rect of range.getClientRects()) {
          if (rect.width && (rect.left < bounds.left - 1 || rect.right > bounds.right + 1)) {
            escaped.push(walker.currentNode.textContent ?? "");
          }
        }
      }
      return escaped;
    });
    expect(escaped).toEqual([]);
  });
}
