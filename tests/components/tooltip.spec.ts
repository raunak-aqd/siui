import { expect, test } from "@playwright/test"

test.beforeEach(async ({ page }) => {
  await page.goto("/components/tooltip")
})

test("shows the shortcut on keyboard focus and dismisses it with Escape", async ({ page }) => {
  const bookmark = page.getByRole("button", { name: "Bookmark field notes" })
  const hint = page.getByRole("tooltip", { name: "Shortcut: Shift plus B" })

  await expect(bookmark).toBeVisible()
  await expect(hint).toHaveCount(0)
  await page.getByRole("link", { name: "Skip to content" }).press("Enter")
  for (let step = 0; step < 12; step++) {
    await page.keyboard.press("Tab")
    if (await bookmark.evaluate((button) => button === document.activeElement)) break
  }

  await expect(bookmark).toBeFocused()
  await expect(bookmark).toHaveAccessibleDescription("Shortcut: Shift plus B")
  await expect(bookmark).toHaveAttribute("aria-keyshortcuts", "Shift+B")

  await page.keyboard.press("Escape")
  await expect(hint).toHaveCount(0)
  await expect(bookmark).toBeFocused()

  const feedback = page.getByRole("article", { name: "Field notes" }).getByRole("status")
  const icon = bookmark.locator('[data-slot="icon-transition"]')
  await expect(icon).toHaveAttribute("aria-hidden", "true")
  const frame = await icon.boundingBox()
  expect(frame).toMatchObject({ width: 16, height: 16 })
  await page.keyboard.press("Shift+b")
  await expect(bookmark).toHaveAttribute("aria-pressed", "true")
  await expect(feedback).toHaveText("Bookmark saved")
  await expect(icon.locator(":scope > span").last()).toHaveAttribute("data-visible", "true")
  expect(await icon.boundingBox()).toEqual(frame)
  await page.keyboard.press("Enter")
  await expect(bookmark).toHaveAttribute("aria-pressed", "false")
  await expect(feedback).toHaveText("No bookmark saved")
  await expect(icon.locator(":scope > span").first()).toHaveAttribute("data-visible", "true")
  await expect(bookmark).toBeFocused()
})

test("keeps the pointer hint open on hover and supports pointer activation", async ({ page }) => {
  const bookmark = page.getByRole("button", { name: "Bookmark field notes" })
  const popup = page.locator('[data-slot="tooltip-content"]').filter({ hasText: "Bookmark" })

  await bookmark.hover()
  await expect(popup).toBeVisible()
  await expect(popup.getByText("Shift", { exact: true }).first()).toBeVisible()
  await expect(popup.getByText("B", { exact: true }).first()).toBeVisible()
  await popup.hover()
  await expect(popup).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(popup).toBeHidden()

  await bookmark.click()
  await expect(bookmark).toHaveAttribute("aria-pressed", "true")
  const feedback = page.getByRole("article", { name: "Field notes" }).getByRole("status")
  await expect(feedback).toHaveText("Bookmark saved")
})

test("mirrors the layout in RTL and suppresses tooltip animation with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  const bookmark = page.getByRole("button", { name: "Bookmark field notes" })
  await expect(bookmark).toBeVisible()
  await page.getByRole("button", { name: "Right-to-left layout" }).click()

  const card = page.getByRole("article", { name: "Field notes" })
  const title = card.getByRole("heading", { name: "Field notes" })
  await expect(card).toHaveCSS("direction", "rtl")
  const buttonPosition = await bookmark.boundingBox()
  const titlePosition = await title.boundingBox()
  expect(buttonPosition!.x).toBeLessThan(titlePosition!.x)

  await bookmark.focus()
  const popup = page.locator('[data-slot="tooltip-content"]').filter({ hasText: "Bookmark" })
  await expect(popup).toBeVisible()
  await expect(popup).toHaveCSS("direction", "rtl")
  await expect(popup).toHaveCSS("animation-name", "none")
  await expect(popup).toHaveCSS("padding-left", "6px")
  await expect(popup).toHaveCSS("padding-right", "12px")
  await expect(popup.locator('[data-slot="kbd-group"]').first()).toHaveCSS("direction", "ltr")
  await page.keyboard.press("Escape")
  await expect(popup).toHaveCount(0)
})
