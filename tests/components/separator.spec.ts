import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator } from "@playwright/test"

import { directionCookie, modeCookie } from "../../components/guide/navigation"

async function bounds(landmarks: Locator[]) {
  return Promise.all(landmarks.map((landmark) => landmark.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x + window.scrollX, y + window.scrollY, width, height]
  })))
}

async function separatorContrast(separator: Locator) {
  return separator.evaluate((element) => {
    function luminance(color: string) {
      const channels = color.match(/\d+/g)!.slice(0, 3).map((value) => {
        const channel = Number(value) / 255
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
      })
      return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
    }

    const line = luminance(getComputedStyle(element).backgroundColor)
    const surface = luminance(getComputedStyle(element.parentElement!).backgroundColor)
    return (Math.max(line, surface) + 0.05) / (Math.min(line, surface) + 0.05)
  })
}

for (const scenario of [
  { dir: "ltr", mode: "light", width: 1440, motion: "no-preference" },
  { dir: "rtl", mode: "dark", width: 320, motion: "reduce" },
] as const) {
  test(`groups matter details and preserves pin focus in ${scenario.mode} ${scenario.dir.toUpperCase()}`, async ({ baseURL, context, page }) => {
    await page.setViewportSize({ width: scenario.width, height: 900 })
    await page.emulateMedia({ reducedMotion: scenario.motion })
    await context.addCookies([
      { name: directionCookie, value: scenario.dir, url: baseURL! },
      { name: modeCookie, value: scenario.mode, url: baseURL! },
    ])
    await page.goto("/components/separator")
    await page.evaluate(() => document.fonts.ready)

    const preview = page.getByRole("region", { name: "Live preview" })
    const pin = preview.getByRole("button", { name: "Pin matter" })
    const status = preview.getByRole("status")
    const message = status.locator(":scope > :not([aria-hidden])")
    const horizontal = preview.getByRole("separator")
    const vertical = preview.locator('[data-slot="separator"][data-orientation="vertical"]')
    const owner = preview.getByText("Review owner", { exact: true })
    const deadline = preview.getByText("Signature deadline", { exact: true })
    const adjacent = page.getByRole("navigation", { name: "Adjacent components" })

    await expect(page.locator("html")).toHaveAttribute("dir", scenario.dir)
    await expect(horizontal).toHaveAttribute("data-orientation", "horizontal")
    await expect(horizontal).toHaveCSS("height", "1px")
    expect(await separatorContrast(horizontal)).toBeGreaterThanOrEqual(3)
    await expect(vertical).toHaveAttribute("role", "none")
    await expect(vertical).not.toHaveAttribute("aria-orientation")
    await expect(vertical).toHaveCSS("width", "1px")
    await expect(pin).toHaveAttribute("aria-pressed", "false")
    await expect(message).toHaveText("This matter is in the standard review queue.")
    await expect(message).toHaveCSS("animation-name", "none")

    const [[ownerX], [dividerX, , , dividerHeight], [deadlineX]] = await bounds([owner, vertical, deadline])
    expect(dividerHeight).toBeGreaterThan(20)
    expect(scenario.dir === "ltr" ? ownerX < dividerX && dividerX < deadlineX : deadlineX < dividerX && dividerX < ownerX).toBe(true)

    await page.getByRole("link", { name: "All components" }).focus()
    await page.keyboard.press("Tab")
    await expect(pin).toBeFocused()
    await expect(pin).not.toHaveCSS("box-shadow", "none")
    await page.keyboard.press("Tab")
    await expect(adjacent.getByRole("link").first()).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await expect(pin).toBeFocused()

    const landmarks = [pin, status, horizontal, vertical, adjacent]
    const initial = await bounds(landmarks)
    const scrollY = await page.evaluate(() => window.scrollY)
    if (scenario.motion === "no-preference") {
      await status.evaluate((element) => {
        element.addEventListener("animationstart", ({ target }) => {
          if (!(target instanceof HTMLElement)) return
          const [animation] = target.getAnimations()
          animation.pause()
          animation.currentTime = 55
        }, { once: true })
      })
    } else {
      await expect(page.locator("html")).toHaveClass(/\bdark\b/)
      expect(await message.locator("bdi").evaluate((element) => element.getClientRects().length)).toBeGreaterThan(1)
    }

    await page.keyboard.press("Space")
    await expect(pin).toBeFocused()
    await expect(pin).toHaveAttribute("aria-pressed", "true")
    await expect(status).toMatchAriaSnapshot(`- status: Pinned to the top of your review queue.`)

    if (scenario.motion === "no-preference") {
      await expect(message).toHaveCSS("animation-duration", "0.22s")
      await expect(message).toHaveCSS("animation-timing-function", /cubic-bezier/)
      await expect.poll(async () => Number(await message.evaluate((element) => getComputedStyle(element).opacity))).toBeLessThan(1)
    } else {
      await expect(message).toHaveCSS("animation-name", "none")
      await expect(message).toHaveCSS("opacity", "1")
    }
    expect(await bounds(landmarks)).toEqual(initial)
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollY)

    await page.keyboard.press("Enter")
    await expect(pin).toBeFocused()
    await expect(pin).toHaveAttribute("aria-pressed", "false")
    await expect(status).toMatchAriaSnapshot(`- status: This matter is in the standard review queue.`)
    await expect(message).toHaveCSS("translate", "none")
    expect(await bounds(landmarks)).toEqual(initial)

    if (scenario.dir === "rtl") {
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(scenario.width)
      const axe = await new AxeBuilder({ page }).include('[aria-labelledby="live-preview"]')
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
      expect(axe.violations).toEqual([])

      await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" })
      await expect(horizontal).toHaveCSS("forced-color-adjust", "none")
      await expect(horizontal).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
    }
  })
}
