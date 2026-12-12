import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Locator } from "@playwright/test"

import { directionCookie, modeCookie } from "../../components/guide/navigation"

function geometry(anchors: Locator[]) {
  return Promise.all(anchors.map((anchor) => anchor.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x + scrollX, y + scrollY, width, height]
  })))
}

for (const scenario of [
  { width: 1440, mode: "light", dir: "ltr", motion: "no-preference" },
  { width: 320, mode: "dark", dir: "rtl", motion: "reduce" },
] as const) {
  test(`selects a document view and keeps neighbors steady in ${scenario.mode} ${scenario.dir}`, async ({ page, context, baseURL }) => {
    await context.addCookies([
      { name: directionCookie, value: scenario.dir, url: baseURL! },
      { name: modeCookie, value: scenario.mode, url: baseURL! },
    ])
    await page.setViewportSize({ width: scenario.width, height: 900 })
    await page.emulateMedia({ reducedMotion: scenario.motion })
    await page.goto("/components/toggle-group")
    await expect(page.locator("html")).toHaveAttribute("dir", scenario.dir)
    await expect(page.locator("html")).toHaveClass(new RegExp(`\\b${scenario.mode}\\b`))
    await page.evaluate(() => document.fonts.ready.then(() => undefined))

    const preview = page.getByRole("region", { name: "Live preview" })
    const group = preview.getByRole("radiogroup", { name: "Document view" })
    const draft = group.getByRole("radio", { name: "Draft" })
    const redline = group.getByRole("radio", { name: "Redline" })
    const signed = group.getByRole("radio", { name: "Signed" })
    const excerpt = preview.getByRole("region", { name: "Security incident notice" })
    const removed = excerpt.locator("del")
    const added = excerpt.locator("ins")
    const note = preview.getByText("The signed copy appears after both parties sign.")
    const neighbors = page.getByRole("navigation", { name: "Adjacent components" })
    const anchors = [draft, redline, signed, excerpt, note, neighbors]
    const original = await geometry(anchors)

    async function expectSteady(before = original) {
      const current = await geometry(anchors)
      current.forEach((box, index) => box.forEach((value, axis) => {
        expect(Math.abs(value - before[index][axis]), `anchor ${index} ${["x", "y", "width", "height"][axis]}`).toBeLessThanOrEqual(1)
      }))
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(scenario.width)
    }

    const rtl = scenario.dir === "rtl"
    const forward = rtl ? "ArrowLeft" : "ArrowRight"
    expect(original[0][0] > original[1][0]).toBe(rtl)
    expect(original[1][0] > original[2][0]).toBe(rtl)
    for (const [, , width, height] of original.slice(0, 3)) {
      expect(Math.min(width, height)).toBeGreaterThanOrEqual(44)
    }
    await expect(group).toHaveAttribute("tabindex", "0")
    await expect(draft).toBeChecked()
    await expect(draft).toHaveCSS("color", "rgb(252, 210, 24)")
    await expect(draft).toHaveCSS("background-color", "rgb(23, 23, 23)")
    await expect(signed).toBeDisabled()
    await expect(signed).toHaveAccessibleDescription("The signed copy appears after both parties sign.")
    await expect(removed).toBeHidden()

    await page.getByRole("link", { name: "Skip to content" }).press("Enter")
    await page.keyboard.press("Tab")
    await expect(page.getByRole("link", { name: "All components" })).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(draft).toBeFocused()
    await expect(draft).toHaveCSS("outline-style", "solid")
    await page.keyboard.press("ArrowDown")
    await expect(draft).toBeFocused()
    await page.keyboard.press(forward)
    await expect(redline).toBeFocused()
    await expect(redline).toHaveCSS("outline-width", "2px")
    await expect(redline).toHaveCSS("outline-style", "solid")
    await expect(draft).toBeChecked()
    await expect(added).toBeHidden()

    const incoming = excerpt.locator("p").filter({ has: page.locator("ins") })
    const frame = scenario.motion === "no-preference"
      ? await incoming.evaluateHandle((paragraph) => ({
          opacity: new Promise<number>((resolve) => {
            const timeout = window.setTimeout(() => resolve(-1), 1000)
            paragraph.addEventListener("animationstart", () => {
              window.clearTimeout(timeout)
              resolve(Number(getComputedStyle(paragraph).opacity))
            }, { once: true })
          }),
        }))
      : null

    await page.keyboard.press("Space")
    await expect(redline).toBeChecked()
    await expect(redline).toBeFocused()
    await expect(draft).not.toBeChecked()
    await expect(removed).toBeVisible()
    await expect(added).toContainText("Added 48 hours")
    await expectSteady()

    if (frame) {
      const intermediate = await frame.evaluate(({ opacity }) => opacity)
      await frame.dispose()
      expect(intermediate).toBeGreaterThanOrEqual(0.72)
      expect(intermediate).toBeLessThan(1)
      await expect(incoming).toHaveCSS("animation-duration", "0.22s")
      await expect(incoming).toHaveCSS("animation-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)")
    } else {
      await expect(incoming).toHaveCSS("opacity", "1")
      await expect(incoming).toHaveCSS("animation-name", "none")
      expect(await preview.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0)
    }

    await page.keyboard.press(forward)
    await expect(draft).toBeFocused()
    await expect(redline).toBeChecked()
    await page.keyboard.press("Enter")
    await expect(draft).toBeChecked()
    await expect(removed).toBeHidden()
    await redline.click()
    await expect(redline).toBeChecked()
    await expect(redline).toBeFocused()
    await expect(incoming).toHaveCSS("opacity", "1")
    await expectSteady()

    await page.keyboard.press("Enter")
    await expect(redline).toBeChecked()
    await page.keyboard.press("Tab")
    await expect(neighbors.getByRole("link").first()).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await expect(redline).toBeFocused()

    if (rtl) {
      await page.locator("html").evaluate((element) => { element.style.fontSize = "200%" })
      await expect(group).toHaveAttribute("data-orientation", "vertical")
      await page.evaluate(async () => {
        await document.fonts.ready
        await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
      })
      const zoomed = await geometry(anchors)
      expect(zoomed[0][1]).toBeLessThan(zoomed[1][1])
      await page.keyboard.press("ArrowLeft")
      await expect(redline).toBeFocused()
      await page.keyboard.press("ArrowUp")
      await expect(draft).toBeFocused()
      await page.keyboard.press("Space")
      await expect(draft).toBeChecked()
      await expectSteady(zoomed)
      await page.keyboard.press("ArrowDown")
      await expect(redline).toBeFocused()
      await page.keyboard.press("Enter")
      await expect(redline).toBeChecked()
      await expectSteady(zoomed)
    }

    const results = await new AxeBuilder({ page })
      .include('[aria-labelledby="live-preview"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze()
    expect(results.violations).toEqual([])
  })
}
