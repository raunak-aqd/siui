import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";

// Color authority: aqd-monorepo/app/public/branding.json.
const manifest = {
  yellow: { hex: "#FEEE00", rgb: [254, 238, 0] },
  ink: { hex: "#1A1600", rgb: [26, 22, 0] },
  cream: { hex: "#FAFAF7", rgb: [250, 250, 247] },
};
const allowedHex = Object.values(manifest).map(({ hex }) => hex.toLowerCase());

function hexLiterals(source: string) {
  return Array.from(source.matchAll(/#[0-9a-f]{3,8}\b/gi), ([hex]) => hex.toLowerCase());
}

function unexpectedColors(source: string) {
  return hexLiterals(source).filter((hex) => !allowedHex.includes(hex));
}

const neutralRoles = [
  "--card", "--popover", "--muted", "--muted-foreground", "--accent", "--border",
  "--input", "--ring", "--success", "--success-surface", "--warning",
  "--warning-surface", "--destructive", "--destructive-foreground",
  "--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5",
];

test("limits the default theme and mark to the aqd manifest colors", async () => {
  const theme = await readFile("styles/default.css", "utf8");
  expect([...new Set(hexLiterals(theme))].sort()).toEqual([...allowedHex].sort());
  expect(unexpectedColors(theme)).toEqual([]);
  expect(unexpectedColors(`${theme}\n.probe { color: #123456; }`)).toEqual(["#123456"]);
  for (const file of ["app/globals.css", "public/siui-mark.svg"]) {
    const source = await readFile(file, "utf8");
    expect(unexpectedColors(source), file).toEqual([]);
  }
});

test("renders the manifest palette and neutral semantic roles in both modes", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("SIUI Design System");
  await expect(page.getByRole("heading", { name: "SIUI Design System", level: 1 })).toBeVisible();
  await expect(page.locator('link[rel="icon"][href^="/siui-mark.svg"]')).toHaveCount(1);
  const root = page.locator("html");
  const anchors = Object.fromEntries(
    Object.entries(manifest).map(([name, { hex }]) => [`--siui-brand-${name}`, hex]),
  );
  const primary = page.getByRole("link", { name: "Explore foundations" });
  const status = page.getByRole("region", { name: "Interactive matter preview" }).getByRole("status");

  for (const mode of ["light", "dark"] as const) {
    if (mode === "dark") await page.getByRole("button", { name: "Dark mode" }).click();
    await expect(root).toHaveCSS("color-scheme", mode);

    const [background, foreground] = mode === "light"
      ? [manifest.cream.rgb, manifest.ink.rgb]
      : [manifest.ink.rgb, manifest.cream.rgb];
    await expect(page.locator("body")).toHaveCSS("background-color", `rgb(${background.join(", ")})`);
    await expect(page.locator("body")).toHaveCSS("color", `rgb(${foreground.join(", ")})`);
    await expect(primary).toHaveCSS("background-color", `rgb(${manifest.yellow.rgb.join(", ")})`);
    await expect(primary).toHaveCSS("color", `rgb(${manifest.ink.rgb.join(", ")})`);
    await expect(status).toHaveCSS("color", `rgb(${foreground.join(", ")})`);

    const palette = await root.evaluate((element, { anchors, neutralRoles }) => {
      const style = getComputedStyle(element);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const context = canvas.getContext("2d")!;
      const colors = Object.fromEntries(Object.keys(anchors).map((token) => [token, style.getPropertyValue(token).trim().toUpperCase()]));
      // Use the browser to resolve CSS color-mix() into sRGB pixels.
      const neutrals = neutralRoles.map((token) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = "#000000";
        context.fillStyle = style.getPropertyValue(token);
        context.fillRect(0, 0, 1, 1);
        return { token, rgba: [...context.getImageData(0, 0, 1, 1).data] };
      });
      return { colors, neutrals };
    }, { anchors, neutralRoles });

    expect(palette.colors).toEqual(anchors);
    for (const { token, rgba } of palette.neutrals) {
      expect(rgba[3], token).toBe(255);
      // Every channel should give the same ink-to-cream mix, within pixel rounding.
      const ratios = manifest.ink.rgb.map((ink, index) =>
        (rgba[index] - ink) / (manifest.cream.rgb[index] - ink),
      );
      expect(Math.min(...ratios), token).toBeGreaterThanOrEqual(-0.01);
      expect(Math.max(...ratios), token).toBeLessThanOrEqual(1.01);
      expect(Math.max(...ratios) - Math.min(...ratios), token).toBeLessThan(0.01);
    }
  }
});

test("keeps icon provider imports behind the shared module", async () => {
  const provider = await readFile("lib/icons.ts", "utf8");
  expect(provider).toMatch(/\bfrom\s+["']@phosphor-icons\/react\/ssr["']/);

  // Inspect executable imports only. Upstream license and provenance notes can name other libraries.
  const directProvider = /(?:\bfrom\s*|\b(?:import|require)\s*\(\s*|\bimport\s*)["'](?:lucide-react|@phosphor-icons\/react)(?:\/[^"']*)?["']/;
  const files = (await Promise.all(["app", "components"].map(async (dir) =>
    (await readdir(dir, { recursive: true }))
      .filter((file) => /\.[jt]sx?$/.test(file))
      .map((file) => path.join(dir, file)),
  ))).flat();
  const offenders = await Promise.all(files.map(async (file) =>
    directProvider.test(await readFile(file, "utf8")) ? file : null,
  ));
  expect(offenders.filter(Boolean)).toEqual([]);
});

// Iconography authority: aqd-monorepo/docs/design/AQD-DESIGN.md.
test("shows regular and duotone Phosphor examples for their intended roles", async ({ page }) => {
  await page.goto("/design/iconography");
  await expect(page.getByRole("heading", { name: "Phosphor icons" })).toBeVisible();

  const regular = page.getByText("MagnifyingGlass", { exact: true }).locator("..").locator("svg");
  const duotone = page.getByText("CheckCircle", { exact: true }).locator("..").locator("svg");
  await expect(regular).toBeVisible();
  await expect(regular.locator('[opacity="0.2"]')).toHaveCount(0);
  await expect(duotone.locator('[opacity="0.2"]')).toHaveCount(1);
});
