import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readdir } from "node:fs/promises";
import path from "node:path";

import { directionCookie, modeCookie } from "../components/guide/navigation";
import { catalog, componentHref } from "../lib/catalog";

const routes = [
  { href: "/components", name: "Components" },
  ...catalog.map(({ slug, name }) => ({ href: componentHref(slug), name })),
];

for (const scenario of [
  {
    name: "desktop light LTR",
    viewport: { width: 1440, height: 900 },
    dir: "ltr",
    mode: "light",
    reducedMotion: "no-preference",
  },
  {
    name: "narrow dark RTL with reduced motion",
    viewport: { width: 375, height: 812 },
    dir: "rtl",
    mode: "dark",
    reducedMotion: "reduce",
  },
] as const) {
  test.describe(scenario.name, () => {
    test.use({ viewport: scenario.viewport, reducedMotion: scenario.reducedMotion });

    for (const { href, name } of routes) {
      test(`${href} renders, fits, and passes axe`, async ({ baseURL, context, page }) => {
        const url = new URL(href, baseURL);
        await context.addCookies([
          { name: directionCookie, value: scenario.dir, url: url.origin },
          { name: modeCookie, value: scenario.mode, url: url.origin },
        ]);
        const response = await page.goto(url.href);
        expect(response?.ok()).toBe(true);

        const heading = page.getByRole("heading", { name, exact: true, level: 1 });
        await expect(heading).toBeVisible();

        await expect(page.locator("html")).toHaveAttribute("dir", scenario.dir);
        await expect(page.locator("html")).toHaveClass(
          new RegExp(`\\b${scenario.mode}\\b`),
        );
        await expect(heading).toHaveCSS("direction", scenario.dir);

        if (href !== "/components") {
          const preview = page.getByRole("region", { name: "Live preview" });
          await expect(preview).toBeVisible();
          await expect(preview).toHaveCSS("direction", scenario.dir);
        }

        const reducedMotion = await page.evaluate(() =>
          window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        );
        expect(reducedMotion).toBe(scenario.reducedMotion === "reduce");

        if (href === "/components") {
          const entry = page.getByRole("main").locator('a[href="/components/checkbox"]');
          const arrow = entry.locator('[aria-hidden="true"]');
          for (const part of [entry, arrow]) {
            const duration = await part.evaluate((element) =>
              Number.parseFloat(getComputedStyle(element).transitionDuration),
            );
            if (reducedMotion) expect(duration).toBeLessThanOrEqual(0.001);
            else expect(duration).toBe(0.28);
          }
          const disclosure = page.getByText(/^Browse \d+ primitives on GitHub$/);
          if (await disclosure.count()) await disclosure.press("Enter");
        }

        await expect.poll(() => page.evaluate(() => {
          const root = document.documentElement;
          return root.scrollWidth - root.clientWidth;
        })).toBeLessThanOrEqual(1);
        await expect.poll(() => page.getByRole("main").evaluate(
          (main) => main.scrollWidth - main.clientWidth,
        )).toBeLessThanOrEqual(1);

        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();

        expect(results.violations.map(({ id, nodes }) => ({
          id,
          targets: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
        }))).toEqual([]);

        if (scenario.reducedMotion === "reduce") {
          await page.setViewportSize({ width: 320, height: scenario.viewport.height });
          await page.addStyleTag({ content: "html { font-size: 200%; }" });
          await page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise<void>((resolve) => {
              requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
            });
          });
          await expect.poll(() => page.evaluate(() =>
            document.documentElement.scrollWidth - document.documentElement.clientWidth,
          )).toBeLessThanOrEqual(1);
        }
      });
    }
  });
}

test("eases the catalog highlight in and out while the entry stays in place", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/components");
  const entry = page.getByRole("main").locator('a[href="/components/checkbox"]');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await entry.scrollIntoViewIfNeeded();
  const box = await entry.boundingBox();
  const background = () => entry.evaluate((element) => getComputedStyle(element).backgroundColor);
  const rest = await background();
  await entry.evaluate((element) => {
    element.addEventListener("transitionrun", (event) => {
      if ((event as TransitionEvent).propertyName !== "background-color") return;
      const fill = element.getAnimations().find((animation) =>
        animation instanceof CSSTransition && animation.transitionProperty === "background-color"
      );
      if (fill) {
        fill.pause();
        fill.currentTime = 100;
      }
    });
  });
  const inspectFill = () => entry.evaluate((element) => element.getAnimations().find((animation) =>
    animation instanceof CSSTransition && animation.transitionProperty === "background-color"
  )?.currentTime);
  const finishFill = () => entry.evaluate(async (element) => {
    const fill = element.getAnimations().find((animation) =>
      animation instanceof CSSTransition && animation.transitionProperty === "background-color"
    )!;
    fill.play();
    await fill.finished;
  });

  await entry.hover();
  await expect.poll(inspectFill).toBe(100);
  const entering = await background();
  await finishFill();
  const highlighted = await background();
  expect(entering).not.toBe(rest);
  expect(entering).not.toBe(highlighted);
  expect(await entry.boundingBox()).toEqual(box);

  await page.mouse.move(0, 0);
  await expect.poll(inspectFill).toBe(100);
  const leaving = await background();
  expect(leaving).not.toBe(rest);
  expect(leaving).not.toBe(highlighted);
  await finishFill();
  expect(await background()).toBe(rest);
  expect(await entry.boundingBox()).toEqual(box);
});

test("opens a catalog entry and follows next, previous, and directory links by keyboard", async ({ page }) => {
  await page.goto("/components");
  const directory = page.getByRole("main");
  for (const entry of catalog) {
    const link = directory.getByRole("link", {
      name: `${entry.name} ${entry.summary}`,
      exact: true,
    });
    await expect(link).toHaveAttribute("href", componentHref(entry.slug));
  }

  const buttonLink = directory.locator('a[href="/components/button"]');
  const inputLink = directory.locator('a[href="/components/input"]');
  await buttonLink.focus();
  await page.keyboard.press("Tab");
  await expect(inputLink).toBeFocused();
  await expect(inputLink).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Shift+Tab");
  await expect(buttonLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/components/button");

  const adjacent = page.getByRole("navigation", { name: "Adjacent components" });
  await expect(adjacent.getByRole("link", { name: /^Previous/ })).toHaveCount(0);
  await adjacent.getByRole("link", { name: "Next Input" }).press("Enter");
  await expect(page).toHaveURL("/components/input");
  await adjacent.getByRole("link", { name: "Previous Button" }).press("Enter");
  await expect(page).toHaveURL("/components/button");
  await page.getByRole("link", { name: "All components" }).press("Enter");
  await expect(page).toHaveURL("/components");

  await page.goto("/components/table");
  await expect(adjacent.getByRole("link", { name: "Previous Tooltip" })).toBeVisible();
  await adjacent.getByRole("link", { name: "Next Badge" }).press("Enter");
  await expect(page).toHaveURL("/components/badge");
  await expect(adjacent.getByRole("link", { name: "Previous Table" })).toBeVisible();
  const sidebar = page.getByRole("navigation", { name: "Guide navigation" });
  await expect(sidebar.getByRole("link", { name: "Badge", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );

  const last = catalog.at(-1)!;
  const penultimate = catalog.at(-2)!;
  await page.goto(componentHref(last.slug));
  await expect(adjacent.getByRole("link", { name: `Previous ${penultimate.name}` })).toBeVisible();
  await expect(adjacent.getByRole("link", { name: /^Next/ })).toHaveCount(0);
});

test("lists all live specimens in the sidebar and guide search", async ({ page }) => {
  await page.goto("/components");
  const navigation = page.getByRole("navigation", { name: "Guide navigation" });
  await expect(navigation.locator('a[href^="/components/"]')).toHaveCount(catalog.length);
  for (const { name, slug } of catalog) {
    await expect(navigation.getByRole("link", { name, exact: true })).toHaveAttribute(
      "href",
      componentHref(slug),
    );
  }

  await page.keyboard.press("Meta+k");
  const search = page.getByRole("dialog", { name: "Search guide" });
  const query = search.getByRole("combobox");
  for (const { name, slug } of catalog) {
    await query.fill(slug);
    await expect(search.getByRole("option", { name, exact: true })).toBeVisible();
  }
});

test("lists the vendored upstream source files behind a keyboard-operable disclosure", async ({ page }) => {
  const sources = await readdir(path.join(process.cwd(), "components", "ui"), {
    withFileTypes: true,
  });
  const liveFiles = catalog.map(({ slug }) => `${slug}.tsx`);
  const expected = sources
    .filter((file) => file.isFile() && file.name.endsWith(".tsx") && !liveFiles.includes(file.name))
    .map((file) => `https://github.com/raunak-aqd/siui/blob/main/components/ui/${encodeURIComponent(file.name)}`)
    .sort();

  await page.goto("/components");
  const upstream = page.getByRole("region", { name: "Upstream source only" });
  if (!expected.length) {
    await expect(upstream).toHaveCount(0);
    return;
  }

  const disclosure = upstream.getByText(`Browse ${expected.length} primitives on GitHub`, { exact: true });
  const links = upstream.getByRole("link");
  await expect(links).toHaveCount(0);
  await disclosure.press("Enter");
  await expect(disclosure).toBeFocused();

  await expect(links).toHaveCount(expected.length);
  const destinations = await links.evaluateAll((items) =>
    items.map((link) => link.getAttribute("href")),
  );
  expect(destinations).toEqual(expected);

  await disclosure.press("Enter");
  await expect(links).toHaveCount(0);
});

test("keeps the toolbar direction preference when opening and reloading a specimen", async ({ page }) => {
  await page.goto("/components");
  const direction = page.getByRole("button", { name: "Right-to-left layout" });
  await expect(direction).toHaveAttribute("aria-pressed", "false");
  await direction.press("Space");
  await expect(direction).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

  await page.getByRole("main").getByRole("link", { name: /^Tabs\b/ }).press("Enter");
  await expect(page).toHaveURL("/components/tabs");
  const preview = page.getByRole("region", { name: "Live preview" });
  await expect(preview).toHaveCSS("direction", "rtl");
  await page.reload();
  await expect(direction).toHaveAttribute("aria-pressed", "true");
  await expect(preview).toHaveCSS("direction", "rtl");
});
