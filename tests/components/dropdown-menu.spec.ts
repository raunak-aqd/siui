import { expect, test } from "@playwright/test"

const route = "/components/dropdown-menu"

test("traverses actions, skips disabled exports, and returns focus", async ({ page }) => {
  await page.goto(route)
  const trigger = page.getByRole("button", { name: "Matter actions" })
  const pin = page.getByRole("menuitem", { name: "Pin matter", exact: true })
  const more = page.getByRole("menuitem", { name: "More actions" })
  const feedback = page.getByRole("status").filter({ hasText: "Matter pinned." })

  await trigger.focus()
  await page.keyboard.press("ArrowDown")
  await expect(pin).toBeFocused()
  await expect(page.getByRole("menuitem", { name: "Export matter" })).toBeDisabled()
  await page.keyboard.press("ArrowDown")
  await expect(more).toBeFocused()
  await page.keyboard.press("ArrowUp")
  await expect(pin).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAttribute("aria-expanded", "false")
  await expect(feedback).toHaveCount(0)

  await page.keyboard.press("ArrowDown")
  await expect(pin).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(trigger).toBeFocused()
  await expect(feedback).toBeVisible()
  await expect(page.getByText("Pinned", { exact: true })).toBeVisible()

  await page.keyboard.press("ArrowDown")
  await expect(page.getByRole("menuitem", { name: "Unpin matter" })).toBeFocused()
  await page.keyboard.press("Space")
  await expect(page.getByRole("status").filter({ hasText: "Matter unpinned." })).toBeVisible()
  await expect(page.getByText("Pinned", { exact: true })).toHaveCount(0)
})

for (const direction of ["ltr", "rtl"] as const) {
  test(`opens and closes the submenu with logical arrows in ${direction}`, async ({ page }) => {
    await page.goto(route)
    if (direction === "rtl") {
      await expect(async () => {
        if (await page.locator("html").getAttribute("dir") === "ltr") {
          await page.getByRole("button", { name: "Right-to-left layout", exact: true }).click()
        }
        await expect(page.locator("html")).toHaveAttribute("dir", "rtl", { timeout: 500 })
      }).toPass({ timeout: 5_000 })
    }
    await expect(page.locator("html")).toHaveAttribute("dir", direction)

    const trigger = page.getByRole("button", { name: "Matter actions" })
    const more = page.getByRole("menuitem", { name: "More actions" })
    const review = page.getByRole("menuitem", { name: "Mark as reviewed" })
    const openKey = direction === "rtl" ? "ArrowLeft" : "ArrowRight"
    const closeKey = direction === "rtl" ? "ArrowRight" : "ArrowLeft"

    await trigger.focus()
    await page.keyboard.press("ArrowDown")
    await expect(page.getByRole("menuitem", { name: "Pin matter", exact: true })).toBeFocused()
    await page.keyboard.press("End")
    await expect(more).toBeFocused()
    await page.keyboard.press(openKey)
    await expect(review).toBeFocused()
    await expect(review).toHaveCSS("direction", direction)
    await page.keyboard.press(closeKey)
    await expect(more).toBeFocused()
    await expect(review).toBeHidden()

    await page.keyboard.press(openKey)
    await expect(review).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(trigger).toBeFocused()
    await expect(trigger).toHaveAttribute("aria-expanded", "false")
    await expect(page.getByText("Reviewed", { exact: true })).toBeVisible()
    await expect(page.getByRole("status").filter({ hasText: "Matter marked as reviewed." })).toBeVisible()
  })
}

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`honors ${reducedMotion} motion for both menu levels`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.goto(route)
    const trigger = page.getByRole("button", { name: "Matter actions" })
    const menu = page.getByRole("menu", { name: "Matter actions" })
    const submenu = page.getByRole("menu", { name: "More actions" })
    const animation = reducedMotion === "reduce" ? "none" : /^(?!none$).+/

    await trigger.focus()
    await page.keyboard.press("ArrowDown")
    await expect(page.getByRole("menuitem", { name: "Pin matter", exact: true })).toBeFocused()
    await expect(menu).toHaveCSS("animation-name", animation)
    await page.keyboard.press("End")
    await expect(page.getByRole("menuitem", { name: "More actions" })).toBeFocused()
    await page.keyboard.press("ArrowRight")
    await expect(submenu).toHaveCSS("animation-name", animation)
    await page.keyboard.press("Escape")
    await expect(trigger).toBeFocused()
    await expect(menu).toBeHidden()
    await expect(submenu).toBeHidden()
  })
}
