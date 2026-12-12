import { expect, test } from "@playwright/test"
import { directionCookie, modeCookie } from "../../components/guide/navigation"

test.beforeEach(async ({ page }) => {
  await page.goto("/components/card")
  await expect(page.getByRole("heading", { name: "Card", exact: true })).toBeVisible()
})

test("names the matter and preserves keyboard order and focus", async ({ page }) => {
  const preview = page.getByRole("region", { name: "Live preview" })
  const card = preview.getByRole("region", { name: "Matter summary" })
  const pin = card.getByRole("button", { name: "Pin matter" })
  await expect(card.getByRole("heading", { name: "Alder House lease renewal" })).toBeVisible()
  await expect(card.getByText(/Review the revised rent/)).toBeVisible()
  await preview.getByRole("button", { name: "Loaded" }).focus()
  for (const label of ["Loading", "Empty", "Pin matter"]) {
    await page.keyboard.press("Tab")
    await expect(preview.getByRole("button", { name: label })).toBeFocused()
  }
  await expect(pin).toHaveCSS("outline-style", "solid")
  await expect(pin).toHaveCSS("outline-width", "2px")
  await expect(pin).toHaveCSS("box-shadow", "none")
  await page.keyboard.press("Space")
  await expect(pin).toHaveAttribute("aria-pressed", "true")
  await expect(card.getByText("Pinned", { exact: true })).toBeVisible()
  await expect(pin).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(pin).toHaveAttribute("aria-pressed", "false")
  await page.keyboard.press("Shift+Tab")
  await expect(preview.getByRole("button", { name: "Empty" })).toBeFocused()
})

for (const width of [320, 375]) {
  test(`keeps all states aligned in dark RTL at ${width}px with reduced motion`, async ({ baseURL, context, page }) => {
    await context.addCookies([
      { name: directionCookie, value: "rtl", url: baseURL },
      { name: modeCookie, value: "dark", url: baseURL },
    ])
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.reload()
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const preview = page.getByRole("region", { name: "Live preview" })
    const card = preview.getByRole("region", { name: "Matter summary" })
    const pin = card.getByRole("button", { name: "Pin matter" })
    const cardBounds = await card.boundingBox()
    const pinBounds = await pin.boundingBox()
    await expect(card).toHaveCSS("direction", "rtl")
    expect(pinBounds!.x + pinBounds!.width).toBeCloseTo(cardBounds!.x + cardBounds!.width - 16, 0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await preview.getByRole("button", { name: "Loaded" }).focus()
    for (const label of ["Loading", "Empty"]) {
      await page.keyboard.press("Tab")
      const trigger = preview.getByRole("button", { name: label })
      await expect(trigger).toBeFocused()
      await page.keyboard.press("Space")
      await expect(trigger).toBeFocused()
      await expect(trigger).toHaveAttribute("aria-pressed", "true")
      await expect(pin).toBeDisabled()
      await expect(card.getByRole("heading", { name: "Alder House lease renewal" })).toHaveCount(0)
      const active = card.locator('[data-active="true"]')
      await expect(active).toHaveCSS("animation-name", "none")
      await expect(active).toHaveCSS("opacity", "1")
      expect(await card.boundingBox()).toEqual(cardBounds)
      expect(await pin.boundingBox()).toEqual(pinBounds)
      if (label === "Loading") {
        await expect(preview.getByRole("status")).toHaveText("Loading matter summary…")
        await expect(card.locator('[data-slot="card-content"]')).toHaveAttribute("aria-busy", "true")
        await expect(card.locator('[data-slot="skeleton"]').first()).toHaveCSS("animation-name", "none")
      } else {
        await expect(card.getByRole("heading", { name: "No matter selected" })).toBeVisible()
        await expect(preview.getByRole("status")).toHaveText("No matter selected.")
      }
    }
    await page.keyboard.press("Tab")
    await expect(pin).not.toBeFocused()
    await preview.getByRole("button", { name: "Loaded" }).press("Enter")
    await expect(pin).toBeEnabled()
  })
}

test("reveals a changed state with a short opacity animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  const preview = page.getByRole("region", { name: "Live preview" })
  await preview.getByRole("button", { name: "Empty" }).press("Enter")
  await expect(preview.getByRole("heading", { name: "No matter selected" })).toBeVisible()
  const active = preview.locator('[data-active="true"]')
  await expect(active).toHaveCSS("animation-duration", "0.24s")
  await expect(active).toHaveCSS("animation-timing-function", "cubic-bezier(0.2, 0.75, 0.3, 1)")
})
