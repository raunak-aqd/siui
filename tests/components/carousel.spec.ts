import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

import { directionCookie, modeCookie } from "../../components/guide/navigation"

function parts(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" })
  const carousel = preview.getByRole("region", { name: "Harbor Point lease dispute" })

  return {
    carousel,
    viewport: carousel.locator('[data-slot="carousel-content"]'),
    previous: carousel.getByRole("button", { name: "Previous page" }),
    next: carousel.getByRole("button", { name: "Next page" }),
    position: carousel.getByRole("status"),
    adjacent: page.getByRole("navigation", { name: "Adjacent components" }),
  }
}

function bounds(locators: Locator[]) {
  return Promise.all(locators.map((locator) => locator.evaluate((element) => {
    const rect = element.getBoundingClientRect()
    return [rect.left + scrollX, rect.top + scrollY, rect.width, rect.height]
  })))
}

test("pages by keyboard, keeps focus at the ends, and preserves neighboring geometry through motion", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/carousel")

  const { carousel, viewport, previous, next, position, adjacent } = parts(page)
  await expect(position).toHaveText("Page 1 of 3, Lease notice clause")
  await expect(carousel.getByRole("group")).toHaveCount(1)
  await expect(carousel.getByRole("article")).toHaveCSS("animation-name", "none")
  await expect(previous).toBeDisabled()
  await page.evaluate(() => document.fonts.ready)

  await previous.focus()
  await page.keyboard.press("Tab")
  await expect(next).toBeFocused()
  await expect(next).toHaveCSS("outline-width", "2px")
  const landmarks = [viewport, previous, position, next, adjacent]
  const before = await bounds(landmarks)

  // Hold a real entrance at its midpoint to compare geometry before reversing it.
  await carousel.evaluate((element) => {
    element.addEventListener("animationstart", (event) => {
      if (!(event.target instanceof HTMLElement)) return
      const animation = event.target.getAnimations()[0]
      animation.pause()
      animation.currentTime = 110
    }, { once: true })
  })
  await page.keyboard.press("Enter")
  await expect(position).toHaveText("Page 2 of 3, Courier proof of delivery")
  const incoming = carousel.getByRole("article")
  await expect(incoming).toHaveCSS("animation-duration", "0.22s")
  await expect(incoming).toHaveCSS("animation-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)")
  await expect.poll(() => incoming.evaluate((element) => element.getAnimations()[0]?.playState)).toBe("paused")
  const opacity = await incoming.evaluate((element) => Number(getComputedStyle(element).opacity))
  expect(opacity).toBeGreaterThan(0.84)
  expect(opacity).toBeLessThan(1)
  expect(await bounds(landmarks)).toEqual(before)

  await page.keyboard.press("ArrowLeft")
  await expect(position).toHaveText("Page 1 of 3, Lease notice clause")
  await expect(next).toBeFocused()
  await expect(carousel.getByRole("group")).toHaveCount(1)
  await expect(incoming).toHaveCSS("opacity", "1")
  expect(await bounds(landmarks)).toEqual(before)

  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("Space")
  await expect(position).toHaveText("Page 3 of 3, Tenant acknowledgement")
  await expect(next).toBeDisabled()
  await expect(next).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(position).toHaveText("Page 3 of 3, Tenant acknowledgement")
  await page.keyboard.press("Shift+Tab")
  await expect(previous).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(position).toHaveText("Page 2 of 3, Courier proof of delivery")
})

test("mirrors paging and keeps wrapped evidence readable at 320 px in dark RTL with reduced motion", async ({ baseURL, context, page }) => {
  await context.addCookies([
    { name: directionCookie, value: "rtl", url: baseURL },
    { name: modeCookie, value: "dark", url: baseURL },
  ])
  await page.setViewportSize({ width: 320, height: 900 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/components/carousel")

  const { carousel, viewport, previous, next, position, adjacent } = parts(page)
  await expect(carousel).toHaveCSS("direction", "rtl")
  await expect(previous.locator("svg")).toHaveCSS("rotate", "180deg")
  await expect(next.locator("svg")).toHaveCSS("rotate", "180deg")
  await page.evaluate(() => document.fonts.ready)
  const landmarks = [viewport, previous, position, next, adjacent]
  const before = await bounds(landmarks)
  expect(before[1][0]).toBeGreaterThan(before[2][0] + before[2][2])
  expect(before[2][0]).toBeGreaterThan(before[3][0] + before[3][2])

  await next.click()
  await expect(position).toHaveText("Page 2 of 3, Courier proof of delivery")
  await expect(next).toBeFocused()
  await page.keyboard.press("ArrowLeft")
  await expect(position).toHaveText("Page 3 of 3, Tenant acknowledgement")
  await expect(next).toBeDisabled()
  await expect(next).toBeFocused()

  const active = carousel.getByRole("group", { name: "Page 3 of 3" })
  await expect(carousel.getByRole("group")).toHaveCount(1)
  await expect(active.getByRole("article")).toHaveCSS("animation-name", "none")
  await expect(active.getByRole("article")).toHaveCSS("opacity", "1")
  const [frame, slide, excerpt] = await bounds([viewport, active, active.locator("blockquote")])
  expect(slide).toEqual(frame)
  expect(excerpt[0]).toBeGreaterThan(frame[0])
  expect(excerpt[0] + excerpt[2]).toBeLessThan(frame[0] + frame[2])
  expect(await bounds(landmarks)).toEqual(before)

  await page.keyboard.press("ArrowRight")
  await expect(position).toHaveText("Page 2 of 3, Courier proof of delivery")
  expect(await bounds(landmarks)).toEqual(before)

  const { violations } = await new AxeBuilder({ page })
    .include('section[aria-labelledby="live-preview"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(violations).toEqual([])
})
