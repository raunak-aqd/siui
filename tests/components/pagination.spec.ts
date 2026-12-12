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

test("opens numbered pages by keyboard and preserves focus at both ends", async ({ page }) => {
  await page.goto("/components/pagination")
  const preview = page.getByRole("region", { name: "Live preview" })
  const nav = preview.getByRole("navigation", { name: "Evidence pages" })
  const status = preview.getByRole("status")
  const rows = preview.getByRole("list", { name: "Evidence items" }).getByRole("listitem")
  const previous = nav.getByRole("link", { name: "Go to previous page" })
  const next = nav.getByRole("link", { name: "Go to next page" })
  const first = nav.getByRole("link", { name: "Page 1" })
  const second = nav.getByRole("link", { name: "Page 2" })

  await expect(status).toContainText("Showing 1–3 of 11 evidence items")
  await expect(rows.first()).toContainText("EV-011")
  await expect(previous).toBeDisabled()
  await expect(previous).not.toHaveAttribute("href")
  await expect(first).toHaveAttribute("aria-current", "page")
  await first.focus()
  await page.keyboard.press("Shift+Tab")
  await expect(page.getByRole("link", { name: "All components" })).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(first).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(second).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(second).toBeFocused()
  await expect(second).toHaveCSS("outline-style", "solid")
  await expect(nav.locator('[aria-current="page"]')).toHaveCount(1)
  await expect(second).toHaveAttribute("aria-current", "page")
  await expect(status).toContainText("Page 2 of 4. Showing 4–6 of 11 evidence items")
  await expect(rows.nth(1)).toContainText("EV-007")
  await expect(page).toHaveURL(/#evidence-page-2$/)

  await next.press("Enter")
  await next.press("Enter")
  await expect(next).toBeFocused()
  await expect(next).toBeDisabled()
  await expect(next).not.toHaveAttribute("href")
  await page.keyboard.press("Enter")
  await next.dispatchEvent("click")
  await expect(rows).toHaveCount(2)
  await expect(rows.last()).toContainText("EV-001")
  await expect(status).toContainText("Page 4 of 4. Showing 10–11 of 11 evidence items")

  await page.goBack()
  await expect(status).toContainText("Page 3 of 4. Showing 7–9 of 11 evidence items")
  await page.goForward()
  await expect(nav.getByRole("link", { name: "Page 4" })).toHaveAttribute("aria-current", "page")
  await previous.press("Enter")
  await previous.press("Enter")
  await previous.press("Enter")
  await expect(previous).toBeFocused()
  await expect(previous).toBeDisabled()
  await expect(first).toHaveAttribute("aria-current", "page")
})

test("keeps the wrapped rows and controls steady in narrow dark RTL", async ({ baseURL, context, page }) => {
  await page.setViewportSize({ width: 320, height: 820 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await context.addCookies([
    { name: directionCookie, value: "rtl", url: baseURL! },
    { name: modeCookie, value: "dark", url: baseURL! },
  ])
  await page.goto("/components/pagination#evidence-page-2")
  await page.evaluate(() => document.fonts.ready)
  const preview = page.getByRole("region", { name: "Live preview" })
  const nav = preview.getByRole("navigation", { name: "Evidence pages" })
  const status = preview.getByRole("status")
  const rows = preview.getByRole("list", { name: "Evidence items" }).getByRole("listitem")
  const previous = nav.getByRole("link", { name: "Go to previous page" })
  const next = nav.getByRole("link", { name: "Go to next page" })
  const last = nav.getByRole("link", { name: "Page 4" })
  const landmarks = [preview, nav, status, previous, next, page.getByRole("navigation", { name: "Adjacent components" })]

  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  await expect(page.locator("html")).toHaveClass(/\bdark\b/)
  await expect(status).toContainText("Page 2 of 4.")
  await expect(previous.locator("svg")).toHaveCSS("rotate", "180deg")
  await expect(next.locator("svg")).toHaveCSS("rotate", "180deg")
  await expect(rows.nth(1)).toContainText("Correspondence on the diversion of temperature-controlled cargo to Jebel Ali")
  const before = await geometry(landmarks)
  expect(before[3][0]).toBeGreaterThan(before[4][0])
  await last.focus()
  const scrollY = await page.evaluate(() => window.scrollY)
  await page.keyboard.press("Enter")
  await expect(last).toBeFocused()
  await expect(last).toHaveAttribute("aria-current", "page")
  await expect(status).toContainText("Showing 10–11 of 11 evidence items")
  await expect(rows).toHaveCount(2)
  await expect(rows.first().locator(":scope > div")).toHaveCSS("animation-name", "none")
  await expect(rows.first().locator(":scope > div")).toHaveCSS("opacity", "1")
  expectSteady(before, await geometry(landmarks))
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollY)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  const axe = await new AxeBuilder({ page }).include('[aria-labelledby="live-preview"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
  expect(axe.violations).toEqual([])
})

test("reveals the latest evidence with eased feedback and steady landmarks", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/pagination")
  await page.evaluate(() => document.fonts.ready)
  const preview = page.getByRole("region", { name: "Live preview" })
  const nav = preview.getByRole("navigation", { name: "Evidence pages" })
  const status = preview.getByRole("status")
  const row = preview.getByRole("list", { name: "Evidence items" }).getByRole("listitem").first().locator(":scope > div")
  const next = nav.getByRole("link", { name: "Go to next page" })
  const previous = nav.getByRole("link", { name: "Go to previous page" })
  const landmarks = [preview, nav, status, previous, next, page.getByRole("navigation", { name: "Adjacent components" })]
  const before = await geometry(landmarks)

  await expect(row).toHaveCSS("animation-name", "none")
  await preview.evaluate((element) => {
    element.addEventListener("animationstart", (event) => {
      const target = event.target as HTMLElement
      if (!target.textContent?.includes("EV-008")) return
      element.setAttribute("data-entrance-opacity", getComputedStyle(target).opacity)
      element.setAttribute("data-entrance-page", element.querySelector('[aria-current="page"]')?.textContent ?? "")
      element.setAttribute("data-entrance-count", element.querySelector("[role=status]")?.textContent ?? "")
    })
  })
  await next.click()
  await expect(preview).toHaveAttribute("data-entrance-page", "2")
  await expect(preview).toHaveAttribute("data-entrance-count", /Showing 4–6 of 11 evidence items/)
  const opacity = Number(await preview.getAttribute("data-entrance-opacity"))
  expect(opacity).toBeGreaterThan(0)
  expect(opacity).toBeLessThan(1)
  await expect(row).toHaveCSS("animation-duration", "0.22s")
  await expect(row).toHaveCSS("animation-timing-function", "cubic-bezier(0.2, 0.7, 0.3, 1)")
  expectSteady(before, await geometry(landmarks))

  await previous.press("Enter")
  await expect(row).toContainText("EV-011")
  await expect(row).toHaveCSS("opacity", "1")
  await expect(previous).toBeFocused()
  expectSteady(before, await geometry(landmarks))
})
