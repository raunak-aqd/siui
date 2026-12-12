import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

import { directionCookie, modeCookie } from "../../components/guide/navigation"

for (const scenario of [
  { width: 1440, mode: "light", dir: "ltr", motion: "no-preference" },
  { width: 320, mode: "dark", dir: "rtl", motion: "no-preference" },
  { width: 320, mode: "dark", dir: "rtl", motion: "reduce" },
] as const) {
  test(`inspects a failed Trace step in ${scenario.mode} ${scenario.dir} with motion=${scenario.motion}`, async ({ page, context, baseURL }) => {
    await context.addCookies([
      { name: directionCookie, value: scenario.dir, url: baseURL },
      { name: modeCookie, value: scenario.mode, url: baseURL },
    ])
    await page.setViewportSize({ width: scenario.width, height: 900 })
    await page.emulateMedia({ reducedMotion: scenario.motion })
    await page.goto("/components/trace")
    await expect(page.locator("html")).toHaveAttribute("dir", scenario.dir)
    await expect(page.locator("html")).toHaveClass(new RegExp(scenario.mode))
    await page.evaluate(() => document.fonts.ready.then(() => undefined))

    const preview = page.getByRole("region", { name: "Live preview" })
    const steps = preview.getByRole("list", { name: "Review steps" })
    const rows = steps.locator('[data-slot="trace-line"]')
    const trigger = steps.getByRole("button", { name: "Verify delivery method Failed" })
    const caret = trigger.locator('[data-slot="trace-icon"]').last()
    const panel = steps.locator('[data-slot="trace-collapsible-content"]')
    const copy = panel.locator('[data-slot="trace-collapsible-content-inner"]')
    const detail = steps.getByRole("group", { name: "Delivery verification details" })
    const nav = page.getByRole("navigation", { name: "Adjacent components" })
    const bounds = () => page.locator(
      '[data-slot="trace-line"], [data-slot="trace-collapsible-trigger"], nav[aria-label="Adjacent components"]',
    ).evaluateAll((elements) => elements.map((element) => {
      const { x, y, width, height } = element.getBoundingClientRect()
      return [x + scrollX, y + scrollY, width, height]
    }))

    await expect(rows.locator('[data-slot="trace-description"]')).toHaveText(["Complete", "In progress", "Failed", "Queued"])
    const runningTitle = steps.locator('[data-slot="trace-line"][data-status="running"] > [data-slot="trace-title"]')
    await expect(runningTitle).toHaveCSS("animation-name", scenario.motion === "reduce" ? "none" : "siui-shimmer-text")
    if (scenario.motion === "no-preference") {
      await expect(runningTitle).toHaveCSS("animation-direction", scenario.dir === "rtl" ? "reverse" : "normal")
      await expect(runningTitle).toHaveCSS("animation-iteration-count", "1")
    }
    await expect(panel).toHaveAttribute("id", (await trigger.getAttribute("aria-controls"))!)
    await expect(trigger).toHaveAttribute("aria-expanded", "false")
    await expect(detail).toHaveCount(0)
    await expect(copy).toHaveCSS("opacity", "0")

    await page.getByRole("link", { name: "All components" }).focus()
    await page.keyboard.press("Tab")
    await expect(trigger).toBeFocused()
    await expect(trigger).toHaveCSS("outline-style", "solid")
    await expect(trigger).toHaveCSS("outline-width", "2px")
    const [leading, trailing] = await Promise.all([trigger.locator("svg").first().boundingBox(), caret.boundingBox()])
    expect(leading!.x > trailing!.x).toBe(scenario.dir === "rtl")
    await expect(caret.locator("svg")).toHaveCSS("rotate", scenario.dir === "rtl" ? "180deg" : "none")
    expect((await trigger.boundingBox())!.height).toBeGreaterThanOrEqual(44)

    const original = await bounds()
    const scroll = await page.evaluate(() => scrollY)
    await page.keyboard.press("Enter")
    await expect(trigger).toHaveAttribute("aria-expanded", "true")
    await expect(trigger).toBeFocused()
    await expect(detail).toContainText("Request a readable copy")
    await expect(panel).not.toHaveAttribute("inert")
    expect(await bounds()).toEqual(original)
    expect(await page.evaluate(() => scrollY)).toBe(scroll)

    if (scenario.motion === "reduce") {
      await expect(caret).toHaveCSS("transition-property", "none")
      await expect(copy).toHaveCSS("transition-property", "none")
      expect(await preview.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0)
      await expect(copy).toHaveCSS("opacity", "1")
    }
    await expect(caret).toHaveCSS("rotate", scenario.dir === "rtl" ? "-90deg" : "90deg")
    await expect(copy).toHaveCSS("opacity", "1")
    expect(await bounds()).toEqual(original)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(scenario.width)

    const { violations } = await new AxeBuilder({ page }).include('[aria-labelledby="live-preview"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
    expect(violations).toEqual([])

    await page.keyboard.press("Space")
    await expect(trigger).toHaveAttribute("aria-expanded", "false")
    await expect(trigger).toBeFocused()
    await expect(detail).toHaveCount(0)
    await expect(panel).toHaveAttribute("inert", "")
    await expect(copy).toHaveCSS("opacity", "0")
    expect(await bounds()).toEqual(original)

    if (scenario.motion === "no-preference") {
      const frame = await trigger.evaluate(async (button: HTMLButtonElement) => {
        const content = document.getElementById(button.getAttribute("aria-controls")!)!
        const copy = content.firstElementChild!
        const opacity = () => Number(getComputedStyle(copy).opacity)
        button.click()
        await Promise.resolve()
        const enter = copy.getAnimations()[0]
        const duration = Number(enter.effect!.getTiming().duration)
        enter.currentTime = duration / 2
        const midpoint = opacity()
        button.click()
        await Promise.resolve()
        return { duration, midpoint, reversed: opacity(), inert: content.inert }
      })
      expect(frame.duration).toBe(220)
      expect(frame.midpoint).toBeGreaterThan(0)
      expect(frame.midpoint).toBeLessThan(1)
      expect(frame.reversed).toBeCloseTo(frame.midpoint, 1)
      expect(frame.inert).toBe(true)
      await expect(copy).toHaveCSS("opacity", "0")
      expect(await bounds()).toEqual(original)
    }

    await page.keyboard.press("Tab")
    await expect(nav.getByRole("link").first()).toBeFocused()

    if (scenario.dir === "rtl") {
      await page.evaluate(() => { document.documentElement.style.fontSize = "200%" })
      const titles = rows.locator('[data-slot="trace-title"]')
      await expect(titles.first()).toHaveCSS("font-size", "28px")
      await page.evaluate(() => document.fonts.ready.then(() => undefined))
      await trigger.focus()
      const zoomed = (await bounds()).slice(0, -1)
      await page.keyboard.press("Enter")
      await expect(detail).toBeVisible()
      expect((await bounds()).slice(0, -1)).toEqual(zoomed)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(scenario.width)
      const titleWidths = await titles.evaluateAll((elements) =>
        elements.map((title) => title.getBoundingClientRect().width / parseFloat(getComputedStyle(title).fontSize)),
      )
      expect(Math.min(...titleWidths)).toBeGreaterThan(3)
    }
  })
}
