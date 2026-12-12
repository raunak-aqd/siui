import { expect, test } from "@playwright/test"
import { directionCookie, modeCookie } from "../../components/guide/navigation"

test("sorts the semantic register and follows a matter by keyboard", async ({ page }) => {
  await page.goto("/components/table")
  const table = page.getByRole("table", { name: "Matter register" })
  const scrollRegion = page.getByRole("region", { name: "Scrollable matter register" })
  const updated = table.getByRole("columnheader", { name: "Last updated" })
  const sort = updated.getByRole("button")
  const rowHeaders = table.getByRole("rowheader")
  const feedback = page.getByRole("region", { name: "Matter register", exact: true }).getByRole("status")

  await expect(rowHeaders).toHaveCount(4)
  await expect(rowHeaders.first()).toContainText("Alder House lease")
  await expect(updated).toHaveAttribute("aria-sort", "descending")

  await scrollRegion.focus()
  await page.keyboard.press("Tab")
  await expect(sort).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(updated).toHaveAttribute("aria-sort", "ascending")
  await expect(table.locator("[aria-sort]")).toHaveCount(1)
  await expect(rowHeaders.first()).toContainText("Juniper supplier terms")
  await expect(sort).toBeFocused()
  await expect(feedback).toHaveText("Sorted oldest first.")

  await page.keyboard.press("Tab")
  const follow = table.getByRole("button", { name: "Follow Juniper supplier terms" })
  await expect(follow).toBeFocused()
  await expect(follow).toHaveAttribute("aria-pressed", "false")
  await page.keyboard.press("Space")
  await expect(follow).toHaveAttribute("aria-pressed", "true")
  await expect(feedback).toHaveText("Now following Juniper supplier terms.")

  await page.keyboard.press("Shift+Tab")
  await expect(sort).toBeFocused()
  await page.keyboard.press("Space")
  await expect(updated).toHaveAttribute("aria-sort", "descending")
  await expect(rowHeaders.last()).toContainText("Juniper supplier terms")
  await expect(feedback).toHaveText("Sorted newest first.")
  await expect(follow).toHaveAttribute("aria-pressed", "true")
  await follow.focus()
  await page.keyboard.press("Enter")
  await expect(follow).toHaveAttribute("aria-pressed", "false")
  await expect(feedback).toHaveText("Unfollowed Juniper supplier terms.")
})

for (const direction of ["ltr", "rtl"] as const) {
  test(`keeps the row action reachable in a narrow ${direction} viewport`, async ({ baseURL, context, page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await context.addCookies([
      { name: directionCookie, value: direction, url: baseURL },
      { name: modeCookie, value: "dark", url: baseURL },
    ])
    await page.goto("/components/table")
    const scrollRegion = page.getByRole("region", { name: "Scrollable matter register" })
    await expect(scrollRegion).toHaveCSS("direction", direction)

    const table = scrollRegion.getByRole("table")
    const matter = table.getByRole("columnheader", { name: "Matter", exact: true })
    const follow = table.getByRole("button", { name: "Follow Alder House lease" })
    await expect(matter).toHaveCSS("text-align", "start")
    expect(await scrollRegion.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeGreaterThan(0)
    await expect(matter).toBeInViewport()
    await expect(follow).not.toBeInViewport()

    await scrollRegion.focus()
    await page.keyboard.press("Tab")
    await expect(table.getByRole("button", { name: "Last updated" })).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(follow).toBeFocused()
    await expect(follow).toBeInViewport({ ratio: 1 })
    await expect.poll(() => scrollRegion.evaluate((element, dir) =>
      dir === "rtl" ? -element.scrollLeft : element.scrollLeft, direction
    )).toBeGreaterThan(0)
    await follow.press("Space")
    const status = page.getByRole("region", { name: "Matter register", exact: true }).getByRole("status")
    await expect(page.locator("html")).toContainClass("dark")
    await expect(status).toHaveCSS("direction", direction)
    await expect(status.locator('bdi[lang="en"][dir="ltr"]')).toHaveText("Now following Alder House lease.")
  })
}

test("respects reduced motion when sorting and following", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/components/table")
  const table = page.getByRole("table", { name: "Matter register" })
  const sort = table.getByRole("button", { name: "Last updated" })
  const row = table.getByRole("row").filter({
    has: page.getByRole("rowheader", { name: /Juniper supplier terms/ }),
  })
  const follow = row.getByRole("button", { name: "Follow Juniper supplier terms" })

  for (const element of [sort, sort.locator("svg"), follow, row]) {
    await expect(element).toHaveCSS("transition-property", "none")
  }

  await sort.press("Enter")
  await expect(table.getByRole("rowheader").first()).toContainText("Juniper supplier terms")
  await follow.press("Space")
  await expect(follow).toHaveAttribute("aria-pressed", "true")
})

test("rotates the sort glyph in place while updating the sort order", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/table")
  const header = page.getByRole("columnheader", { name: "Last updated" })
  const sort = header.getByRole("button")
  const motion = await sort.evaluate(async (button: HTMLButtonElement) => {
    const arrow = button.querySelector("svg")!
    const before = getComputedStyle(arrow).rotate
    button.click()
    await new Promise(requestAnimationFrame)
    return {
      sameGlyph: button.querySelector("svg") === arrow,
      rotating: arrow.getAnimations().some((animation) =>
        animation instanceof CSSTransition && animation.transitionProperty === "rotate"
      ),
      before,
    }
  })
  expect(motion).toEqual({ sameGlyph: true, rotating: true, before: "none" })
  await expect(header).toHaveAttribute("aria-sort", "ascending")
  const arrow = sort.locator("svg")
  await expect(arrow).toHaveCSS("transition-timing-function", "cubic-bezier(0.645, 0.045, 0.355, 1)")
  await expect(arrow).toHaveCSS("rotate", "180deg")
  await sort.press("Space")
  await expect(header).toHaveAttribute("aria-sort", "descending")
  await expect(arrow).toHaveCSS("rotate", "none")
})
