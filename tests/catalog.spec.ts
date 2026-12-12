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
          const arrow = page.getByRole("main")
            .getByRole("link", { name: /^Button\b/ })
            .locator('[aria-hidden="true"]');
          const duration = await arrow.evaluate((element) =>
            Number.parseFloat(getComputedStyle(element).transitionDuration),
          );
          expect(duration > 0.001).toBe(!reducedMotion);
          await page.getByText(/^Browse \d+ primitives on GitHub$/).press("Enter");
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
      });
    }
  });
}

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

  const buttonLink = directory.getByRole("link", { name: /^Button\b/ });
  const inputLink = directory.getByRole("link", { name: /^Input\b/ });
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

  await page.goto("/components/sonner");
  await expect(adjacent.getByRole("link", { name: "Previous Combobox" })).toBeVisible();
  await expect(adjacent.getByRole("link", { name: /^Next/ })).toHaveCount(0);
});

test("lists all live specimens in the sidebar and guide search", async ({ page }) => {
  await page.goto("/components");
  const navigation = page.getByRole("navigation", { name: "Guide navigation" });
  await expect(navigation.locator('a[href^="/components/"]')).toHaveCount(20);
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
  await page.goto("/components");
  const upstream = page.getByRole("region", { name: "Upstream source only" });
  const disclosure = upstream.getByText("Browse 43 primitives on GitHub", { exact: true });
  const links = upstream.getByRole("link");

  await expect(links).toHaveCount(0);
  await disclosure.press("Enter");
  await expect(disclosure).toBeFocused();

  const sources = await readdir(path.join(process.cwd(), "components", "ui"), {
    withFileTypes: true,
  });
  const liveFiles = catalog.map(({ slug }) => `${slug}.tsx`);
  const expected = sources
    .filter((file) => file.isFile() && file.name.endsWith(".tsx") && !liveFiles.includes(file.name))
    .map((file) => `https://github.com/raunak-aqd/siui/blob/main/components/ui/${encodeURIComponent(file.name)}`)
    .sort();

  await expect(links).toHaveCount(43);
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
