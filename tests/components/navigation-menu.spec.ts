import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

import { directionCookie, modeCookie } from "../../components/guide/navigation"

const preview = (page: Page) => page.getByRole("region", { name: "Live preview" })
const navigation = (page: Page) => preview(page).getByRole("navigation", { name: "Matter navigation" })
const review = (page: Page) => navigation(page).getByRole("button", { name: "Review views" })
const overview = (page: Page) => navigation(page).getByRole("link", { name: "Overview", exact: true })
const panel = (page: Page) => navigation(page).locator('[data-slot="navigation-menu-content"]')

async function openSpecimen(page: Page, rtl = false) {
  await page.setViewportSize({ width: rtl ? 320 : 1280, height: 900 })
  await page.emulateMedia({ reducedMotion: rtl ? "reduce" : "no-preference" })
  await page.context().addCookies([
    { name: directionCookie, value: rtl ? "rtl" : "ltr", domain: "127.0.0.1", path: "/" },
    { name: modeCookie, value: rtl ? "dark" : "light", domain: "127.0.0.1", path: "/" },
  ])
  await page.goto("/components/navigation-menu")
  await expect(review(page)).toBeVisible()
  await preview(page).scrollIntoViewIfNeeded()
  await page.evaluate(() => document.fonts.ready)
}

function landmarks(page: Page) {
  return Promise.all([
    review(page),
    overview(page),
    preview(page).getByRole("heading", { name: "Matter overview" }),
    page.getByRole("navigation", { name: "Adjacent components" }),
  ].map((locator) => locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x, y, width, height, window.scrollY]
  })))
}

async function expectAnchored(page: Page, rtl = false) {
  const trigger = (await review(page).boundingBox())!
  const surface = (await panel(page).boundingBox())!
  const start = (box: typeof trigger) => rtl ? box.x + box.width : box.x
  expect(Math.abs(start(surface) - start(trigger))).toBeLessThan(1)
  expect(Math.abs(surface.y - trigger.y - trigger.height - 6)).toBeLessThan(1)
  expect(surface.x).toBeGreaterThanOrEqual(0)
  expect(surface.x + surface.width).toBeLessThanOrEqual(page.viewportSize()!.width)
}

test("keyboard reaches real destinations, exposes current location and restores focus on Escape", async ({ page }) => {
  await openSpecimen(page)
  const trigger = review(page)
  const issues = panel(page).getByRole("link", { name: "Open issues" })
  const drafts = panel(page).getByRole("link", { name: "Drafts and redlines" })

  await page.getByRole("link", { name: "All components" }).focus()
  await page.keyboard.press("Tab")
  await expect(trigger).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(overview(page)).toBeFocused()
  await page.keyboard.press("ArrowLeft")
  await expect(trigger).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(trigger).toHaveAttribute("aria-expanded", "true")
  await page.keyboard.press("ArrowDown")
  await expect(issues).toBeFocused()
  await expect(issues).toHaveCSS("outline-style", "solid")
  await expect(issues).toHaveCSS("outline-width", "2px")
  await expect(issues).toHaveAccessibleName("Open issues Clauses awaiting a decision")
  await page.keyboard.press("Tab")
  await expect(drafts).toBeFocused()
  await page.keyboard.press("End")
  const approvals = panel(page).getByRole("link", { name: "Approval history" })
  await expect(approvals).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(overview(page)).toBeFocused()
  await page.keyboard.press("Shift+Tab")
  await expect(approvals).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAttribute("aria-expanded", "false")
  await expect(issues).toHaveCount(0)

  // Reopen while the earlier dismissal can still be settling.
  await page.keyboard.press("Space")
  await page.keyboard.press("Tab")
  await expect(issues).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await expect(drafts).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/#harborline-drafts$/)
  await expect(preview(page).getByRole("heading", { name: "Drafts and redlines" })).toBeFocused()
  await expect(trigger).toHaveAttribute("aria-expanded", "false")

  await trigger.focus()
  await page.keyboard.press("Enter")
  await expect(drafts).toHaveAttribute("aria-current", "location")
  await page.keyboard.press("Escape")
  await overview(page).focus()
  await page.keyboard.press("Enter")
  await expect(preview(page).getByRole("heading", { name: "Matter overview" })).toBeFocused()
  await expect(overview(page)).toHaveAttribute("aria-current", "location")
})

test("pointer opening animates from the trigger with steady neighbors", async ({ page }) => {
  await openSpecimen(page)
  const before = await landmarks(page)
  await review(page).click()
  await expect(review(page)).toHaveAttribute("aria-expanded", "true")
  const surface = panel(page)
  const entry = await surface.evaluate((element) => {
    const style = getComputedStyle(element)
    const fade = element.getAnimations().find(
      (animation) => animation instanceof CSSTransition && animation.transitionProperty === "opacity",
    )
    if (fade) {
      fade.pause()
      fade.currentTime = 80
    }
    return { duration: style.transitionDuration, opacity: Number(style.opacity), translate: style.translate }
  })
  expect(entry.duration).toBe("0.18s")
  expect(entry.opacity).toBeGreaterThan(0)
  expect(entry.opacity).toBeLessThan(1)
  expect(entry.translate).not.toBe("none")
  expect(await landmarks(page)).toEqual(before)

  await surface.evaluate((element) => {
    element.getAnimations().forEach((animation) => animation.finish())
  })
  await expectAnchored(page)
  expect(await landmarks(page)).toEqual(before)

  await page.keyboard.press("Escape")
  await expect(surface).toHaveAttribute("data-state", "closed")
  await expect(surface).toHaveCSS("interactivity", "inert")
  await expect(surface).toHaveCSS("animation-duration", "0.14s")
  await expect(surface).toHaveCSS("animation-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)")
  await expect(surface).toHaveCount(0)
  expect(await landmarks(page)).toEqual(before)
})

test("dark 320 px RTL mirrors keyboard movement and opens in place with reduced motion", async ({ page }) => {
  await openSpecimen(page, true)
  await expect(page.locator("html")).toHaveClass(/\bdark\b/)
  await expect(navigation(page)).toHaveCSS("direction", "rtl")
  const before = await landmarks(page)
  const trigger = review(page)
  await trigger.focus()
  await page.keyboard.press("ArrowLeft")
  await expect(overview(page)).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(trigger).toBeFocused()
  await page.keyboard.press("Space")
  await expect(trigger).toHaveAttribute("aria-expanded", "true")
  await expect(panel(page)).toHaveCSS("opacity", "1")
  await expect(panel(page)).toHaveCSS("translate", "none")
  await expectAnchored(page, true)
  expect(await landmarks(page)).toEqual(before)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await page.keyboard.press("ArrowDown")
  const issues = panel(page).getByRole("link", { name: "Open issues" })
  await expect(issues).toBeFocused()
  await expect(issues.locator("svg").last()).toHaveCSS("rotate", "180deg")
  await expect(issues).toHaveCSS("outline-style", "solid")
  const axe = await new AxeBuilder({ page })
    .include('[aria-labelledby="live-preview"]')
    // Radix briefly routes Tab through this empty focus proxy. The keyboard check exercises both directions.
    .exclude('[data-slot="navigation-menu-trigger"] + span[aria-hidden="true"][tabindex="0"]:empty')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(axe.violations).toEqual([])
  await page.keyboard.press("Escape")
  await expect(trigger).toBeFocused()
  await expect(panel(page)).toHaveCount(0)
  expect(await landmarks(page)).toEqual(before)
})
