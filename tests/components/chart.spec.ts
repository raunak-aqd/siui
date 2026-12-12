import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Locator } from "@playwright/test"

import { directionCookie, modeCookie } from "../../components/guide/navigation"

function measure(...landmarks: Locator[]) {
  return Promise.all(landmarks.map((landmark) => landmark.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x + window.scrollX, y + window.scrollY, width, height, window.scrollX, window.scrollY]
  })))
}

test("pairs the chart with a patterned legend and exact counts while the pointer inspects a week", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/chart")
  const preview = page.getByRole("region", { name: "Live preview" })
  const chart = preview.getByRole("application", { name: "Contract review activity" })
  const legend = preview.getByRole("list", { name: "Chart legend" })
  const table = preview.getByRole("table", { name: "Weekly counts" })
  const adjacent = page.getByRole("navigation", { name: "Adjacent components" })
  const tooltip = preview.locator(".recharts-tooltip-wrapper").getByRole("status")

  await expect(legend.getByRole("listitem")).toHaveText(["Opened, solid line", "Closed, dashed line"])
  await expect(chart.locator('.recharts-line-curve[d*="C"]')).toHaveCount(2)
  await expect(chart.locator(".recharts-line-curve").first()).not.toHaveAttribute("stroke-dasharray", /.+/)
  await expect(chart.locator(".recharts-line-curve").last()).toHaveAttribute("stroke-dasharray", "5 4")
  await expect(table.getByRole("row")).toHaveText([
    "Week ofOpenedClosed", "2 Nov2414", "9 Nov1816", "16 Nov2119", "23 Nov1422",
  ])
  await expect(tooltip).toBeHidden()
  await page.evaluate(() => document.fonts.ready)
  await chart.scrollIntoViewIfNeeded()
  const initial = await measure(chart, legend, table, adjacent)

  const tick = await chart.getByText("9 Nov", { exact: true }).boundingBox()
  const plot = await chart.boundingBox()
  await page.mouse.move(tick!.x + tick!.width / 2, plot!.y + plot!.height / 2)
  await expect(tooltip).toHaveText("Week of 9 NovOpened18Closed16")
  const surface = tooltip.locator(":scope > div")
  await expect(surface).toHaveCSS("animation-duration", "0.24s")
  await expect(surface).toHaveCSS("animation-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)")
  expect(await measure(chart, legend, table, adjacent)).toEqual(initial)

  await surface.evaluate(async (element) => {
    await Promise.all(element.getAnimations().map((animation) => animation.finished))
  })
  const cursor = await chart.locator(".recharts-tooltip-cursor").boundingBox()
  const popup = await tooltip.boundingBox()
  expect(Math.abs(popup!.x - cursor!.x - 10)).toBeLessThanOrEqual(1)
  expect(await measure(chart, legend, table, adjacent)).toEqual(initial)

  await page.mouse.move(plot!.x, plot!.y - 5)
  await expect(tooltip).toBeHidden()
  expect(await measure(chart, legend, table, adjacent)).toEqual(initial)
})

test("tabs to the plot, follows the weeks, and dismisses the tooltip with focus held", async ({ page }) => {
  await page.goto("/components/chart")
  const preview = page.getByRole("region", { name: "Live preview" })
  const chart = preview.getByRole("application", { name: "Contract review activity" })
  const tooltip = preview.locator(".recharts-tooltip-wrapper").getByRole("status")
  await expect(chart).toHaveAccessibleDescription(/Use Left and Right Arrow/)
  await page.getByRole("main").getByRole("link", { name: "All components" }).focus()
  await page.keyboard.press("Tab")
  await expect(chart).toBeFocused()
  await expect(chart).toHaveCSS("outline-style", "solid")
  await expect(chart).toHaveCSS("outline-width", "2px")
  await expect(tooltip).toContainText("Week of 2 Nov")

  await page.keyboard.press("ArrowRight")
  await expect(tooltip).toHaveText("Week of 9 NovOpened18Closed16")
  await page.keyboard.press("Escape")
  await expect(tooltip).toBeHidden()
  await expect(chart).toBeFocused()
  await page.keyboard.press("ArrowLeft")
  await expect(tooltip).toContainText("Week of 2 Nov")
  await page.keyboard.press("Tab")
  await expect(chart).not.toBeFocused()
  await expect(tooltip).toBeHidden()
})

test("mirrors the chart and keeps the wrapped layout steady in narrow dark RTL with reduced motion", async ({ baseURL, context, page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await context.addCookies([
    { name: directionCookie, value: "rtl", url: baseURL! },
    { name: modeCookie, value: "dark", url: baseURL! },
  ])
  await page.goto("/components/chart")
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  await expect(page.locator("html")).toHaveClass(/\bdark\b/)

  const preview = page.getByRole("region", { name: "Live preview" })
  const chart = preview.getByRole("application", { name: "Contract review activity" })
  const legend = preview.getByRole("list", { name: "Chart legend" })
  const table = preview.getByRole("table", { name: "Weekly counts" })
  const adjacent = page.getByRole("navigation", { name: "Adjacent components" })
  const tooltip = preview.locator(".recharts-tooltip-wrapper").getByRole("status")
  const firstTick = chart.getByText("2 Nov", { exact: true })
  await expect(chart.locator('.recharts-line-curve[d*="C"]')).toHaveCount(2)
  await expect(firstTick).toHaveCSS("fill", await legend.evaluate((element) => getComputedStyle(element).color))
  const first = await firstTick.boundingBox()
  const last = await chart.getByText("23 Nov", { exact: true }).boundingBox()
  expect(first!.x).toBeGreaterThan(last!.x)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.evaluate(() => document.fonts.ready)
  await chart.scrollIntoViewIfNeeded()
  const initial = await measure(chart, legend, table, adjacent)

  await chart.focus()
  await expect(chart).toHaveCSS("outline-width", "2px")
  await expect(tooltip).toContainText("Week of 2 Nov")
  await page.keyboard.press("ArrowLeft")
  await expect(tooltip).toHaveText("Week of 9 NovOpened18Closed16")
  await expect(tooltip).toHaveCSS("direction", "rtl")
  await expect(tooltip.locator(":scope > div")).toHaveCSS("animation-name", "none")
  const popup = await tooltip.boundingBox()
  const plot = await chart.boundingBox()
  expect(popup!.x).toBeGreaterThanOrEqual(plot!.x - 1)
  expect(popup!.x + popup!.width).toBeLessThanOrEqual(plot!.x + plot!.width + 1)
  expect(await measure(chart, legend, table, adjacent)).toEqual(initial)

  const results = await new AxeBuilder({ page }).include("#live-preview + div")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([])

  await page.keyboard.press("ArrowRight")
  await expect(tooltip).toContainText("Week of 2 Nov")
  await page.keyboard.press("Escape")
  await expect(tooltip).toBeHidden()
  await expect(chart).toBeFocused()
  expect(await measure(chart, legend, table, adjacent)).toEqual(initial)
})

test.describe("before chart hydration", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } })

  test("renders exact counts on the server within the narrow page", async ({ page }) => {
    await page.goto("/components/chart")
    const preview = page.getByRole("region", { name: "Live preview" })
    const table = preview.getByRole("table", { name: "Weekly counts" })
    await expect(table.getByRole("row", { name: "23 Nov 14 22" })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  })
})
