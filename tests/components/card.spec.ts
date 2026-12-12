import { expect, test, type Locator } from "@playwright/test"
import { directionCookie, modeCookie } from "../../components/guide/navigation"

// The pointer press scale is visual only, so compare the layout box: the
// centered scale keeps the visual center, and offset sizes ignore transforms.
function buttonGeometry(preview: Locator) {
  return preview.getByRole("button").evaluateAll((buttons) =>
    buttons.map((button) => {
      const { x, y, width, height } = button.getBoundingClientRect()
      const round = (value: number) => Math.round(value * 100) / 100
      return {
        centerX: round(x + width / 2 + scrollX),
        centerY: round(y + height / 2 + scrollY),
        width: (button as HTMLElement).offsetWidth,
        height: (button as HTMLElement).offsetHeight,
        transform: getComputedStyle(button).transform,
      }
    })
  )
}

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
        for (const skeleton of await card.locator('[data-slot="skeleton"]').all()) {
          await expect(skeleton).toHaveCSS("animation-name", "none")
        }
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
  await expect(active).toHaveCSS("animation-duration", "0.22s")
  await expect(active).toHaveCSS("animation-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)")
})

test("selected controls retain press feedback and stay in place", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  const preview = page.getByRole("region", { name: "Live preview" })
  const pin = preview.getByRole("button", { name: "Pin matter" })
  await pin.press("Space")
  await expect(pin).toHaveAttribute("aria-pressed", "true")
  await page.evaluate(() => document.fonts.ready)
  const before = await buttonGeometry(preview)
  expect(before.map(({ transform }) => transform)).toEqual(Array.from({ length: 4 }, () => "none"))
  expect(await preview.getByRole("button").evaluateAll((buttons) => buttons.map((button) => getComputedStyle(button).scale)))
    .toEqual(Array.from({ length: 4 }, () => "none"))

  for (const button of [preview.getByRole("button", { name: "Loaded" }), pin]) {
    await button.hover()
    await expect(button).toHaveCSS("background-color", "rgb(41, 41, 41)")
    await page.mouse.down()
    await expect(button).toHaveCSS("transition-property", "background-color, color, scale")
    await expect(button).toHaveCSS("transition-duration", "0.22s, 0.22s, 0.14s")
    await expect(button).toHaveCSS("transition-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)")
    await expect(button).toHaveCSS("scale", "0.97")
    await expect(button).toHaveCSS("background-color", "rgb(16, 16, 16)")
    await expect(button).toHaveCSS("color", "rgb(252, 210, 24)")
    await expect(button).toHaveAttribute("aria-pressed", "true")
    expect(await buttonGeometry(preview)).toEqual(before)
    await page.mouse.up()
    expect(await buttonGeometry(preview)).toEqual(before)
    await expect(button).toHaveCSS("scale", "none")
    await expect(button).toHaveCSS("background-color", "rgb(41, 41, 41)")
    expect(await buttonGeometry(preview)).toEqual(before)
  }
  await expect(pin).toHaveAttribute("aria-pressed", "false")
})

test.describe("narrow touch with reduced motion", () => {
  test.use({ viewport: { width: 320, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" })

  test("taps update Card state without changing control geometry", async ({ page }) => {
    const preview = page.getByRole("region", { name: "Live preview" })
    const pin = preview.getByRole("button", { name: "Pin matter" })
    const panel = preview.locator('[data-slot="card-content"]')
    await page.evaluate(() => document.fonts.ready)
    const before = await buttonGeometry(preview)

    for (const label of ["Loading", "Empty", "Loaded", "Pin matter", "Pin matter"]) {
      const trigger = preview.getByRole("button", { name: label })
      const wasPinned = label === "Pin matter" && await trigger.getAttribute("aria-pressed") === "true"
      await trigger.tap()
      expect(await trigger.getAttribute("aria-pressed")).toBe(String(!wasPinned))
      expect(await panel.getAttribute("aria-busy")).toBe(String(label === "Loading"))
      await expect(trigger).toHaveCSS("transition-property", "none")
      expect(await buttonGeometry(preview)).toEqual(before)
    }
  })
})
