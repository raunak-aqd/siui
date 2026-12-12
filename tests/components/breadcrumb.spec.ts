import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

const route = "/components/breadcrumb"
const locations = [
  "matters", "northline", "diligence", "corporate", "minutes", "ex-14", "ex-15", "ex-09",
  "employment", "ex-21", "real-estate", "ex-30", "closing", "ex-41", "harbour", "correspondence", "ex-03",
]

async function box(locator: Locator) {
  const value = await locator.boundingBox()
  expect(value).not.toBeNull()
  return value!
}

async function expectSteady(page: Page, anchors: Locator[], before: { x: number; y: number; width: number; height: number }[]) {
  for (const [index, anchor] of anchors.entries()) {
    const after = await box(anchor)
    for (const key of ["x", "y", "width", "height"] as const) {
      expect(Math.abs(after[key] - before[index][key]), `${key} of anchor ${index}`).toBeLessThanOrEqual(1)
    }
  }
}

function parts(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" })
  const trail = preview.getByRole("navigation", { name: "Evidence breadcrumb" })
  return {
    preview,
    trail,
    current: trail.locator('[aria-current="page"]'),
    heading: preview.getByRole("heading", { level: 3 }),
    note: preview.getByText("Each level is a link."),
    adjacent: page.getByRole("navigation", { name: "Adjacent components" }),
  }
}

test("follows evidence levels by keyboard and pointer in desktop light LTR", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(route)
  const { preview, trail, current, heading, note, adjacent } = parts(page)

  await expect(page.locator("html")).toHaveAttribute("dir", "ltr")
  await expect(trail.getByRole("list")).toBeVisible()
  // Separators are presentational, so only the six levels are list items.
  await expect(trail.getByRole("listitem")).toHaveCount(6)
  await expect(trail.locator('[data-slot="breadcrumb-separator"]:visible')).toHaveCount(5)
  await expect(trail.locator('[data-slot="breadcrumb-separator"]').first()).toHaveAttribute("aria-hidden", "true")
  await expect(trail.getByRole("button", { name: /hidden level/ })).toBeHidden()
  const links = trail.getByRole("link", { disabled: false })
  await expect(links).toHaveText(["Matters", "Northline acquisition", "Due diligence", "Corporate records", "Board minutes"])
  await expect(links.nth(2)).toHaveAttribute("href", "#evidence=diligence")
  await expect(current).toHaveText("Board resolution approving the share purchase agreement")
  await expect(current).toHaveAttribute("aria-disabled", "true")
  await expect(heading).toHaveText("Board resolution approving the share purchase agreement")
  await expect(links.first()).toHaveCSS("transition-duration", "0.22s")
  await expect(links.first()).toHaveCSS("min-height", "24px")

  const anchors = [note, adjacent]
  const before = await Promise.all(anchors.map(box))

  // Native link order: Tab walks the trail from inline start.
  await links.first().focus()
  await page.keyboard.press("Tab")
  await expect(links.nth(1)).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(links.nth(2)).toBeFocused()
  await page.keyboard.press("Enter")

  await expect(page).toHaveURL(/#evidence=diligence$/)
  await expect(heading).toHaveText("Due diligence")
  await expect(heading).toBeFocused()
  await expect(current).toHaveText("Due diligence")
  await expect(trail.getByRole("link", { disabled: false })).toHaveText(["Matters", "Northline acquisition"])
  const contents = preview.getByRole("list", { name: "Contents of Due diligence" })
  await expect(contents.getByRole("link")).toHaveCount(3)
  await expect(contents).toHaveAttribute("data-siui-stagger", "")
  await expectSteady(page, anchors, before)
  await page.waitForTimeout(320)
  await expectSteady(page, anchors, before)

  await contents.getByRole("link", { name: /Corporate records/ }).click()
  await expect(heading).toHaveText("Corporate records")
  await expect(heading).toBeFocused()
  await expect(current).toHaveText("Corporate records")
  await expectSteady(page, anchors, before)

  // Each level is a history entry, so Back returns up the path just taken.
  await page.goBack()
  await expect(current).toHaveText("Due diligence")
  await page.goBack()
  await expect(current).toHaveText("Board resolution approving the share purchase agreement")
  await expectSteady(page, anchors, before)

  const axe = await new AxeBuilder({ page })
    .include('section[aria-labelledby="live-preview"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(axe.violations).toEqual([])
})

test("collapses middle levels into an anchored menu in narrow dark RTL with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto(route)
  await page.getByRole("button", { name: "Dark mode" }).click()
  await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  await expect(page.locator("html")).toHaveClass(/dark/)
  const { trail, current, heading, note, adjacent } = parts(page)

  const trigger = trail.getByRole("button", { name: "Show 3 hidden levels" })
  const root = trail.getByRole("link", { name: "Matters" })
  const parent = trail.getByRole("link", { name: "Board minutes" })
  await expect(trigger).toBeVisible()
  await expect(trigger).toHaveAttribute("aria-haspopup", "menu")
  await expect(trail.getByRole("link", { name: "Northline acquisition" })).toBeHidden()
  await expect(trail.getByRole("link", { disabled: false })).toHaveText(["Matters", "Board minutes"])
  await expect(current).toBeVisible()

  // Logical order: the root sits at inline start (right) and separators point toward inline end.
  const [rootBox, triggerBox, parentBox] = await Promise.all([box(root), box(trigger), box(parent)])
  expect(rootBox.x).toBeGreaterThan(triggerBox.x)
  expect(triggerBox.x).toBeGreaterThan(parentBox.x)
  expect(triggerBox.width).toBeGreaterThanOrEqual(24)
  expect(triggerBox.height).toBeGreaterThanOrEqual(24)
  await expect(trail.locator('[data-slot="breadcrumb-separator"] svg').first()).toHaveCSS("rotate", "180deg")
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  const anchors = [note, adjacent]
  const before = await Promise.all(anchors.map(box))

  await trigger.focus()
  await page.keyboard.press("Enter")
  const menu = page.getByRole("menu", { name: "Show 3 hidden levels" })
  const items = menu.getByRole("menuitem")
  await expect(items).toHaveText(["Northline acquisition", "Due diligence", "Corporate records"])
  await expect(items.first()).toBeFocused()
  await expect(items.first()).toHaveAttribute("href", "#evidence=northline")
  await expect(menu).toHaveCSS("direction", "rtl")
  await expect(menu).toHaveCSS("transition-property", "none")
  await expect(menu).toHaveAttribute("data-side", "bottom")
  await expect(async () => {
    const [surface, anchor] = await Promise.all([box(menu), box(trigger)])
    // Aligned to the trigger's inline start, which is its right edge in RTL.
    expect(Math.abs(surface.x + surface.width - (anchor.x + anchor.width))).toBeLessThanOrEqual(1)
    expect(Math.abs(surface.y - (anchor.y + anchor.height + 6))).toBeLessThanOrEqual(1)
    expect(surface.x).toBeGreaterThanOrEqual(12)
  }).toPass({ timeout: 5000 })
  await expectSteady(page, anchors, before)

  await page.keyboard.press("ArrowDown")
  await expect(items.nth(1)).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(menu).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAttribute("aria-expanded", "false")
  await expect(current).toHaveText("Board resolution approving the share purchase agreement")

  await page.keyboard.press("ArrowDown")
  await expect(items.first()).toBeFocused()
  await page.keyboard.press("End")
  await expect(items.nth(2)).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/#evidence=corporate$/)
  await expect(menu).toHaveCount(0)
  await expect(heading).toHaveText("Corporate records")
  await expect(heading).toBeFocused()
  await expect(current).toHaveText("Corporate records")
  await expect(trail.getByRole("button", { name: "Show 1 hidden level" })).toBeVisible()
  await expect(trail.getByRole("link", { disabled: false })).toHaveText(["Matters", "Due diligence"])
  await expectSteady(page, anchors, before)

  const axe = await new AxeBuilder({ page })
    .include('section[aria-labelledby="live-preview"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(axe.violations).toEqual([])
})

for (const { width, direction } of [{ width: 320, direction: "ltr" }, { width: 1440, direction: "rtl" }] as const) {
  test(`reserves the trail and panel for every location at ${width}px ${direction}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto(route)
    if (direction === "rtl") await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
    const { current, heading, note, adjacent } = parts(page)
    const anchors = [note, adjacent]
    const before = await Promise.all(anchors.map(box))

    for (const id of locations) {
      const previous = (await heading.textContent())!
      await page.evaluate((hash) => { window.location.hash = hash }, `evidence=${id}`)
      await expect(heading).not.toHaveText(previous)
      await expect(current).toHaveText((await heading.textContent())!)
      await expectSteady(page, anchors, before)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  })
}
