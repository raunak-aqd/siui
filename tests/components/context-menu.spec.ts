import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

const preview = (page: Page) => page.getByRole("region", { name: "Live preview" })
const inspection = (page: Page) => preview(page).getByRole("group", { name: "Site inspection report" })
const correspondence = (page: Page) => preview(page).getByRole("group", { name: "Repair correspondence" })
const actions = (page: Page) => page.getByRole("menu", { name: "Actions for Site inspection report" })
const pin = (page: Page) => actions(page).getByRole("menuitemcheckbox", { name: "Pin to bundle" })

async function settledBox(locator: Locator) {
  await expect(locator).toBeVisible()
  await locator.evaluate(async (element) => {
    await Promise.all(element.getAnimations().map((animation) => animation.finished))
  })
  return (await locator.boundingBox())!
}

async function expectStable(page: Page, before: number[][]) {
  const after = await layout(page)
  for (const [index, bounds] of after.entries()) {
    bounds.forEach((value, axis) => expect(Math.abs(value - before[index][axis])).toBeLessThan(0.5))
  }
}

async function layout(page: Page) {
  return Promise.all([
    inspection(page),
    correspondence(page),
    page.getByRole("navigation", { name: "Adjacent components" }),
  ].map((locator) => locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x, y, width, height, window.scrollX, window.scrollY]
  })))
}

test("right-click anchors to the invocation point and toggles only its own evidence", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 960 })
  await page.goto("/components/context-menu")
  const row = inspection(page)
  await row.scrollIntoViewIfNeeded()
  await page.evaluate(() => document.fonts.ready)
  const before = await layout(page)

  for (const position of [{ x: 18, y: 12 }, { x: 104, y: 31 }]) {
    const rowBox = (await row.boundingBox())!
    await row.click({ button: "right", position })
    const box = await settledBox(actions(page))
    await expect(actions(page)).toHaveAttribute("data-side", "right")
    expect(Math.abs(box.x - rowBox.x - position.x - 2)).toBeLessThan(1)
    expect(Math.abs(box.y - rowBox.y - position.y)).toBeLessThan(1)
    await page.keyboard.press("Escape")
    await expect(actions(page)).toHaveCount(0)
  }

  await row.click({ button: "right", position: { x: 18, y: 12 } })
  await settledBox(actions(page))
  await expect(pin(page)).toHaveAttribute("aria-checked", "false")
  await pin(page).click()
  await expect(pin(page)).toHaveAttribute("aria-checked", "true")
  await expect(pin(page)).toHaveCSS("color", "rgb(252, 210, 24)")
  await expect(row).toHaveAccessibleDescription(/In hearing bundle/)
  await expect(correspondence(page)).toHaveAccessibleDescription(/Outside hearing bundle/)
  await expect(preview(page).getByRole("status")).toHaveText("Site inspection report added to hearing bundle.")
  await expectStable(page, before)

  await pin(page).click()
  await expect(pin(page)).toHaveAttribute("aria-checked", "false")
  await expect(row).toHaveAccessibleDescription(/Outside hearing bundle/)
  await page.keyboard.press("Escape")
  await expect(actions(page)).toHaveCount(0)
  await expectStable(page, before)
})

test("both keyboard entry keys support navigation, disabled actions and focus return", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 960 })
  await page.goto("/components/context-menu")
  const row = inspection(page)
  await row.scrollIntoViewIfNeeded()
  await row.press("Shift+F10")
  await expect(pin(page)).toBeFocused()
  const box = await settledBox(actions(page))
  const anchor = (await row.boundingBox())!
  expect(Math.abs(box.x - anchor.x - anchor.width / 2 - 2)).toBeLessThan(1)
  expect(Math.abs(box.y - anchor.y - anchor.height)).toBeLessThan(1)

  await page.keyboard.press("Space")
  await expect(pin(page)).toBeChecked()
  await expect(pin(page)).toHaveCSS("outline-style", "solid")
  await expect(pin(page)).toHaveCSS("outline-color", "rgb(252, 210, 24)")

  const reviewed = actions(page).getByRole("menuitemradio", { name: "Reviewed", exact: true })
  const download = actions(page).getByRole("menuitem", { name: /Download original/ })
  await expect(download).toBeDisabled()
  await page.keyboard.press("End")
  await expect(reviewed).toBeFocused()
  const disabledBox = (await download.boundingBox())!
  await page.mouse.click(disabledBox.x + disabledBox.width / 2, disabledBox.y + disabledBox.height / 2)
  await expect(actions(page)).toBeVisible()

  await page.keyboard.press("Escape")
  await expect(row).toBeFocused()
  await row.press("ContextMenu")
  await expect(pin(page)).toBeFocused()
  await expect(pin(page)).toBeChecked()
  await page.keyboard.press("Escape")
  await expect(row).toBeFocused()

  await page.keyboard.press("Tab")
  await expect(correspondence(page)).toBeFocused()
})

test("narrow dark RTL keeps collision placement, selection, layout and focus with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/components/context-menu")
  await page.getByRole("button", { name: "Dark mode", exact: true }).click()
  await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  const row = inspection(page)
  await row.scrollIntoViewIfNeeded()
  await page.evaluate(() => document.fonts.ready)
  const before = await layout(page)

  const anchor = (await row.boundingBox())!
  await row.click({ button: "right", position: { x: anchor.width - 10, y: 16 } })
  await expect(actions(page)).toHaveAttribute("data-side", "left")
  await expect.poll(async () => {
    const box = (await actions(page).boundingBox())!
    return Math.abs(box.x + box.width - (anchor.x + anchor.width - 12))
  }).toBeLessThan(1)
  await expect(actions(page)).toHaveCSS("direction", "rtl")
  await expect(actions(page)).toHaveCSS("transition-property", "none")
  await page.keyboard.press("Escape")
  await expect(page.locator('[data-slot="context-menu-content"]')).toHaveCount(0)

  await row.press("Shift+F10")
  await expect(pin(page)).toBeFocused()
  await page.keyboard.press("ArrowDown")
  const needsReview = actions(page).getByRole("menuitemradio", { name: "Needs review" })
  await expect(needsReview).toBeFocused()
  await expect(needsReview).toBeChecked()
  await expect.poll(async () => {
    const box = (await actions(page).boundingBox())!
    return Math.min(box.x, 320 - box.x - box.width, box.y, 780 - box.y - box.height)
  }).toBeGreaterThanOrEqual(11)
  const indicator = (await needsReview.locator("svg").boundingBox())!
  const option = (await needsReview.boundingBox())!
  expect(indicator.x - option.x).toBeLessThan(12)
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([])

  await page.keyboard.press("ArrowDown")
  const followUp = actions(page).getByRole("menuitemradio", { name: "Follow-up required" })
  await expect(followUp).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(actions(page)).toHaveCount(0)
  await expect(row).toBeFocused()
  await expect(row).toHaveAccessibleDescription(/Follow-up required/)
  await expect(correspondence(page)).toHaveAccessibleDescription(/Needs review/)
  await expect(preview(page).getByRole("status")).toHaveText("Site inspection report. Follow-up required.")
  await expectStable(page, before)

  await row.press("ContextMenu")
  await expect(pin(page)).toBeFocused()
  await expect(followUp).toBeChecked()
  await page.keyboard.press("Escape")
  await expect(row).toBeFocused()
})
