import { expect, test } from "@playwright/test";

test("announces delivery feedback and supports keyboard retry and dismissal", async ({ page }) => {
  await page.clock.install();
  await page.goto("/components/sonner");
  await expect(page.getByRole("heading", { name: "Sonner", exact: true })).toBeVisible();
  const preview = page.getByRole("region", { name: "Live preview" });
  const send = preview.getByRole("button", { name: "Send matter update", exact: true });
  const retry = preview.getByRole("button", { name: "Retry matter update", exact: true });
  const notifications = page.getByRole("region", { name: "Matter notifications", exact: true });
  const failure = notifications.getByRole("listitem").filter({ hasText: "Matter update could not be sent" });

  await expect(notifications).toHaveAttribute("aria-live", "polite");
  await expect(retry).toBeDisabled();
  await send.focus();
  await page.keyboard.press("Enter");
  await expect(failure).toBeVisible();
  await expect(preview.getByText("Retry needed", { exact: true })).toBeVisible();
  await expect(send).toBeFocused();
  await expect(failure).toHaveCSS("transition-duration", "0.22s, 0.22s");
  await expect(failure).toHaveCSS("transition-timing-function", "cubic-bezier(0.23, 1, 0.32, 1), cubic-bezier(0.23, 1, 0.32, 1)");
  await page.clock.fastForward(30_000);
  await expect(failure).toBeVisible();

  await page.keyboard.press("Alt+t");
  await expect(notifications.getByRole("list")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(failure).toBeFocused();
  await page.keyboard.press("Tab");
  const dismiss = failure.getByRole("button", { name: "Dismiss notification", exact: true });
  await expect(dismiss).toBeFocused();
  await expect(dismiss).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(failure).toHaveCount(0);
  await expect(send).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(retry).toBeFocused();
  await page.keyboard.press("Space");
  await expect(notifications.getByText("Matter update sent", { exact: true })).toBeVisible();
  await expect(preview.getByText("Sent to reviewers", { exact: true })).toBeVisible();
  await expect(retry).toBeFocused();
  await expect(retry).toBeDisabled();
});

for (const width of [320, 375]) {
  test(`stacks notifications in RTL at ${width}px with motion reduced`, async ({ page, context, baseURL }) => {
    await page.setViewportSize({ width, height: 700 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await context.addCookies([
      { name: "siui-direction", value: "rtl", url: baseURL! },
      { name: "siui-mode", value: "dark", url: baseURL! },
    ]);
    await page.goto("/components/sonner");
    const preview = page.getByRole("region", { name: "Live preview" });
    const send = preview.getByRole("button", { name: "Send matter update", exact: true });
    const retry = preview.getByRole("button", { name: "Retry matter update", exact: true });
    const notifications = page.getByRole("region", { name: "Matter notifications", exact: true });
    const failure = notifications.getByRole("listitem").filter({ hasText: "Matter update could not be sent" });
    const success = notifications.getByRole("listitem").filter({ hasText: "Matter update sent" });

    await send.press("Enter");
    await expect(failure).toBeVisible();
    await retry.press("Enter");
    await expect(failure).toHaveCount(0);
    await expect(success).toBeVisible();
    await send.press("Enter");
    await expect(notifications.getByRole("list")).toHaveAttribute("dir", "rtl");
    await expect(notifications.getByRole("listitem")).toHaveCount(2);
    await expect(failure).toHaveCSS("transition-duration", "0s");
    await expect(failure).toHaveCSS("opacity", "1");
    const failureBox = (await failure.boundingBox())!;
    const successBox = (await success.boundingBox())!;
    const closeBox = (await failure.getByRole("button", { name: "Dismiss notification" }).boundingBox())!;
    expect(successBox.y + successBox.height).toBeLessThanOrEqual(failureBox.y);
    expect(failureBox.x).toBeGreaterThanOrEqual(0);
    expect(failureBox.x + failureBox.width).toBeLessThanOrEqual(width);
    expect(closeBox.x - failureBox.x).toBeLessThan(failureBox.width / 2);
    expect(await page.locator("html").evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(send).toBeFocused();
  });
}
