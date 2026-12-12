import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Locator } from "@playwright/test"

function scrollPosition(viewport: Locator) {
  return viewport.evaluate((element) => ({
    top: element.scrollTop,
    remaining: element.scrollHeight - element.clientHeight - element.scrollTop,
  }))
}

function geometry(...landmarks: Locator[]) {
  return Promise.all(landmarks.map((locator) => locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return { x: x + window.scrollX, y: y + window.scrollY, width, height }
  })))
}

for (const narrow of [false, true]) {
  test(`keeps the reader's place and follows new replies at the live edge in ${narrow ? "narrow dark RTL with reduced motion" : "desktop light LTR"}`, async ({ page, context, baseURL }) => {
    const width = narrow ? 320 : 1280
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: narrow ? "reduce" : "no-preference" })
    await context.addCookies([
      { name: "siui-mode", value: narrow ? "dark" : "light", url: baseURL! },
      { name: "siui-direction", value: narrow ? "rtl" : "ltr", url: baseURL! },
    ])
    await page.goto("/components/message-scroller")

    const preview = page.getByRole("region", { name: "Live preview" })
    const heading = preview.getByRole("heading", { name: "Harbor Point escrow release" })
    const viewport = preview.getByRole("region", { name: "Harbor Point closing conversation" })
    const log = viewport.getByRole("log")
    const first = log.getByRole("article").first()
    const jump = preview.getByRole("button", { name: "Jump to latest" })
    const jumpSlot = preview.locator('[data-slot="message-scroller-button"]')
    const simulate = preview.getByRole("button", { name: "Simulate update" })
    const adjacent = page.getByRole("navigation", { name: "Adjacent components" })
    await page.evaluate(() => document.fonts.ready)

    await expect(page.locator("html")).toHaveClass(narrow ? /\bdark\b/ : /\blight\b/)
    await expect(viewport).toHaveCSS("direction", narrow ? "rtl" : "ltr")
    await expect(log).toHaveAttribute("aria-relevant", "additions")
    await expect(log.getByRole("article")).toHaveCount(5)
    await expect(jumpSlot).toHaveCSS("transition-property", narrow ? "none" : "background-color, color, opacity")
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    expect(await viewport.evaluate((element) => element.scrollWidth)).toBe(await viewport.evaluate((element) => element.clientWidth))

    if (narrow) {
      const [name, avatar] = await geometry(first.getByText("Maya Chen"), first.getByText("MC", { exact: true }))
      expect(name.x + name.width).toBeLessThan(avatar.x)
      await expect(first.getByText("09:12")).toHaveCSS("direction", "ltr")
      expect((await new AxeBuilder({ page }).include("#live-preview + div").analyze()).violations).toEqual([])
    }

    await viewport.focus()
    await page.keyboard.press("End")
    await expect(viewport).toHaveCSS("outline-style", "solid")
    await expect(viewport).toHaveCSS("outline-offset", "-2px")
    await expect.poll(async () => (await scrollPosition(viewport)).remaining).toBeLessThanOrEqual(1)
    await expect(jumpSlot).toHaveAttribute("inert", "")
    await page.keyboard.press("Tab")
    await expect(simulate).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await expect(viewport).toBeFocused()
    await page.keyboard.press("Home")
    await expect.poll(async () => (await scrollPosition(viewport)).top).toBe(0)
    await expect(first).toBeInViewport()
    await expect(viewport).toHaveCSS("mask-image", "none")
    const settled = await viewport.evaluateHandle((element) => ({
      ready: new Promise<void>((resolve) => element.addEventListener("scrollend", () => resolve(), { once: true })),
    }))
    await page.keyboard.press("ArrowDown")
    await expect.poll(async () => (await scrollPosition(viewport)).top).toBeGreaterThan(0)
    await settled.evaluate(({ ready }) => ready)
    await settled.dispose()
    await expect(jump).toHaveAttribute("data-active", "true")
    await page.keyboard.press("Tab")
    await expect(jump).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(simulate).toBeFocused()

    const landmarks = [heading, viewport, jumpSlot, simulate, adjacent]
    const before = await geometry(...landmarks)
    const readingPosition = await scrollPosition(viewport)
    const [readingRow] = await geometry(first)
    await page.keyboard.press("Enter")
    const callback = log.getByText(/Callback complete/)
    await expect(callback).toBeAttached()
    await expect(callback).not.toBeInViewport()
    await expect(simulate).toBeFocused()
    expect((await scrollPosition(viewport)).top).toBe(readingPosition.top)
    expect(await geometry(first)).toEqual([readingRow])
    expect(await geometry(...landmarks)).toEqual(before)

    await page.keyboard.press("Shift+Tab")
    await expect(jump).toBeFocused()
    await page.keyboard.press("Space")
    await expect(viewport).toBeFocused()
    expect((await scrollPosition(viewport)).remaining).toBeLessThanOrEqual(1)
    await expect(callback).toBeInViewport()
    await expect(jumpSlot).toHaveAttribute("inert", "")
    await page.keyboard.press("Tab")
    await expect(simulate).toBeFocused()

    const animation = narrow ? null : await log.evaluateHandle((element) => ({
      ready: new Promise<Animation>((resolve) => {
        element.addEventListener("animationstart", (event) => {
          const animation = (event.target as HTMLElement).getAnimations()[0]
          animation.pause()
          animation.currentTime = 110
          resolve(animation)
        }, { once: true })
      }),
    }))
    await page.keyboard.press("Enter")
    const approval = log.getByRole("article").filter({ hasText: "Release approved" })
    await expect(approval).toBeInViewport()
    await expect(simulate).toBeDisabled()
    await expect(simulate).toBeFocused()
    await expect.poll(async () => (await scrollPosition(viewport)).remaining).toBeLessThanOrEqual(1)

    if (animation) {
      const midpoint = await animation.evaluate(async ({ ready }) => {
        const animation = await ready
        const effect = animation.effect as KeyframeEffect
        return {
          duration: effect.getTiming().duration,
          timing: getComputedStyle(effect.target!).animationTimingFunction,
          progress: effect.getComputedTiming().progress,
        }
      })
      expect(midpoint.duration).toBe(220)
      expect(midpoint.timing).toContain("cubic-bezier")
      expect(midpoint.progress).toBe(0.5)
      expect(await geometry(...landmarks)).toEqual(before)
      await animation.evaluate(async ({ ready }) => (await ready).finish())
      await animation.dispose()
    } else {
      await expect(approval).toHaveCSS("animation-name", "none")
      await expect(jumpSlot).toHaveCSS("opacity", "0")
    }

    expect(await geometry(...landmarks)).toEqual(before)
    await expect(log.getByRole("article")).toHaveCount(7)
  })
}
