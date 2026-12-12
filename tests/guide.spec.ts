import { expect, test } from "@playwright/test";

test.describe("mobile guide", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  test("opens and dismisses the sidebar, contains focus, and closes on navigation", async ({ page }) => {
    await page.goto("/design/overview");

    const open = page.getByRole("button", { name: "Open sidebar" });
    const sidebar = page.getByRole("dialog", { name: "Sidebar", exact: true });
    await expect(open).toHaveAttribute("aria-expanded", "false");
    await expect(sidebar).toBeHidden();

    await open.tap();
    await expect(sidebar).toBeVisible();
    await expect(sidebar.locator(":focus")).toHaveCount(1);
    await page.keyboard.press("Shift+Tab");
    await expect(sidebar.locator(":focus")).toHaveCount(1);

    await page.keyboard.press("Escape");
    await expect(sidebar).toBeHidden();
    await expect(open).toBeFocused();

    await open.tap();
    await sidebar.getByRole("button", { name: "Close sidebar" }).tap();
    await expect(sidebar).toBeHidden();
    await expect(open).toBeFocused();

    await open.tap();
    await sidebar.getByRole("link", { name: "Typography", exact: true }).tap();
    await expect(page).toHaveURL("/design/typography");
    await expect(sidebar).toBeHidden();
    await expect(open).toBeFocused();
    await expect(page.getByRole("heading", { name: "Typography", level: 1 })).toBeVisible();
  });

  test("restores focus inside the sidebar when reopening interrupts its exit", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/design/overview");
    const open = page.getByRole("button", { name: "Open sidebar" });
    const sidebar = page.locator('[data-slot="sidebar"][data-mobile="true"]');
    // Leave the exit running long enough for the browser to blur the inert panel.
    const exit = await page.addStyleTag({
      content: '[data-slot="sidebar"][data-mobile="true"][data-state="closed"] { animation-duration: 10s; }',
    });

    await open.tap();
    await expect(sidebar.locator(":focus")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(sidebar).toHaveAttribute("data-state", "closed");
    await expect(sidebar.locator(":focus")).toHaveCount(0);
    await page.keyboard.press("Control+b");
    await expect(sidebar).toHaveAttribute("data-state", "open");
    await expect.poll(() => sidebar.evaluate((panel) => panel.contains(document.activeElement))).toBe(true);
    await exit.evaluate((style) => style.parentNode?.removeChild(style));

    await page.keyboard.press("Tab");
    await expect(sidebar.locator(":focus")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(sidebar).toHaveCount(0);
    await expect(open).toBeFocused();
  });
});

test("collapses and reopens the desktop rail by keyboard", async ({ page }) => {
  await page.goto("/design/overview");

  const navigation = page.getByRole("navigation", { name: "Guide navigation" });
  const collapse = page.getByRole("button", { name: "Collapse sidebar" });
  const reopen = page.getByRole("button", { name: "Open sidebar" });

  await expect(navigation.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
  await collapse.press("Enter");
  await expect(navigation).toBeHidden();
  await expect(reopen).toHaveAttribute("aria-expanded", "false");
  await expect(reopen).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(navigation).toBeVisible();
  await expect(collapse).toHaveAttribute("aria-expanded", "true");
  await expect(collapse).toBeFocused();
});

test("opens search with Command+K, restores focus on Escape, and routes by keyboard", async ({ page }) => {
  await page.goto("/design/overview");
  const skipLink = page.getByRole("link", { name: "Skip to content" });
  const dialog = page.getByRole("dialog", { name: "Search guide" });
  const query = dialog.getByRole("combobox");

  await page.keyboard.press("Tab");
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Meta+k");
  await expect(query).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(skipLink).toBeFocused();

  await page.keyboard.press("Meta+k");
  await expect(query).toBeFocused();
  await query.fill("no-such-foundation");
  await expect(dialog.getByText("No matching pages.")).toBeVisible();
  await query.fill("typography");
  await expect(dialog.getByRole("option", { name: "Typeset", exact: true })).toBeVisible();
  await expect(dialog.getByRole("option", { name: "Typography", exact: true })).toHaveAttribute("aria-selected", "true");
  await query.press("Enter");

  await expect(page).toHaveURL("/design/typography");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("heading", { name: "Typography", level: 1 })).toBeVisible();
});

test("keeps RTL and dark mode across navigation and reload", async ({ page }) => {
  await page.goto("/design/overview");
  const direction = page.getByRole("button", { name: "Right-to-left layout" });
  const mode = page.getByRole("button", { name: "Dark mode" });
  const root = page.locator("html");

  await expect(direction).toHaveAttribute("aria-pressed", "false");
  await expect(mode).toHaveAttribute("aria-pressed", "false");
  // The mode glyph swaps through the shared icon transition in a fixed slot.
  const modeIcon = mode.locator('[data-slot="icon-transition"]');
  await expect(modeIcon).toHaveAttribute("aria-hidden", "true");
  await expect(modeIcon.locator(":scope > span")).toHaveCount(2);
  const modeIconBox = await modeIcon.boundingBox();
  await direction.click();
  await mode.click();
  await expect(modeIcon.locator(":scope > span").last()).toHaveAttribute("data-visible", "true");
  await expect(modeIcon.locator(":scope > span").first()).toHaveAttribute("data-visible", "false");
  expect((await modeIcon.boundingBox())!.width).toBe(modeIconBox!.width);

  await page.getByRole("navigation", { name: "Adjacent foundations" })
    .getByRole("link", { name: "Next Colors" }).click();
  await expect(page).toHaveURL("/design/colors");
  await expect(root).toHaveAttribute("dir", "rtl");
  await expect(root).toHaveCSS("color-scheme", "dark");

  await page.reload();
  await expect(direction).toHaveAttribute("aria-pressed", "true");
  await expect(mode).toHaveAttribute("aria-pressed", "true");
  await expect(root).toHaveAttribute("dir", "rtl");
  await expect(root).toHaveCSS("color-scheme", "dark");
});

for (const width of [1440, 320]) {
  test(`loads overview matter panels and preserves review state at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    if (width === 320) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const preview = page.getByRole("region", { name: "Interactive matter preview" });
    if (width === 320) {
      await page.getByRole("button", { name: "Right-to-left layout" }).click();
      await page.getByRole("button", { name: "Dark mode" }).click();
    }
    const forward = width === 320 ? "ArrowLeft" : "ArrowRight";
    const backward = width === 320 ? "ArrowRight" : "ArrowLeft";
    const status = preview.getByRole("status").filter({ hasText: /^(In review|Reviewed)$/ });

    const reviewIcon = status.locator('[data-slot="icon-transition"] > span');
    await expect(status).toHaveText("In review");
    await expect(reviewIcon.last()).toHaveAttribute("data-visible", "false");
    await preview.getByRole("button", { name: "Mark reviewed" }).press("Enter");
    await expect(status).toHaveText("Reviewed");
    await expect(reviewIcon.last()).toHaveAttribute("data-visible", "true");
    await expect(reviewIcon.first()).toHaveCSS("transition-property", width === 320 ? "none" : "opacity, filter, scale");

    const footprint = await preview.boundingBox();
    const actionBox = await preview.getByRole("button", { name: "Reopen review" }).boundingBox();
    await preview.getByRole("tab", { name: "Summary" }).press(forward);
    await expect(preview.getByRole("tab", { name: "Activity" })).toBeFocused();
    const activity = preview.getByRole("tabpanel", { name: "Activity" });
    await expect(activity).toHaveAttribute("aria-busy", "true");
    await expect(activity.locator('[data-slot="skeleton"]').first()).toBeVisible();
    expect(await preview.boundingBox()).toEqual(footprint);
    await expect(activity).toContainText("Legal review completed");
    await expect(activity).toHaveAttribute("aria-busy", "false");
    expect(await preview.boundingBox()).toEqual(footprint);

    await page.keyboard.press(backward);
    const summary = preview.getByRole("tabpanel", { name: "Summary" });
    await expect(summary).toHaveAttribute("aria-busy", "true");
    expect(await summary.locator('[data-slot="skeleton"]').last().boundingBox()).toEqual(actionBox);
    await preview.getByRole("button", { name: "Reopen review" }).press("Space");
    await expect(status).toHaveText("In review");
    await expect(preview.getByRole("button", { name: "Mark reviewed" })).toBeVisible();
    expect(await preview.boundingBox()).toEqual(footprint);
  });
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 375, height: 812 }]) {
  test(`fits the typography foundation at ${viewport.width}px and links to adjacent pages`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/design/typography");
    const article = page.getByRole("article");
    const adjacent = article.getByRole("navigation", { name: "Adjacent foundations" });

    await expect(article.getByRole("heading", { name: "Typography", level: 1 })).toBeInViewport();
    await expect(article.getByRole("heading", { name: "Font families", level: 2 })).toBeVisible();
    await expect(article.getByRole("heading", { name: "Geist Mono", exact: true })).toBeVisible();
    await expect.poll(() => page.locator("html").evaluate((root) => root.scrollWidth - root.clientWidth))
      .toBeLessThanOrEqual(1);
    await expect(adjacent.getByRole("link", { name: "Previous Colors" })).toBeVisible();
    await adjacent.getByRole("link", { name: "Next Radius" }).click();
    await expect(page).toHaveURL("/design/radius");
    await expect(article.getByRole("heading", { name: "Corner scale" })).toBeVisible();
  });
}

for (const { direction, dark, forcedColors } of [
  { direction: "ltr", dark: false, forcedColors: false },
  { direction: "rtl", dark: true, forcedColors: false },
  { direction: "rtl", dark: false, forcedColors: true },
] as const) {
  test(`search draws one continuous focus perimeter in ${direction}, dark=${dark}, forcedColors=${forcedColors}`, async ({ page }) => {
    if (forcedColors) await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await page.goto("/");
    if (direction === "rtl") await page.getByRole("button", { name: "Right-to-left layout" }).click();
    if (dark) await page.getByRole("button", { name: "Dark mode" }).click();

    await page.keyboard.press("Meta+k");
    const dialog = page.getByRole("dialog", { name: "Search guide" });
    const query = dialog.getByRole("combobox");
    const field = dialog.locator('[data-slot="input-group"]');
    await expect(query).toBeFocused();
    await expect(field).toHaveCSS("direction", direction);
    await expect(field).toHaveCSS("height", "40px");
    await expect(field).toHaveCSS("border-top-left-radius", "6px");
    await expect(field).toHaveCSS("outline-width", "2px");
    await expect(field).toHaveCSS("outline-style", "solid");
    await expect(field).toHaveCSS("outline-offset", "-1px");
    await expect(field).toHaveCSS("box-shadow", forcedColors ? "none" : / 0px 0px 8px 1px$/);
    await expect(query).toHaveCSS("outline-style", "none");
    await expect(query).toHaveCSS("border-top-width", "0px");
    await expect(query).toHaveCSS("box-shadow", "none");

    const expectedFocusColor = await field.evaluate((element, forced) => {
      const sample = document.createElement("span");
      sample.style.forcedColorAdjust = "none";
      sample.style.color = forced ? "Highlight" : "var(--siui-field-focus, var(--primary))";
      element.append(sample);
      const color = getComputedStyle(sample).color;
      sample.remove();
      return color;
    }, forcedColors);
    await expect(field).toHaveCSS("outline-color", expectedFocusColor);
    await expect(field).toHaveCSS("border-top-color", expectedFocusColor);

    await expect.poll(() => field.evaluate((element, dir) => {
      const frame = element.getBoundingClientRect();
      const icon = element.querySelector("svg")?.getBoundingClientRect();
      const input = element.querySelector("input")?.getBoundingClientRect();
      if (!icon || !input) return null;
      return {
        iconInset: dir === "rtl" ? frame.right - icon.right : icon.left - frame.left,
        textGap: dir === "rtl" ? icon.left - input.right : input.left - icon.right,
      };
    }, direction)).toEqual({ iconInset: 13, textGap: 8 });

    await query.pressSequentially("typography");
    await expect(dialog.getByRole("option", { name: "Typography" })).toBeVisible();
    await query.press("Escape");
    await expect(dialog).toBeHidden();
  });
}

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`motion foundation preserves state and focus with ${reducedMotion}`, async ({ page }) => {
    const reduced = reducedMotion === "reduce";
    await page.emulateMedia({ reducedMotion });
    if (reduced) await page.setViewportSize({ width: 320, height: 812 });
    await page.goto("/design/motion");
    if (reduced) await page.getByRole("button", { name: "Right-to-left layout" }).click();

    const article = page.getByRole("article");
    await expect(article.getByText(reduced ? "Reduced motion is active." : "Normal motion is active.")).toBeVisible();
    await expect.poll(() => page.locator("html").evaluate((root) => root.scrollWidth - root.clientWidth))
      .toBeLessThanOrEqual(1);

    const dialogTrigger = article.getByRole("button", { name: "Review details" });
    const dialog = page.getByRole("dialog", { name: "Review details" });
    const done = dialog.getByRole("button", { name: "Done" });
    await dialogTrigger.press("Enter");
    await expect(done).toBeFocused();
    const dialogMotion = await dialog.evaluate((element) => {
      const style = getComputedStyle(element);
      return (style.animationName !== "none" && Number.parseFloat(style.animationDuration) > 0.001)
        || (style.transitionProperty.includes("opacity") && Number.parseFloat(style.transitionDuration) > 0.001);
    });
    expect(dialogMotion).toBe(!reduced);
    await page.keyboard.press("Tab");
    await expect(done).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(dialogTrigger).toBeFocused();
    await dialogTrigger.press("Enter");
    await done.press("Enter");
    await expect(dialogTrigger).toBeFocused();

    const menuTrigger = article.getByRole("button", { name: "Sort matters" });
    await menuTrigger.press("Enter");
    await expect(page.getByRole("menuitemradio", { name: "Newest first" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("menuitemradio", { name: "Oldest first" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(article.getByRole("status").filter({ hasText: "Sort order" })).toHaveText("Sort order: Oldest first");
    await expect(menuTrigger).toBeFocused();

    const tooltipTrigger = article.getByRole("button", { name: "About review dates" });
    await page.keyboard.press("Tab");
    await expect(tooltipTrigger).toBeFocused();
    const tooltip = page.getByRole("tooltip");
    await expect(tooltip).toHaveText("Dates use the workspace time zone.");
    await page.keyboard.press("Escape");
    await expect(tooltip).toBeHidden();
    await expect(tooltipTrigger).toBeFocused();

    const select = article.getByRole("combobox", { name: "Jurisdiction" });
    await select.press("Enter");
    await expect(page.getByRole("option", { name: "DIFC" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("option", { name: "ADGM" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(select).toHaveText("ADGM");
    await expect(select).toBeFocused();

    const summary = article.getByRole("tabpanel", { name: "Summary" });
    const panelBox = await summary.boundingBox();
    await article.getByRole("tab", { name: "Summary" }).press(reduced ? "ArrowLeft" : "ArrowRight");
    await expect(article.getByRole("tab", { name: "Activity" })).toBeFocused();
    const activity = article.getByRole("tabpanel", { name: "Activity" });
    await expect(activity).toHaveAttribute("aria-busy", "true");
    await expect(activity.locator('[data-slot="skeleton"]')).toBeVisible();
    expect(await activity.boundingBox()).toEqual(panelBox);
    await expect(activity).toHaveText("Review requested today.");
    expect(await activity.boundingBox()).toEqual(panelBox);

    await expect(article.getByRole("link", { name: "Full validation in Input" })).toHaveAttribute("href", "/components/input");
    const validation = article.getByRole("region", { name: "Validation feedback" });
    const field = validation.getByRole("textbox", { name: "Matter reference" });
    const submit = validation.getByRole("button", { name: "Check reference" });
    const reset = validation.getByRole("button", { name: "Reset" });
    const status = validation.getByRole("status");
    const result = validation.locator('[data-slot="validation-feedback"] [data-current="true"]');
    await field.focus();
    await page.evaluate(() => document.fonts.ready);
    const geometry = () => validation.evaluate((region) =>
      Array.from(region.querySelectorAll('input, button, [data-slot="validation-feedback"]'), (element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return [x + scrollX, y + scrollY, width, height];
      })
    );
    const initial = await geometry();
    await submit.press("Enter");
    await expect(status).toHaveCount(1);
    await expect(status).toHaveText("Error. Enter a matter reference.");
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription("Example MAT-042 Error. Enter a matter reference.");
    await expect(field).toBeFocused();
    await expect(field).toHaveCSS("border-top-color", "rgb(161, 34, 39)");
    await expect(field).toHaveCSS("outline-color", "rgb(161, 34, 39)");
    await expect(result.getByText("Error", { exact: true })).toBeVisible();
    expect(await geometry()).toEqual(initial);
    await field.fill("MAT-42");
    await expect(status).toHaveText("Error. Use MAT- followed by three digits.");
    await expect(result.getByText("Use MAT- followed by three digits.")).toBeVisible();
    await field.fill("MAT-04");
    await expect(status).toHaveText("Error. Use MAT- followed by three digits.");
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(result.getByText("Error", { exact: true })).toBeVisible();
    expect(await geometry()).toEqual(initial);
    await field.fill("MAT-042");
    await expect(status).toHaveText("Valid format. Matter reference format is valid.");
    await expect(field).toHaveAttribute("aria-invalid", "false");
    await expect(field).toHaveAccessibleDescription("Example MAT-042 Valid format. Matter reference format is valid.");
    await expect(field).toHaveValue("MAT-042");
    await expect(field).toHaveCSS("border-top-color", "rgb(33, 99, 63)");
    await expect(field).toHaveCSS("outline-color", "rgb(33, 99, 63)");
    await expect(result).toHaveCSS("transition-property", reduced ? "none" : "translate");
    await result.evaluate(async (row) => {
      await Promise.all(row.getAnimations().map((animation) => animation.finished));
    });
    await expect(result.getByText("Valid format", { exact: true })).toBeVisible();
    expect(await geometry()).toEqual(initial);
    await reset.press("Enter");
    await expect(field).toBeEmpty();
    await expect(field).toBeFocused();
    await expect(status).toBeEmpty();
    await expect(result).toHaveCount(0);
    expect(await geometry()).toEqual(initial);
    await field.fill("MAT-042");
    await expect(status).toBeEmpty();
    await field.press("Enter");
    await expect(status).toHaveText("Valid format. Matter reference format is valid.");

    const pin = article.getByRole("button", { name: "Pin matter" });
    await pin.press("Space");
    await expect(pin).toHaveAttribute("aria-pressed", "true");
    const updates = article.getByRole("switch", { name: "Matter updates" });
    await updates.press("Space");
    await expect(updates).toBeChecked();

    const disclosure = article.getByRole("button", { name: "Show review checklist" });
    const checklist = article.getByRole("list").filter({ hasText: "at narrow widths" });
    await expect(checklist).toBeHidden();
    await disclosure.press("Enter");
    await expect(article.getByRole("button", { name: "Hide review checklist" })).toHaveAttribute("aria-expanded", "true");
    const timing = await checklist.getByRole("listitem").evaluateAll((items) =>
      items.map((item) => {
        const style = getComputedStyle(item);
        return [style.animationName, style.animationDuration, style.animationDelay, style.animationTimingFunction];
      })
    );
    if (reduced) {
      expect(timing.map(([name]) => name)).toEqual(Array(5).fill("none"));
      const reveal = article.getByRole("region", { name: "Staggered entrance" }).locator("[data-open]");
      await expect(reveal).toHaveCSS("transition-property", "none");
      expect((await reveal.boundingBox())!.height).toBe((await checklist.boundingBox())!.height);
    } else {
      expect(timing).toEqual(["0s", "0.02s", "0.04s", "0.06s", "0.08s"].map((delay) =>
        ["siui-group-enter", "0.22s", delay, "cubic-bezier(0.23, 1, 0.32, 1)"]
      ));
    }

    const spacing = checklist.getByRole("link", { name: "spacing" });
    await page.keyboard.press("Tab");
    await expect(spacing).toBeFocused();
    await expect(checklist.getByRole("listitem").first()).toHaveCSS("animation-name", "none");
    await page.keyboard.press("Shift+Tab");
    await expect(checklist.getByRole("listitem").first()).toHaveCSS("animation-name", "none");
    await page.keyboard.press("Enter");
    await expect(checklist).toBeHidden();
    await expect.poll(() => updates.evaluate((track) => {
      const thumb = track.querySelector('[data-slot="switch-thumb"]')!.getBoundingClientRect();
      const bounds = track.getBoundingClientRect();
      return Math.round(thumb.left - bounds.left - (bounds.right - thumb.right));
    })).toBe(reduced ? -14 : 14);
    await updates.press("Space");
    await expect(updates).not.toBeChecked();
  });
}

for (const direction of ["ltr", "rtl"] as const) {
  test(`staggered entrance resizes its card and reverses from the current height (${direction})`, async ({ page }) => {
    await page.setViewportSize(direction === "ltr" ? { width: 1280, height: 900 } : { width: 320, height: 812 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/design/motion#motion-checklist");
    if (direction === "rtl") {
      await page.getByRole("button", { name: "Right-to-left layout" }).click();
      await page.getByRole("button", { name: "Dark mode" }).click();
    }

    const card = page.getByRole("region", { name: "Staggered entrance" });
    const trigger = card.getByRole("button", { name: /review checklist/ });
    const reveal = card.locator("[data-open]");
    const list = card.locator("ol");
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await trigger.scrollIntoViewIfNeeded();
    const triggerBox = await trigger.boundingBox();
    const collapsed = (await card.boundingBox())!.height;
    const listHeight = (await list.boundingBox())!.height;
    await expect(card.getByRole("list")).toHaveCount(0);

    await reveal.evaluate((element) => {
      element.addEventListener("transitionrun", (event) => {
        if ((event as TransitionEvent).propertyName !== "grid-template-rows") return;
        const [resize] = element.getAnimations();
        resize.pause();
        resize.currentTime = element.getAttribute("data-open") === "true" ? 80 : 0;
      });
    });

    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(card.getByRole("listitem")).toHaveCount(5);
    await expect.poll(() => reveal.evaluate((element) => element.getAnimations()[0]?.currentTime)).toBe(80);
    const partial = (await card.boundingBox())!.height;
    expect(partial).toBeGreaterThan(collapsed);
    expect(partial).toBeLessThan(collapsed + listHeight);
    expect(await trigger.boundingBox()).toEqual(triggerBox);

    await trigger.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(reveal).toHaveAttribute("inert", "");
    await expect(card.getByRole("list")).toHaveCount(0);
    await expect.poll(() => reveal.evaluate((element) => element.getAnimations()[0]?.currentTime)).toBe(0);
    expect(Math.abs((await card.boundingBox())!.height - partial)).toBeLessThanOrEqual(1);
    await reveal.evaluate(async (element) => {
      const [resize] = element.getAnimations();
      resize.play();
      await resize.finished;
    });
    expect((await card.boundingBox())!.height).toBe(collapsed);

    await trigger.press("Enter");
    await expect.poll(() => reveal.evaluate((element) => element.getAnimations()[0]?.currentTime)).toBe(80);
    await page.keyboard.press("Tab");
    await expect(card.getByRole("link", { name: "spacing" })).toBeFocused();
    expect((await card.boundingBox())!.height).toBeCloseTo(collapsed + listHeight);
    await expect(list.locator("li").first()).toHaveCSS("animation-name", "none");
  });
}
