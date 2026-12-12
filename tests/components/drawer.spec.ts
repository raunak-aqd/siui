import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

function filingPacket(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview", includeHidden: true })
  const trigger = preview.getByRole("button", { name: "Review filing packet", includeHidden: true })
  const adjacent = page.getByRole("navigation", { name: "Adjacent components", includeHidden: true })
  const drawer = page.getByRole("dialog", { name: "Review filing packet" })
  const surface = page.locator('[data-slot="drawer-content"]')
  const overlay = page.locator('[data-slot="drawer-overlay"]')
  const close = drawer.getByRole("button", { name: "Close", exact: true })
  const documents = drawer.getByRole("region", { name: "Packet documents" })
  const status = drawer.getByRole("status")
  return { preview, trigger, adjacent, drawer, surface, overlay, close, documents, status }
}

async function bounds(locator: Locator) {
  return locator.evaluate((node) => node.getBoundingClientRect().toJSON())
}

test("contains keyboard focus, scrolls the packet and keeps the workspace steady", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 480 })
  await page.goto("/components/drawer")
  const { trigger, adjacent, drawer, surface, overlay, close, documents } = filingPacket(page)
  await page.evaluate(() => document.fonts.ready)
  await trigger.focus()
  const triggerBounds = await bounds(trigger)
  const adjacentBounds = await bounds(adjacent)
  const scroll = await page.evaluate(() => window.scrollY)

  await page.keyboard.press("Enter")
  await expect(drawer).toHaveAccessibleDescription("Verify each version before filing.")
  await expect(trigger).toHaveAttribute("aria-expanded", "true")
  await expect(surface).toHaveCSS("animation-duration", "0.24s")
  await expect(overlay).toHaveCSS("animation-duration", "0.24s")
  await expect(close).toBeFocused()
  await expect(close).toHaveCSS("outline-style", "solid")
  expect(await bounds(trigger)).toEqual(triggerBounds)
  expect(await bounds(adjacent)).toEqual(adjacentBounds)
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll)

  const action = drawer.getByRole("button", { name: "Mark reviewed" })
  await page.keyboard.press("Shift+Tab")
  await expect(action).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(close).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(documents).toBeFocused()
  await expect(documents).toHaveCSS("outline-style", "solid")
  await page.keyboard.press("End")
  await expect.poll(() => documents.evaluate((node) => node.scrollTop)).toBeGreaterThan(0)
  await expect(action).toBeInViewport()
  expect((await new AxeBuilder({ page }).include('[data-slot="drawer-content"]').analyze()).violations).toEqual([])

  await page.addStyleTag({ content: '[data-slot="drawer-content"][data-state="closed"] { animation-play-state: paused; }' })
  await page.keyboard.press("Escape")
  await expect(surface).toHaveCSS("animation-duration", "0.18s")
  await expect(surface).toHaveAttribute("inert", "")
  await trigger.evaluate((node) => node.focus())
  await expect(trigger).not.toBeFocused()
  await surface.evaluate((node) => node.getAnimations().forEach((animation) => animation.finish()))
  await expect(surface).toHaveCount(0)
  await expect(overlay).toHaveCount(0)
  await expect(trigger).toBeFocused()
  expect(await bounds(trigger)).toEqual(triggerBounds)
  expect(await bounds(adjacent)).toEqual(adjacentBounds)
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll)
})

test("records and reverses a review in place, with stable actions and saved state on reopen", async ({ page }) => {
  await page.goto("/components/drawer")
  const { preview, trigger, adjacent, drawer, surface, overlay, close, documents, status } = filingPacket(page)
  await page.evaluate(() => document.fonts.ready)
  const adjacentBounds = await bounds(adjacent)
  await trigger.click()
  await surface.evaluate((node) => Promise.all(node.getAnimations().map((animation) => animation.finished)))
  const action = drawer.getByRole("button", { name: /^(Mark reviewed|Undo review)$/ })
  const landmarks = [action, close, documents, adjacent]
  const restingBounds = await Promise.all(landmarks.map(bounds))
  const feedback = await status.evaluateHandle((region) => ({
    midpoint: new Promise<number>((resolve) => {
      function sample(event: Event) {
        if (!(event instanceof TransitionEvent) || event.propertyName !== "opacity") return
        const node = event.target
        if (!(node instanceof HTMLElement) || node.dataset.active !== "true") return
        const transition = node.getAnimations().find((animation) =>
          animation instanceof CSSTransition && animation.transitionProperty === "opacity"
        )
        if (!transition) return
        region.removeEventListener("transitionrun", sample)
        transition.pause()
        transition.currentTime = Number(transition.effect!.getTiming().duration) / 2
        resolve(Number(getComputedStyle(node).opacity))
      }
      region.addEventListener("transitionrun", sample)
    }),
  }))

  await action.focus()
  await page.keyboard.press("Space")
  await expect(action).toHaveAccessibleName("Undo review")
  await expect(action).toBeFocused()
  const recorded = status.locator('[data-active="true"]')
  await expect(recorded).toHaveText("Review recorded")
  await expect(recorded).not.toHaveAttribute("aria-hidden")
  const opacityDuringFeedback = await feedback.evaluate(({ midpoint }) => midpoint)
  await feedback.dispose()
  expect(opacityDuringFeedback).toBeGreaterThan(0)
  expect(opacityDuringFeedback).toBeLessThan(1)
  expect(await Promise.all(landmarks.map(bounds))).toEqual(restingBounds)

  await page.keyboard.press("Enter")
  await expect(recorded).toHaveText("Needs review")
  await expect(recorded).toHaveCSS("opacity", "1")
  expect(await Promise.all(landmarks.map(bounds))).toEqual(restingBounds)

  await action.click()
  await close.click()
  await expect(trigger).toBeFocused()
  await expect(preview.locator('[data-active="true"]')).toHaveText("Review recorded")
  expect(await bounds(adjacent)).toEqual(adjacentBounds)

  await page.keyboard.press("Space")
  await expect(recorded).toHaveText("Review recorded")
  await overlay.click({ position: { x: 8, y: 8 } })
  await expect(trigger).toBeFocused()
})

test("settles an incomplete drag with an eased release", async ({ page }) => {
  await page.goto("/components/drawer")
  const { trigger, surface, overlay } = filingPacket(page)
  await trigger.click()
  const openedAt = Date.now()
  await surface.evaluate((node) => Promise.all(node.getAnimations().map((animation) => animation.finished)))
  const handle = await bounds(surface.locator('[data-slot="drawer-handle"]'))
  const start = await bounds(surface)
  const x = handle.left + handle.width / 2
  const y = handle.top + handle.height / 2
  // Vaul suppresses drag detection for the first 500 ms after opening.
  await expect.poll(() => Date.now() - openedAt).toBeGreaterThan(550)
  await page.mouse.move(x, y)
  await page.mouse.down()
  const startedDragging = Date.now()
  await page.mouse.move(x, y + 35, { steps: 4 })
  await expect.poll(async () => (await bounds(surface)).top).toBeGreaterThan(start.top)
  // Stay below Vaul's velocity and distance thresholds for dismissal.
  await expect.poll(() => Date.now() - startedDragging).toBeGreaterThan(100)
  await page.mouse.up()

  await expect(surface).toHaveCSS("transition-duration", "0.28s")
  await expect(overlay).toHaveCSS("transition-duration", "0.28s")
  await expect(surface).toHaveCSS("transition-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)")
  await expect(surface).toHaveAttribute("data-state", "open")
  await expect.poll(() => surface.evaluate((node) => getComputedStyle(node).transform)).toBe("matrix(1, 0, 0, 1, 0, 0)")
})

test.describe("touch viewport", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 390 } })

  test("fits dark RTL with reduced motion and separates content scrolling from drag dismissal", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/components/drawer")
    await page.getByRole("button", { name: "Dark mode", exact: true }).click()
    await page.getByRole("button", { name: /^Right-to-left layout/ }).click()
    await expect(page.locator("html")).toHaveClass(/\bdark\b/)
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
    const { trigger, adjacent, drawer, surface, overlay, close, documents, status } = filingPacket(page)
    await page.evaluate(() => document.fonts.ready)
    await trigger.focus()
    const backgroundBounds = await Promise.all([trigger, adjacent].map(bounds))
    await page.keyboard.press("Enter")
    const openedAt = Date.now()
    await expect(close).toBeFocused()
    await expect(surface).toHaveCSS("direction", "rtl")
    await expect(surface).toHaveCSS("animation-name", "none")
    await expect(overlay).toHaveCSS("animation-name", "none")
    await expect(surface).toHaveCSS("transition-property", "none")
    const panelBounds = await bounds(surface)
    expect(panelBounds.left).toBe(0)
    expect(panelBounds.right).toBe(320)
    expect(panelBounds.bottom).toBe(390)
    expect((await bounds(close)).left).toBeLessThan(40)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

    const action = drawer.getByRole("button", { name: /^(Mark reviewed|Undo review)$/ })
    const footer = drawer.locator('[data-slot="drawer-footer"]')
    const footerBounds = await bounds(footer)
    await action.tap()
    const recorded = status.locator('[data-active="true"]')
    await expect(recorded).toHaveText("Review recorded")
    expect(await recorded.evaluate((node) => getComputedStyle(node).opacity)).toBe("1")
    await expect(recorded).toHaveCSS("transition-property", "none")
    expect(await bounds(footer)).toEqual(footerBounds)
    expect(await Promise.all([trigger, adjacent].map(bounds))).toEqual(backgroundBounds)

    const cdp = await page.context().newCDPSession(page)
    async function touch(type: "touchStart" | "touchMove" | "touchEnd", x: number, y: number) {
      await cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] })
    }

    const list = await bounds(documents)
    await touch("touchStart", 100, list.bottom - 24)
    for (const dy of [32, 60, 100]) await touch("touchMove", 100, list.bottom - 24 - dy)
    await touch("touchEnd", 100, list.top + 24)
    await expect.poll(() => documents.evaluate((node) => node.scrollTop)).toBeGreaterThan(0)
    expect(await bounds(surface)).toEqual(panelBounds)
    expect(await bounds(footer)).toEqual(footerBounds)

    const handle = await bounds(drawer.locator('[data-slot="drawer-handle"]'))
    const handleX = handle.left + handle.width / 2
    const handleY = handle.top + handle.height / 2
    // Vaul suppresses drag detection for the first 500 ms after opening.
    await expect.poll(() => Date.now() - openedAt).toBeGreaterThan(550)
    await touch("touchStart", handleX, handleY)
    await touch("touchMove", handleX, handleY + 27)
    await expect.poll(async () => (await bounds(surface)).top).toBeGreaterThan(panelBounds.top)
    for (const dy of [56, 90, 130]) await touch("touchMove", handleX, handleY + dy)
    await touch("touchEnd", handleX, handleY + 130)
    await expect(surface).toHaveCount(0)
    await expect(trigger).toBeFocused()
    expect(await Promise.all([trigger, adjacent].map(bounds))).toEqual(backgroundBounds)
    await cdp.detach()
  })
})
