import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator } from "@playwright/test"
import { directionCookie, modeCookie } from "../../components/guide/navigation"

async function geometry(landmarks: Locator[]) {
  return Promise.all(landmarks.map((landmark) => landmark.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x + window.scrollX, y + window.scrollY, width, height]
  })))
}

function expectSteady(before: number[][], after: number[][]) {
  before.forEach((rect, index) => rect.forEach((value, edge) => {
    expect(Math.abs(value - after[index][edge]), `Landmark ${index + 1}, ${["x", "y", "width", "height"][edge]}`).toBeLessThanOrEqual(1)
  }))
}

test("sorts and selects renewals by keyboard and preserves selection across pages", async ({ page }) => {
  await page.goto("/components/data-table")
  const preview = page.getByRole("region", { name: "Live preview" })
  const table = preview.getByRole("table", { name: "Contract renewals" })
  const sort = table.getByRole("button", { name: "Notice due" })
  const header = table.getByRole("columnheader", { name: "Notice due" })
  const selectPage = table.getByRole("checkbox", { name: "Select renewals on this page" })
  const cedar = table.getByRole("checkbox", { name: "Select Cedar cloud hosting agreement" })
  const status = preview.getByRole("status")
  const previous = preview.getByRole("button", { name: "Previous page" })
  const next = preview.getByRole("button", { name: "Next page" })

  await expect(header).toHaveAttribute("aria-sort", "ascending")
  await expect(table.getByRole("rowheader").first()).toContainText("Cedar cloud hosting agreement")
  await sort.press("Enter")
  await expect(sort).toBeFocused()
  await expect(header).toHaveAttribute("aria-sort", "descending")
  await expect(table.getByRole("rowheader").first()).toContainText("Harbor facilities maintenance")
  await sort.press("Space")
  await expect(header).toHaveAttribute("aria-sort", "ascending")

  await page.keyboard.press("Tab")
  await expect(cedar).toBeFocused()
  await page.keyboard.press("Space")
  await expect(cedar).toBeChecked()
  await expect(selectPage).toHaveAttribute("aria-checked", "mixed")
  await expect(status).toContainText("1 selected")

  await selectPage.press("Space")
  await expect(selectPage).toBeChecked()
  await expect(status).toContainText("4 selected")
  await next.press("Enter")
  await expect(status).toContainText("Showing 5–8 of 9")
  await expect(selectPage).not.toBeChecked()
  await next.press("Space")
  await expect(status).toContainText("Showing 9 of 9")
  await expect(next).toBeDisabled()
  await expect(next).toBeFocused()
  await expect(table.getByRole("rowheader")).toHaveCount(1)
  await next.press("Enter")
  await expect(status).toContainText("Page 3 of 3")

  await previous.press("Enter")
  await previous.press("Enter")
  await expect(previous).toBeFocused()
  await expect(previous).toBeDisabled()
  await expect(cedar).toBeChecked()
  const clear = preview.getByRole("button", { name: "Clear selection" })
  await clear.press("Space")
  await expect(clear).toBeFocused()
  await expect(status).toContainText("0 selected")
  await expect(selectPage).not.toBeChecked()
})

test("filters from a later page, reveals results in place and keeps the controls steady", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/data-table")
  await page.evaluate(() => document.fonts.ready)
  const preview = page.getByRole("region", { name: "Live preview" })
  const table = preview.getByRole("table")
  const filter = preview.getByRole("textbox", { name: "Filter agreements" })
  const clear = preview.getByRole("button", { name: "Clear filter" })
  const next = preview.getByRole("button", { name: "Next page" })
  const clockHeader = table.getByRole("button", { name: "Notice due" })
  const status = preview.getByRole("status")
  const clearSelection = preview.getByRole("button", { name: "Clear selection" })
  const landmarks = [filter, clear, clockHeader, clearSelection, next, page.getByRole("navigation", { name: "Adjacent components" })]
  const before = await geometry(landmarks)

  await table.getByRole("checkbox", { name: "Select Cedar cloud hosting agreement" }).press("Space")
  await next.press("Enter")
  await next.press("Enter")
  expectSteady(before, await geometry(landmarks))
  await filter.fill("  ctr-2054  ")
  await expect(status).toContainText("Showing 1 of 1")
  await expect(status).toContainText("1 selected")
  await expect(table.getByRole("rowheader")).toHaveCount(1)
  await expect(table.getByRole("rowheader")).toContainText("Cedar data processing addendum")
  await expect(filter).toBeFocused()
  expectSteady(before, await geometry(landmarks))

  await preview.evaluate((element) => {
    element.addEventListener("transitionrun", (event) => {
      const target = event.target as HTMLElement
      if (!(event instanceof TransitionEvent) || event.propertyName !== "opacity" || !target.textContent?.includes("No matching renewals")) return
      element.dataset.emptyOpacity = getComputedStyle(target).opacity
    })
  })
  await filter.fill("no such agreement")
  const empty = table.getByText("No matching renewals")
  await expect(empty).toBeVisible()
  await expect(status).toContainText("Showing 0 of 0")
  await expect(table.getByRole("checkbox", { name: "Select renewals on this page" })).toBeDisabled()
  expectSteady(before, await geometry(landmarks))
  await expect(preview).toHaveAttribute("data-empty-opacity", /.+/)
  const opacity = Number(await preview.getAttribute("data-empty-opacity"))
  expect(opacity).toBeGreaterThan(0)
  expect(opacity).toBeLessThan(1)
  await expect(empty.locator("..")).toHaveCSS("transition-duration", "0.22s")
  await expect(empty.locator("..")).toHaveCSS("opacity", "1")

  await clear.press("Enter")
  await expect(filter).toBeFocused()
  await expect(filter).toHaveValue("")
  await expect(table.getByRole("rowheader")).toHaveCount(4)
  await expect(table.getByRole("checkbox", { name: "Select Cedar cloud hosting agreement" })).toBeChecked()
  expectSteady(before, await geometry(landmarks))
})

test("keeps narrow dark RTL scrolling, focus, and empty results usable with reduced motion", async ({ baseURL, context, page }) => {
  await page.setViewportSize({ width: 320, height: 844 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await context.addCookies([
    { name: directionCookie, value: "rtl", url: baseURL },
    { name: modeCookie, value: "dark", url: baseURL },
  ])
  await page.goto("/components/data-table")
  await page.evaluate(() => document.fonts.ready)
  const preview = page.getByRole("region", { name: "Live preview" })
  const scrollport = preview.getByRole("region", { name: "Scrollable contract renewals" })
  const table = scrollport.getByRole("table")
  const filter = preview.getByRole("textbox", { name: "Filter agreements" })
  const sort = table.getByRole("button", { name: "Notice due" })
  const next = preview.getByRole("button", { name: "Next page" })
  const previous = preview.getByRole("button", { name: "Previous page" })

  await expect(page.locator("html")).toContainClass("dark")
  await expect(scrollport).toHaveCSS("direction", "rtl")
  expect(await scrollport.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeGreaterThan(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  expect((await previous.boundingBox())!.x).toBeGreaterThan((await next.boundingBox())!.x)
  await expect(next.locator("svg")).toHaveCSS("rotate", "180deg")
  await expect(sort).not.toBeInViewport()

  await scrollport.focus()
  await page.keyboard.press("Tab")
  await expect(table.getByRole("checkbox", { name: "Select renewals on this page" })).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(sort).toBeFocused()
  await expect(sort).toBeInViewport({ ratio: 1 })
  expect(await sort.evaluate((element) => element.matches(":focus-visible"))).toBe(true)
  await expect(sort).not.toHaveCSS("box-shadow", "none")
  await expect(sort.locator("svg")).toHaveCSS("transition-property", "none")
  expect(await scrollport.evaluate((element) => element.scrollLeft)).toBeLessThan(0)
  await page.keyboard.press("Space")
  await expect(table.getByRole("rowheader").first()).toContainText("Harbor facilities maintenance")

  const landmarks = [filter, scrollport, next, page.getByRole("navigation", { name: "Adjacent components" })]
  const before = await geometry(landmarks)
  const scrollOffset = await scrollport.evaluate((element) => element.scrollLeft)
  await filter.fill("no such agreement")
  const empty = table.getByText("No matching renewals")
  await expect(empty).toBeInViewport({ ratio: 1 })
  expect(await empty.locator("..").evaluate((element) => element.getAnimations().length)).toBe(0)
  expect(await scrollport.evaluate((element) => element.scrollLeft)).toBe(scrollOffset)
  expectSteady(before, await geometry(landmarks))

  await filter.press("Escape")
  await expect(filter).toBeFocused()
  await expect(filter).toHaveValue("")
  await expect(table.getByRole("rowheader")).toHaveCount(4)
  expect(await scrollport.evaluate((element) => element.scrollLeft)).toBe(scrollOffset)
  expectSteady(before, await geometry(landmarks))
  const accessibility = await new AxeBuilder({ page }).include('[aria-labelledby="live-preview"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
  expect(accessibility.violations).toEqual([])
})
