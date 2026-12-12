import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

const preview = (page: Page) => page.getByRole("region", { name: "Live preview" })
const reviewer = (page: Page) => preview(page).getByRole("link", { name: "Maya Haddad" })
const brief = (page: Page) => preview(page).getByRole("link", { name: "Open review brief" })
const adjacent = (page: Page) => page.getByRole("navigation", { name: "Adjacent components" })
const cardSelector = '[data-slot="hover-card-content"]'
const card = (page: Page) => page.locator(cardSelector)

function layout(page: Page) {
  return Promise.all([
    reviewer(page),
    brief(page),
    preview(page).getByRole("region", { name: "Maya Haddad" }),
    adjacent(page),
  ].map((locator) => locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x, y, width, height, window.scrollX, window.scrollY]
  })))
}

test("pointer intent opens an anchored preview and keeps neighboring controls steady", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/hover-card")
  const trigger = reviewer(page)
  const popup = card(page)
  await page.evaluate(() => document.fonts.ready)
  await trigger.scrollIntoViewIfNeeded()
  const before = await layout(page)
  await expect(popup).toHaveCount(0)

  await trigger.hover()
  await page.mouse.move(0, 0)
  await expect(trigger).toHaveAttribute("data-state", "closed")

  await trigger.hover()
  await page.waitForFunction((selector) => {
    const element = document.querySelector(selector)
    if (!element) return false
    const { opacity, translate } = getComputedStyle(element)
    return Number(opacity) > 0 && Number(opacity) < 1 && Number.parseFloat(translate.split(" ")[1]) < 0
  }, cardSelector)
  await expect(popup).toHaveCSS("transition-duration", "0.18s")
  await expect(popup).toHaveCSS("transition-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)")
  await expect(popup).toHaveCSS("will-change", "transform, opacity")
  // Grow from the trigger: the surface scales around Radix's transform origin.
  expect(await popup.evaluate((node) => {
    const style = getComputedStyle(node)
    return [style.transformOrigin, style.getPropertyValue("--radix-hover-card-content-transform-origin").trim()]
  })).toEqual([expect.stringMatching(/^\d/), expect.stringMatching(/\S/)])
  await expect(popup.getByText("Cross-border transfers and subprocessor terms")).toBeVisible()
  expect(await layout(page)).toEqual(before)

  await expect(popup).toHaveCSS("opacity", "1")
  await expect(popup).toHaveAttribute("data-side", "bottom")
  const anchor = (await trigger.boundingBox())!
  const surface = (await popup.boundingBox())!
  expect(Math.abs(surface.x - anchor.x)).toBeLessThan(1)
  expect(Math.abs(surface.y - anchor.y - anchor.height - 8)).toBeLessThan(1)

  await popup.hover()
  await expect(popup).toHaveAttribute("data-state", "open")
  await trigger.hover()
  await expect(popup).toHaveAttribute("data-state", "open")
  await page.mouse.move(0, 0)
  await expect(popup).toHaveAttribute("data-state", "closed")
  await expect(popup).toHaveCSS("pointer-events", "none")
  await expect(popup).toHaveCount(0)
  expect(await layout(page)).toEqual(before)
})

test("Tab previews without moving focus and Enter reaches the underlying information", async ({ page }) => {
  await page.goto("/components/hover-card")
  const trigger = reviewer(page)
  const popup = card(page)
  await brief(page).focus()
  await page.keyboard.press("Tab")
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveCSS("outline-style", "solid")
  await expect(popup).toBeVisible()
  await expect(popup).toHaveAttribute("aria-hidden", "true")

  await page.keyboard.press("Escape")
  await expect(trigger).toBeFocused()
  await expect(popup).toHaveCount(0)
  await page.keyboard.press("Tab")
  await expect(adjacent(page).getByRole("link").first()).toBeFocused()
  await page.keyboard.press("Shift+Tab")
  await expect(popup).toBeVisible()

  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/#reviewer-profile$/)
  await expect(preview(page).getByRole("heading", { name: "Maya Haddad" })).toBeFocused()
  await expect(preview(page).getByRole("region", { name: "Maya Haddad" })).toContainText("Cross-border transfers and subprocessor terms")
  await expect(popup).toHaveCount(0)

  await brief(page).press("Enter")
  await expect(page).toHaveURL(/#review-brief$/)
  await expect(preview(page).getByRole("heading", { name: "Review brief" })).toBeFocused()
})

test("narrow dark RTL flips the preview within the viewport and settles immediately", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 500 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/components/hover-card")
  await page.getByRole("button", { name: "Dark mode", exact: true }).click()
  await page.getByRole("button", { name: /^Right-to-left layout/ }).click()
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  const trigger = reviewer(page)
  await page.evaluate(() => document.fonts.ready)
  await trigger.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().bottom - 472))
  const before = await layout(page)

  await trigger.hover()
  const popup = card(page)
  await expect(popup).toHaveAttribute("data-side", "top")
  await expect(popup).toHaveCSS("direction", "rtl")
  await expect(popup).toHaveCSS("opacity", "1")
  await expect(popup).toHaveCSS("translate", "none")
  await expect(popup).toHaveCSS("transition-property", "none")
  const anchor = (await trigger.boundingBox())!
  const surface = (await popup.boundingBox())!
  expect(Math.abs(surface.y + surface.height - anchor.y + 8)).toBeLessThan(1)
  expect(surface.x).toBeGreaterThanOrEqual(11)
  expect(surface.x + surface.width).toBeLessThanOrEqual(309)
  expect(surface.width).toBeLessThan(320)
  expect(await layout(page)).toEqual(before)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([])

  await page.keyboard.press("Escape")
  await expect(popup).toHaveCount(0)
  expect(await layout(page)).toEqual(before)
})

test.describe("touch", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 800 } })

  test("a tap follows the reviewer link directly", async ({ page }) => {
    await page.goto("/components/hover-card")
    await reviewer(page).tap()
    await expect(page).toHaveURL(/#reviewer-profile$/)
    await expect(preview(page).getByRole("heading", { name: "Maya Haddad" })).toBeFocused()
    await expect(card(page)).toHaveCount(0)
  })
})
