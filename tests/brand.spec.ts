import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Locator } from "@playwright/test";
import { modeCookie } from "../components/guide/navigation";

const blue = "rgb(37, 99, 235)";
const ink = "rgb(23, 23, 23)";
const logoGold = "rgb(252, 210, 24)";
const lightFocus = [253, 226, 107, 255];
const lightRestingBorder = [176, 176, 176, 255];
const higherContrastFocus = [163, 137, 24, 255];
const darkFocus = [252, 210, 24, 255];
// SHA-256 of aqd-monorepo/app/public/aqd-circle.png.
const aqdCircleHash = "77d17351c4fb6a13ecb0cefa05be26a04c83d1571b1a1bd9c9db80c618b0e5d9";

function luminance(rgb: number[]) {
  const channels = rgb.map((value) => {
    const srgb = value / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrast(first: number[], second: number[]) {
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

async function readColors(element: Locator, properties: string[], backdrop?: string) {
  return element.evaluate((node, { properties, backdrop }) => {
    const style = getComputedStyle(node);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d")!;
    return Object.fromEntries(properties.map((property) => {
      const value = style.getPropertyValue(property).trim();
      context.clearRect(0, 0, 1, 1);
      if (backdrop) {
        context.fillStyle = backdrop;
        context.fillRect(0, 0, 1, 1);
      }
      context.fillStyle = "transparent";
      context.fillStyle = value;
      context.fillRect(0, 0, 1, 1);
      return [property, [...context.getImageData(0, 0, 1, 1).data]];
    }));
  }, { properties, backdrop });
}

test("uses the original aqd PNG for the guide mark and favicon", async ({ page, request }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("SIUI Design System");
  await expect(page.getByRole("heading", { name: "SIUI Design System", level: 1 })).toBeVisible();
  await expect(page.locator('link[rel="icon"][href^="/aqd-circle.png"]')).toHaveCount(1);

  const logo = page.getByRole("link", { name: "SIUI Design System", exact: true }).locator("img");
  await expect(logo).toBeVisible();
  await expect.poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  const imageURL = new URL((await logo.getAttribute("src"))!, page.url());
  expect(imageURL.searchParams.get("url") ?? imageURL.pathname).toBe("/aqd-circle.png");

  const original = await request.get("/aqd-circle.png");
  expect(original.ok()).toBe(true);
  expect(createHash("sha256").update(await original.body()).digest("hex")).toBe(aqdCircleHash);
});

test("keeps primary Buttons and their link forms ink and gold through pointer states", async ({ page }) => {
  await page.goto("/");
  const root = page.locator("html");
  const buttons = [
    page.getByRole("button", { name: "Mark reviewed" }),
    page.getByRole("link", { name: "Explore foundations" }),
  ];
  const tokens = {
    "--siui-action-background": [23, 23, 23, 255],
    "--siui-action-hover": [41, 41, 41, 255],
    "--siui-action-pressed": [16, 16, 16, 255],
    "--siui-action-foreground": [252, 210, 24, 255],
  };

  for (const mode of ["light", "dark"] as const) {
    if (mode === "dark") await page.getByRole("button", { name: "Dark mode" }).click();
    await expect(root).toHaveCSS("color-scheme", mode);
    expect(await readColors(root, Object.keys(tokens)), mode).toEqual(tokens);

    for (const button of buttons) {
      await expect(button).toHaveAttribute("data-slot", "button");
      await expect(button).toHaveAttribute("data-variant", "default");
      const icon = button.locator("svg");
      await expect(icon).toBeVisible();

      const checkState = async (fill: keyof typeof tokens) => {
        await expect.poll(() => readColors(button, ["background-color", "color"])).toEqual({
          "background-color": tokens[fill],
          color: tokens["--siui-action-foreground"],
        });
        await expect(icon).toHaveCSS("fill", logoGold);
        expect(contrast(tokens[fill], tokens["--siui-action-foreground"])).toBeGreaterThanOrEqual(4.5);
      };

      await page.mouse.move(0, 0);
      await checkState("--siui-action-background");
      await button.hover();
      await checkState("--siui-action-hover");
      await page.mouse.down();
      try {
        await checkState("--siui-action-pressed");
      } finally {
        // Release outside so the press neither commits the review nor follows the link.
        await page.mouse.move(0, 0);
        await page.mouse.up();
      }
    }
  }
});

test("keeps the shared gold accent readable and status colors neutral in both modes", async ({ page }) => {
  await page.goto("/");
  const root = page.locator("html");
  const matter = page.getByRole("region", { name: "Interactive matter preview" });
  const status = matter.getByRole("status").filter({ hasText: /^(In review|Reviewed)$/ });
  const neutralRoles = [
    "--card", "--popover", "--muted", "--sidebar", "--border", "--input",
    "--success", "--success-surface", "--warning", "--warning-surface",
    "--destructive", "--destructive-foreground", "--chart-1", "--chart-5",
  ];

  for (const mode of ["light", "dark"] as const) {
    if (mode === "dark") await page.getByRole("button", { name: "Dark mode" }).click();
    await expect(root).toHaveCSS("color-scheme", mode);
    const roles = await readColors(root, [
      "--primary", "--primary-foreground", "--background", "--foreground",
      "--accent", "--accent-foreground", "--ring", "--sidebar-ring", "--siui-field-focus", "--siui-focus-halo",
      ...neutralRoles,
    ]);
    expect(roles["--primary"], mode).toEqual([23, 23, 23, 255]);
    expect(roles["--primary-foreground"], mode).toEqual([252, 210, 24, 255]);
    expect(roles["--ring"], mode).toEqual(mode === "light" ? lightFocus : darkFocus);
    expect(roles["--sidebar-ring"], mode).toEqual(roles["--ring"]);
    expect(roles["--siui-field-focus"], mode).toEqual(roles["--ring"]);
    const [haloRed, haloGreen, haloBlue, haloAlpha] = roles["--siui-focus-halo"];
    expect(haloRed).toBeGreaterThan(haloGreen);
    expect(haloGreen).toBeGreaterThan(haloBlue);
    expect(haloAlpha).toBeGreaterThan(0);
    expect(haloAlpha).toBeLessThan(128);
    expect(contrast(roles["--primary"], roles["--primary-foreground"]), mode).toBeGreaterThanOrEqual(4.5);
    expect(contrast(roles["--foreground"], roles["--background"]), mode).toBeGreaterThanOrEqual(4.5);
    expect(contrast(roles["--accent"], roles["--accent-foreground"]), mode).toBeGreaterThanOrEqual(4.5);
    expect(roles["--accent"], mode).not.toEqual(roles["--primary-foreground"]);
    for (const surface of ["--background", "--card", "--popover", "--accent"]) {
      expect(contrast(roles["--input"], roles[surface]), `${mode} border on ${surface}`).toBeGreaterThanOrEqual(3);
    }
    for (const role of neutralRoles) {
      const [r, g, b, alpha] = roles[role];
      expect(alpha, role).toBe(255);
      expect(Math.max(r, g, b) - Math.min(r, g, b), role).toBeLessThanOrEqual(3);
    }

    await expect(status).toHaveText("In review");
    for (const reviewed of [false, true]) {
      if (reviewed) await matter.getByRole("button", { name: "Mark reviewed" }).press("Enter");
      await expect(status).toHaveText(reviewed ? "Reviewed" : "In review");
      const role = reviewed ? "--success" : "--warning";
      await expect.poll(() => readColors(status, ["color", "background-color"])).toEqual({
        color: roles[role],
        "background-color": roles[`${role}-surface`],
      });
      const colors = await readColors(status, ["color", "background-color"]);
      expect(contrast(colors.color, colors["background-color"]), mode).toBeGreaterThanOrEqual(4.5);
    }
    await matter.getByRole("button", { name: "Reopen review" }).press("Enter");
  }
});

test("compares the switch tones at the same size with readable thumbs", async ({ page }) => {
  await page.goto("/components/switch");
  const comparison = page.getByRole("region", { name: "Switch tones" });
  const switches = comparison.getByRole("switch");
  await expect(switches).toHaveCount(3);

  for (const mode of ["light", "dark"] as const) {
    if (mode === "dark") await page.getByRole("button", { name: "Dark mode" }).click();
    await expect(page.locator("html")).toHaveCSS("color-scheme", mode);
    const sizes = await switches.evaluateAll((controls) =>
      controls.map((control) => [control.clientWidth, control.clientHeight]),
    );
    expect(sizes).toEqual(Array.from({ length: 3 }, () => sizes[0]));

    for (const tone of ["default", "blue", "ink"] as const) {
      const control = comparison.locator(`[role="switch"][data-tone="${tone}"]`);
      await expect(control).toBeChecked();
      const expectedTrack = {
        default: "rgb(23, 23, 23)",
        blue,
        ink: mode === "light" ? "rgb(23, 23, 23)" : "rgb(115, 115, 115)",
      };
      await expect(control).toHaveCSS("background-color", expectedTrack[tone]);
      const track = await readColors(control, ["background-color"]);
      const thumb = await readColors(control.locator('[data-slot="switch-thumb"]'), ["background-color"]);
      expect(contrast(track["background-color"], thumb["background-color"]), `${mode} ${tone}`).toBeGreaterThanOrEqual(3);
    }
  }
});

test("shows the switch palette", async ({ page }) => {
  await page.goto("/design/colors");
  const defaultSwitch = page.getByRole("switch", { name: "Default", exact: true });
  await expect(defaultSwitch).toHaveCSS("background-color", "rgb(23, 23, 23)");
  await expect(defaultSwitch.locator('[data-slot="switch-thumb"]')).toHaveCSS("background-color", logoGold);
  await expect(page.getByRole("switch", { name: "Opt-in blue" })).toHaveCSS("background-color", blue);
  await expect(page.getByRole("switch", { name: "Opt-in ink" })).toHaveCSS("background-color", ink);
  await expect(page.getByRole("switch")).toHaveCount(3);
});

for (const { mode, contrastPreference, forcedColors, focus } of [
  { mode: "light", contrastPreference: "no-preference", forcedColors: "none", focus: lightFocus },
  { mode: "light", contrastPreference: "more", forcedColors: "none", focus: higherContrastFocus },
  { mode: "dark", contrastPreference: "no-preference", forcedColors: "none", focus: darkFocus },
  { mode: "dark", contrastPreference: "more", forcedColors: "none", focus: darkFocus },
  { mode: "light", contrastPreference: "no-preference", forcedColors: "active", focus: lightFocus },
] as const) {
  test(`keeps one focus perimeter and steady controls in ${mode} with contrast=${contrastPreference} and forcedColors=${forcedColors}`, async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: modeCookie, value: mode, url: baseURL }]);
    await page.emulateMedia({ contrast: contrastPreference, forcedColors });
    await page.goto("/design/focus");
    const root = page.locator("html");
    await expect(root).toHaveClass(new RegExp(`\\b${mode}\\b`));
    const standalone = page.getByRole("textbox", { name: "Matter reference" });
    const grouped = page.getByRole("textbox", { name: "Find a matter" });
    const group = page.getByRole("group").filter({ has: grouped });
    const search = page.getByRole("button", { name: "Search guide", exact: true });
    const action = page.getByRole("link", { name: "Button states" });
    await expect(action).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    const forced = forcedColors === "active";
    const systemColors = forced ? await page.evaluate(() => {
      const sample = document.createElement("span");
      sample.style.forcedColorAdjust = "none";
      document.body.append(sample);
      sample.style.color = "Highlight";
      const highlight = getComputedStyle(sample).color;
      sample.style.color = "ButtonText";
      const buttonText = getComputedStyle(sample).color;
      sample.remove();
      return { highlight, buttonText };
    }) : null;
    if (!forced && (mode === "dark" || contrastPreference === "more")) {
      const surfaces = ["--background", "--card", "--popover", "--accent", "--sidebar", "--muted"];
      const roles = await readColors(root, ["--ring", ...surfaces]);
      for (const surface of surfaces) {
        expect(contrast(roles["--ring"], roles[surface]), surface).toBeGreaterThanOrEqual(mode === "light" ? 3.1 : 3);
      }
    }

    const expectFocusColor = async (control: Locator, properties: string[]) => {
      if (systemColors) {
        for (const property of properties) await expect(control).toHaveCSS(property, systemColors.highlight);
      } else {
        await expect.poll(() => readColors(control, properties)).toEqual(
          Object.fromEntries(properties.map((property) => [property, focus])),
        );
      }
    };
    const expectFieldPerimeter = async (field: Locator) => {
      await expect(field).toHaveCSS("outline-style", "solid");
      await expect(field).toHaveCSS("outline-width", "2px");
      await expect(field).toHaveCSS("outline-offset", "-1px");
      await expectFocusColor(field, ["outline-color", "border-top-color"]);
      await expect(field).toHaveCSS("box-shadow", forced ? "none" : /^(?:color|rgba?)\([^)]*\) 0px 0px 8px 1px$/);
    };
    const geometry = () => standalone.or(group).or(action).evaluateAll((controls) =>
      controls.map((control) => {
        const { x, y, width, height } = control.getBoundingClientRect();
        return { x: x + window.scrollX, y: y + window.scrollY, width, height };
      }),
    );
    const restingGeometry = await geometry();
    const restingBorder = mode === "dark"
      ? [136, 136, 136, 204]
      : contrastPreference === "more" ? [117, 117, 117, 255] : lightRestingBorder;
    for (const field of [standalone, group, search]) {
      if (systemColors) {
        await expect(field).toHaveCSS("border-top-color", systemColors.buttonText);
      } else {
        const backdrop = mode === "light" ? "#fff" : undefined;
        expect(await readColors(field, ["border-top-color"], backdrop)).toEqual({ "border-top-color": restingBorder });
      }
      await expect(field).toHaveCSS("outline-style", "none");
    }

    await action.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(standalone).toBeFocused();
    await expectFieldPerimeter(standalone);
    expect(await geometry()).toEqual(restingGeometry);

    await page.keyboard.press("Tab");
    await expect(grouped).toBeFocused();
    await expectFieldPerimeter(group);
    await expect(grouped).toHaveCSS("outline-style", "none");
    await expect(grouped).toHaveCSS("border-top-width", "0px");
    await expect(grouped).toHaveCSS("box-shadow", "none");
    expect(await geometry()).toEqual(restingGeometry);

    await page.keyboard.press("Tab");
    await expect(action).toBeFocused();
    await expect(group).toHaveCSS("outline-style", "none");
    await expectFocusColor(action, ["outline-color"]);
    expect(await geometry()).toEqual(restingGeometry);
  });
}

test("uses the lighter resting border across the light Input specimen", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: modeCookie, value: "light", url: baseURL }]);
  await page.emulateMedia({ contrast: "no-preference", forcedColors: "none" });
  await page.goto("/components/input");
  const specimen = page.getByRole("region", { name: "Matter number entry" });
  const group = specimen.locator('[data-slot="input-group"]');
  const assigned = specimen.getByRole("textbox", { name: "Assigned matter number" });
  const pending = specimen.getByRole("textbox", { name: "Pending matter number" });
  const notes = specimen.getByRole("textbox", { name: "Intake notes" });

  for (const field of [group, assigned, pending, notes]) {
    expect(await readColors(field, ["border-top-color"], "#fff")).toEqual({
      "border-top-color": lightRestingBorder,
    });
    const edge = await field.evaluate((node) => getComputedStyle(node).borderTopColor);
    for (const side of ["top", "right", "bottom", "left"]) {
      await expect(field).toHaveCSS(`border-${side}-color`, edge);
      await expect(field).toHaveCSS(`border-${side}-style`, "solid");
    }
  }

  const number = specimen.getByRole("textbox", { name: "Matter number", exact: true });
  await number.press("Enter");
  await expect(number).toHaveAttribute("aria-invalid", "true");
  await number.press("Tab");
  await expect(group).toHaveCSS("border-top-style", "dashed");
  await expect(group).toHaveCSS("border-top-color", "rgb(161, 34, 39)");
});

for (const mode of ["light", "dark"] as const) {
  test(`applies the shared theme to interactive states on all ten component routes in ${mode}`, async ({ page, context, baseURL }) => {
    test.setTimeout(90_000);
    await context.addCookies([{ name: modeCookie, value: mode, url: baseURL }]);
    const focus = mode === "light" ? lightFocus : darkFocus;
    const preview = page.getByRole("region", { name: "Live preview" });
    const visit = async (route: string) => {
      await page.goto(`/components/${route}`);
      await expect(page.locator("html")).toHaveCSS("color-scheme", mode);
    };
    const expectInkAndGold = async (control: Locator) => {
      await expect(control).toHaveCSS("background-color", ink);
      await expect(control).toHaveCSS("color", logoGold);
    };

    await test.step("Button, pressed", async () => {
      await visit("button");
      const action = preview.getByRole("button", { name: "Save review" });
      await action.hover();
      await page.mouse.down();
      await expect(action).toHaveCSS("background-color", "rgb(16, 16, 16)");
      await expect(action).toHaveCSS("color", logoGold);
      await page.mouse.move(0, 0);
      await page.mouse.up();
    });
    await test.step("Checkbox, mixed and checked", async () => {
      await visit("checkbox");
      const all = preview.getByRole("checkbox", { name: "Select all available documents" });
      await expect(all).toHaveAttribute("aria-checked", "mixed");
      await expectInkAndGold(all);
      await all.press("Space");
      await expect(all).toBeChecked();
      await expectInkAndGold(all);
    });
    await test.step("Dialog, open with a focused field", async () => {
      await visit("dialog");
      await preview.getByRole("button", { name: "Edit matter details" }).press("Enter");
      const dialog = page.getByRole("dialog", { name: "Edit matter details" });
      const field = dialog.getByRole("textbox", { name: "Matter name" });
      await expect(field).toBeFocused();
      await expect.poll(() => readColors(field, ["outline-color"])).toEqual({ "outline-color": focus });
      await expectInkAndGold(dialog.getByRole("button", { name: "Save changes" }));
    });
    await test.step("Dropdown menu, focused item", async () => {
      await visit("dropdown-menu");
      await preview.getByRole("button", { name: "Matter actions" }).press("Enter");
      const item = page.getByRole("menuitem", { name: "Pin matter", exact: true });
      await expect(item).toBeFocused();
      await expect(item).toHaveCSS("background-color", mode === "light" ? "rgb(255, 247, 211)" : "rgb(58, 50, 28)");
      await expect.poll(() => readColors(item, ["outline-color"])).toEqual({ "outline-color": focus });
    });
    await test.step("Input, focused group", async () => {
      await visit("input");
      const field = preview.getByRole("textbox", { name: "Matter number", exact: true });
      await field.focus();
      const group = preview.locator('[data-slot="input-group"]');
      await expect(group).toHaveCSS("outline-style", "solid");
      await expect.poll(() => readColors(group, ["outline-color"])).toEqual({ "outline-color": focus });
      await expect(field).toHaveCSS("outline-style", "none");
    });
    await test.step("Select, selected option", async () => {
      await visit("select");
      const trigger = preview.getByRole("combobox", { name: "Jurisdiction" });
      const first = page.getByRole("option", { name: "Abu Dhabi Global Market" });
      const selected = page.getByRole("option", { name: "Dubai International Financial Centre" });
      await trigger.press("Enter");
      await expect(first).toBeFocused();
      await page.keyboard.press("ArrowDown");
      await expect(selected).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(trigger).toHaveText("Dubai International Financial Centre");
      await expect(trigger).toBeFocused();
      await trigger.press("Enter");
      await expect(selected).toBeFocused();
      await expect(selected).toHaveAttribute("aria-selected", "true");
      await expectInkAndGold(selected);
      await expect(selected).toHaveCSS("outline-color", logoGold);
    });
    await test.step("Switch, checked", async () => {
      await visit("switch");
      const control = preview.getByRole("switch", { name: "Matter updates" });
      await expect(control).toBeChecked();
      await expect(control).toHaveCSS("background-color", ink);
      await expect(control.locator('[data-slot="switch-thumb"]')).toHaveCSS("background-color", logoGold);
    });
    await test.step("Table, followed matter", async () => {
      await visit("table");
      const follow = preview.getByRole("button", { name: "Follow Juniper supplier terms" });
      await follow.press("Enter");
      await expect(follow).toHaveAttribute("aria-pressed", "true");
      await expectInkAndGold(follow);
    });
    await test.step("Tabs, active line indicator", async () => {
      await visit("tabs");
      await preview.getByRole("tab", { name: "Overview" }).press("ArrowRight");
      const review = preview.getByRole("tab", { name: "Review" });
      await expect(review).toHaveAttribute("aria-selected", "true");
      const indicator = preview.getByRole("tablist", { name: "Matter panels" }).locator('[data-slot="tabs-indicator"]');
      await expect(indicator).toBeVisible();
      await expect(indicator).toHaveCSS("background-color", mode === "light" ? ink : logoGold);
    });
    await test.step("Tooltip, open on a pressed bookmark", async () => {
      await visit("tooltip");
      const bookmark = preview.getByRole("button", { name: "Bookmark field notes" });
      await bookmark.press("Enter");
      await expect(bookmark).toHaveAttribute("aria-pressed", "true");
      await expectInkAndGold(bookmark);
      await bookmark.hover();
      await expect(page.getByRole("tooltip", { name: "Shortcut: Shift plus B" })).toBeAttached();
    });
  });
}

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
