import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"
import { directionCookie, modeCookie } from "../../components/guide/navigation"

const LETTER = 8.5 / 11

function parts(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" })
  const exhibit = preview.getByRole("region", { name: "Exhibit C · Executed first amendment to lease" })
  return {
    preview,
    exhibit,
    figure: exhibit.getByRole("figure", { name: "Exhibit C preview" }),
    frame: exhibit.locator('[data-slot="aspect-ratio"]'),
    previous: exhibit.getByRole("button", { name: "Previous page" }),
    next: exhibit.getByRole("button", { name: "Next page" }),
    details: exhibit.locator("dl"),
    status: preview.getByRole("status"),
    adjacent: page.getByRole("navigation", { name: "Adjacent components" }),
  }
}

/** Document-relative bounds, so scrolling a control into view doesn't count as a shift. */
async function bounds(locators: Locator[]) {
  return Promise.all(
    locators.map((locator) =>
      locator.evaluate((element) => {
        const rect = element.getBoundingClientRect()
        return { x: rect.x + scrollX, y: rect.y + scrollY, width: rect.width, height: rect.height }
      }),
    ),
  )
}

test.beforeEach(async ({ page }) => {
  await page.goto("/components/aspect-ratio")
  await expect(page.getByRole("heading", { name: "Aspect Ratio", exact: true })).toBeVisible()
})

test("reserves a US Letter frame and pages through it by keyboard in light LTR", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  const { preview, exhibit, figure, frame, previous, next, details, status, adjacent } = parts(page)

  const box = (await frame.boundingBox())!
  expect(box.width / box.height).toBeCloseTo(LETTER, 2)
  await expect(figure).toContainText("Page 1 of 3")
  await expect(figure).toContainText("US Letter · 8.5 × 11 in")
  const facsimile = figure.getByRole("img", { name: "Exhibit C, page 1 of 3: Parties and recitals" })
  await expect(facsimile).toBeVisible()
  await expect(facsimile).toHaveAccessibleDescription(/Harbor Point Holdings LLC as landlord/)
  await expect(facsimile).toContainText("First amendment to lease")
  await expect(frame).toHaveAttribute("aria-busy", "false")

  // Tab order: state group, then paging. Previous stays focusable at the first page.
  await preview.getByRole("button", { name: "Rendered" }).focus()
  for (const name of ["Loading", "Unavailable", "Previous page", "Next page"]) {
    await page.keyboard.press("Tab")
    await expect(preview.getByRole("button", { name })).toBeFocused()
  }
  await expect(previous).toHaveAttribute("aria-disabled", "true")
  await expect(next).toHaveCSS("outline-style", "solid")
  await expect(next).toHaveCSS("outline-width", "2px")

  const before = await bounds([frame, details, previous, next, adjacent])
  await page.keyboard.press("Enter")
  const page2 = figure.getByRole("img", { name: "Exhibit C, page 2 of 3: Rent schedule" })
  await expect(page2).toBeVisible()
  await expect(status).toHaveText("Showing page 2 of 3: Rent schedule.")
  await expect(page2.locator("..")).toHaveCSS("animation-duration", "0.22s")
  await expect(page2.locator("..")).toHaveCSS("animation-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)")
  await expect(next).toBeFocused()
  expect(await bounds([frame, details, previous, next, adjacent])).toEqual(before)

  await page.keyboard.press("Space")
  await expect(figure.getByRole("img", { name: "Exhibit C, page 3 of 3: Signature page" })).toBeVisible()
  await expect(next).toHaveAttribute("aria-disabled", "true")
  await expect(next).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(figure).toContainText("Page 3 of 3")
  await expect(next).toBeFocused()
  expect(await bounds([frame, details, previous, next, adjacent])).toEqual(before)

  await page.keyboard.press("Shift+Tab")
  await expect(previous).toBeFocused()
  await expect(previous).not.toHaveAttribute("aria-disabled")
  await page.keyboard.press("Enter")
  await expect(figure).toContainText("Page 2 of 3")
  await expect(exhibit.getByRole("heading", { name: "Page 2 · Rent schedule" })).toBeVisible()
  await expect(exhibit.getByRole("heading", { name: /Page [13] ·/ })).toHaveCount(0)
})

for (const width of [320, 375]) {
  test(`holds frame geometry across states in dark RTL at ${width}px with reduced motion`, async ({ baseURL, context, page }) => {
    await context.addCookies([
      { name: directionCookie, value: "rtl", url: baseURL },
      { name: modeCookie, value: "dark", url: baseURL },
    ])
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.reload()
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const { preview, exhibit, figure, frame, previous, next, details, status, adjacent } = parts(page)

    await expect(exhibit).toHaveCSS("direction", "rtl")
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    const box = (await frame.boundingBox())!
    expect(box.width / box.height).toBeCloseTo(LETTER, 2)

    // Paging controls follow inline direction; the facsimile keeps its own LTR direction.
    const [prevBox, nextBox] = await bounds([previous, next])
    expect(prevBox!.x).toBeGreaterThan(nextBox!.x)
    const facsimile = figure.getByRole("img", { name: /page 1 of 3/ })
    await expect(facsimile.locator('[dir="ltr"]')).toHaveCSS("direction", "ltr")

    const before = await bounds([frame, details, previous, next, adjacent])
    await preview.getByRole("button", { name: "Rendered" }).focus()

    await page.keyboard.press("Tab")
    const loading = preview.getByRole("button", { name: "Loading" })
    await expect(loading).toBeFocused()
    await page.keyboard.press("Space")
    await expect(loading).toHaveAttribute("aria-pressed", "true")
    await expect(frame).toHaveAttribute("aria-busy", "true")
    await expect(status).toHaveText("Rendering preview for page 1 of 3…")
    await expect(figure.getByRole("img")).toHaveCount(0)
    await expect(frame.getByText("Rendering preview…")).toBeVisible()
    await expect(frame.locator('[data-slot="skeleton"]').first()).toHaveCSS("animation-name", "none")
    await expect(frame.locator('[data-active="true"]')).toHaveCSS("animation-name", "none")
    expect(await bounds([frame, details, previous, next, adjacent])).toEqual(before)

    // Paging while loading keeps the reserved frame and announces the new target.
    await next.press("Enter")
    await expect(status).toHaveText("Rendering preview for page 2 of 3…")
    await expect(figure).toContainText("Page 2 of 3")
    expect(await bounds([frame, details, previous, next, adjacent])).toEqual(before)

    await loading.focus()
    await page.keyboard.press("Tab")
    const unavailable = preview.getByRole("button", { name: "Unavailable" })
    await expect(unavailable).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(frame).toHaveAttribute("aria-busy", "false")
    await expect(frame.getByText("Preview unavailable")).toBeVisible()
    await expect(status).toHaveText("Preview unavailable. The reviewer summary and file details are still shown.")
    await expect(exhibit.getByRole("heading", { name: "Page 2 · Rent schedule" })).toBeVisible()
    await expect(unavailable).toBeFocused()
    await expect(frame.locator('[data-active="true"]')).toHaveCSS("opacity", "1")
    expect(await bounds([frame, details, previous, next, adjacent])).toEqual(before)

    await preview.getByRole("button", { name: "Rendered" }).press("Enter")
    await expect(figure.getByRole("img", { name: "Exhibit C, page 2 of 3: Rent schedule" })).toBeVisible()
    expect(await bounds([frame, details, previous, next, adjacent])).toEqual(before)

    const results = await new AxeBuilder({ page })
      .include('section[aria-labelledby="live-preview"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze()
    expect(results.violations).toEqual([])
  })
}
