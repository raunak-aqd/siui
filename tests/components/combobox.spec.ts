import { AxeBuilder } from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("filters and assigns a matter owner using the keyboard", async ({ page }) => {
  await page.goto("/components/combobox")
  await expect(page.getByRole("heading", { name: "Combobox", exact: true })).toBeVisible()
  const preview = page.getByRole("region", { name: "Live preview" })
  const input = preview.getByRole("combobox", { name: "Matter owner" })
  const list = page.getByRole("listbox", { name: "Matter owner" })

  await expect(input).toHaveAttribute("placeholder", "Search matter owners")
  await expect(input).toHaveAttribute("aria-expanded", "false")
  await expect(preview.getByRole("button", { name: "Show options" })).toBeVisible()
  await input.press("ArrowDown")
  await expect(input).toBeFocused()
  await expect(list).toBeVisible()
  await expect(input).toHaveAttribute("aria-controls", (await list.getAttribute("id"))!)
  const unavailable = list.getByRole("option", { name: /Daniel Park/ })
  await expect(unavailable).toBeDisabled()
  await input.press("ArrowDown")
  await expect(input).toHaveAttribute("aria-activedescendant", (await unavailable.getAttribute("id"))!)
  await input.press("ArrowDown")
  const leila = list.getByRole("option", { name: "Leila Mansour" })
  await expect(input).toHaveAttribute("aria-activedescendant", (await leila.getAttribute("id"))!)
  await input.press("Escape")
  await expect(input).toHaveAttribute("aria-expanded", "false")
  await expect(list).toBeHidden()
  await expect(input).toBeFocused()
  await expect(input).toHaveValue("")

  await input.pressSequentially("xyz")
  await expect(page.getByText("No matching owners. Try another name.")).toBeVisible()
  await expect(page.getByRole("option")).toHaveCount(0)
  await input.fill("lei")
  await expect(list.getByRole("option")).toHaveCount(1)
  await input.press("ArrowDown")
  await input.press("Enter")
  await expect(input).toHaveValue("Leila Mansour")
  await expect(input).toBeFocused()
  await expect(list).toBeHidden()
  await input.press("ArrowDown")
  await expect(leila).toHaveAttribute("aria-selected", "true")
  await input.press("Escape")
  await preview.getByRole("button", { name: "Clear selection" }).click()
  await expect(input).toHaveValue("")
})

for (const darkRtl of [false, true]) {
  test(`passes full-page axe on open and exit in ${darkRtl ? "dark RTL at 320px" : "desktop LTR"}`, async ({ page }) => {
    if (darkRtl) await page.setViewportSize({ width: 320, height: 760 })
    await page.goto("/components/combobox")
    if (darkRtl) {
      await page.getByRole("button", { name: "Dark mode" }).click()
      await page.getByRole("button", { name: /^Right-to-left layout/ }).click()
      await expect(page.locator("html")).toHaveClass(/\bdark\b/)
    }
    await expect(page.locator("html")).toHaveAttribute("dir", darkRtl ? "rtl" : "ltr")

    const input = page.getByRole("combobox", { name: "Matter owner" })
    const list = page.getByRole("listbox", { name: "Matter owner" })
    const popup = page.locator('[data-slot="combobox-content"]')
    const previousLink = page.locator('article a[href="/components"]').first()
    const previousLinkIsInert = () => previousLink.evaluate((link) => Boolean(link.closest("[inert]")))
    const scanPage = () => new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze()

    await input.press("ArrowDown")
    await expect(input).toBeFocused()
    await expect(list).toBeVisible()
    await expect.poll(previousLinkIsInert).toBe(true)
    await expect(popup).toHaveCSS("opacity", "1")
    expect((await scanPage()).violations).toEqual([])

    await input.press("Shift+Tab")
    const exiting = page.locator('[data-slot="combobox-content"][data-ending-style]')
    await exiting.evaluate((popup) => {
      // Keep the first exit frame in the DOM for the full axe scan. The
      // ease-out exit front-loads its fade, so pin it before it moves.
      popup.getAnimations().forEach((animation) => {
        animation.pause()
        animation.currentTime = 0
      })
    })
    expect((await scanPage()).violations).toEqual([])
    await expect(previousLink).toBeFocused()
    await expect.poll(previousLinkIsInert).toBe(false)
    await exiting.evaluate((popup) => popup.getAnimations().forEach((animation) => animation.play()))
    await expect(popup).toHaveCount(0)
  })
}

for (const width of [320, 375]) {
  test(`keeps the RTL popup anchored at ${width}px with ${width === 320 ? "reduced" : "normal"} motion`, async ({ page }) => {
    const reduced = width === 320
    await page.setViewportSize({ width, height: 760 })
    await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" })
    await page.goto("/components/combobox")
    await page.getByRole("button", { name: /^Right-to-left layout/ }).click()
    const input = page.getByRole("combobox", { name: "Matter owner" })
    const field = input.locator("..")
    const popup = page.locator('[data-slot="combobox-content"]')
    await input.press("ArrowDown")
    await expect(popup).toHaveCSS("direction", "rtl")
    if (reduced) {
      await expect(popup).toHaveCSS("translate", "none")
    } else {
      await expect(popup).toHaveCSS("transition-duration", "0.18s")
      await expect(popup).toHaveCSS("transition-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)")
      await expect(popup).toHaveCSS("will-change", "transform, opacity")
      // In RTL the start-aligned popup grows from its inline-start (right) edge at the field.
      const [originX, originY] = await popup.evaluate((node) =>
        [getComputedStyle(node).transformOrigin.split(" ").map(Number.parseFloat), (node as HTMLElement).offsetWidth]
          .flat())
        .then(([x, y, width]) => [x - width, y])
      expect(Math.abs(originX)).toBeLessThan(1)
      expect(originY).toBeLessThanOrEqual(0)
    }
    await expect(popup).toHaveCSS("opacity", "1")
    const anchor = (await field.boundingBox())!
    const surface = (await popup.boundingBox())!
    expect(Math.abs(surface.x + surface.width - anchor.x - anchor.width)).toBeLessThan(2)
    expect(surface.x).toBeGreaterThanOrEqual(0)
    expect(surface.x + surface.width).toBeLessThanOrEqual(width)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)

    await input.press("Escape")
    await expect(input).toHaveAttribute("aria-expanded", "false")
    await expect(input).toBeFocused()
    if (!reduced) await expect(popup).toHaveCSS("transition-duration", "0.14s")
    await expect(popup).toHaveCount(0)
  })
}
