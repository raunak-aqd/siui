import { AxeBuilder } from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test("opens by keyboard, scrolls evidence, traps focus and restores the opener", async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 480 })
  await page.goto("/components/sheet")
  await expect(page.getByRole("heading", { name: "Sheet", exact: true })).toBeVisible()
  const preview = page.getByRole("region", { name: "Live preview", includeHidden: true })
  const trigger = preview.getByRole("button", { name: "View matter evidence", includeHidden: true })
  const sheet = page.getByRole("dialog", { name: "Matter evidence" })
  const documents = sheet.getByRole("region", { name: "Evidence documents" })
  const close = sheet.getByRole("button", { name: "Close", exact: true })
  const backdrop = page.locator('[data-slot="sheet-overlay"]')

  await expect(trigger).toHaveAttribute("aria-expanded", "false")
  await trigger.focus()
  await page.keyboard.press("Enter")
  await expect(trigger).toHaveAttribute("aria-expanded", "true")
  await expect(sheet).toHaveAccessibleDescription("Review the documents for the Alder House lease.")
  await expect(sheet).toHaveAttribute("data-side", "right")
  await expect(sheet).toHaveCSS("animation-duration", "0.24s")
  await expect(backdrop).toHaveCSS("animation-duration", "0.24s")
  await expect(sheet).toHaveCSS("z-index", await backdrop.evaluate((node) => getComputedStyle(node).zIndex))
  await expect(documents).toBeFocused()
  await expect(documents).toHaveCSS("outline-style", "solid")
  await page.keyboard.press("End")
  await expect.poll(() => documents.evaluate((node) => node.scrollTop)).toBeGreaterThan(0)
  await page.keyboard.press("Shift+Tab")
  await expect(close).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(documents).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(sheet.getByRole("button", { name: "Done" })).toBeFocused()
  await page.keyboard.press("Escape")
  const exiting = page.locator('[data-slot="sheet-content"][data-state="closed"]')
  await expect(exiting).toHaveCSS("animation-duration", "0.18s")
  await expect(exiting).toHaveCSS("animation-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)")
  await expect(sheet).toHaveCount(0)
  await expect(backdrop).toHaveCount(0)
  await expect(trigger).toBeFocused()

  await page.keyboard.press("Space")
  await expect(documents).toBeFocused()
  await page.keyboard.press("Tab")
  await page.keyboard.press("Enter")
  await expect(trigger).toBeFocused()
  await expect(sheet).toHaveCount(0)

  await trigger.click()
  await backdrop.click({ position: { x: 8, y: 8 } })
  await expect(sheet).toHaveCount(0)
  await expect(trigger).toBeFocused()
})

test("keeps the hidden background inert until the retained exit finishes", async ({ page }) => {
  await page.goto("/components/sheet")
  await page.addStyleTag({ content: `
    :is([data-slot="sheet-content"], [data-slot="sheet-overlay"])[data-state="closed"] {
      animation-play-state: paused;
    }
  ` })

  const trigger = page.getByRole("button", { name: "View matter evidence", includeHidden: true })
  const background = page.locator('[data-slot="sidebar-wrapper"]')
  const surface = page.locator('[data-slot="sheet-content"]')
  const backdrop = page.locator('[data-slot="sheet-overlay"]')
  await trigger.focus()
  await page.keyboard.press("Enter")
  await expect(background).toHaveAttribute("aria-hidden", "true")
  await expect(background).toHaveAttribute("inert", "")
  await expect(backdrop).not.toHaveAttribute("inert")
  await expect(page.getByRole("region", { name: "Evidence documents" })).toBeFocused()

  await page.keyboard.press("Escape")
  await expect(surface).toHaveAttribute("data-state", "closed")
  await expect(surface).toHaveCSS("animation-play-state", "paused")
  await expect(surface).toHaveAttribute("inert", "")
  await expect(background).toHaveAttribute("aria-hidden", "true")
  await expect(background).toHaveAttribute("inert", "")
  await trigger.evaluate((node) => node.focus())
  await expect(trigger).not.toBeFocused()

  const { violations } = await new AxeBuilder({ page }).withRules(["aria-hidden-focus"]).analyze()
  expect(violations).toEqual([])

  for (const layer of [backdrop, surface]) {
    await layer.evaluate((node) => node.getAnimations().forEach((animation) => animation.finish()))
  }
  await expect(surface).toHaveCount(0)
  await expect(backdrop).toHaveCount(0)
  await expect(background).not.toHaveAttribute("inert")
  await expect(background).not.toHaveAttribute("aria-hidden")
  await expect(trigger).toBeFocused()
})

for (const width of [320, 375]) {
  test(`fits RTL at ${width}px and snaps in reduced motion`, async ({ page }) => {
    await page.setViewportSize({ width, height: 530 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/components/sheet")
    await page.getByRole("button", { name: /^Right-to-left layout/ }).click()
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl")

    const trigger = page.getByRole("button", { name: "View matter evidence" })
    const sheet = page.getByRole("dialog", { name: "Matter evidence" })
    const backdrop = page.locator('[data-slot="sheet-overlay"]')
    await trigger.focus()
    await page.keyboard.press("Enter")
    await expect(sheet).toHaveAttribute("data-side", "left")
    await expect(sheet).toHaveCSS("direction", "rtl")
    await expect(sheet).toHaveCSS("animation-name", "none")
    await expect(backdrop).toHaveCSS("animation-name", "none")
    const bounds = (await sheet.boundingBox())!
    expect(bounds.x).toBe(0)
    expect(bounds.width).toBeLessThan(width)
    await expect(sheet.getByRole("region", { name: "Evidence documents" })).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await expect(sheet.getByRole("button", { name: "Close", exact: true })).toBeFocused()
    await page.keyboard.press("Space")
    await expect(sheet).toHaveCount(0)
    await expect(backdrop).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })
}
