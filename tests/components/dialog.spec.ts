import { expect, test } from "@playwright/test"

test.beforeEach(async ({ page }) => {
  await page.goto("/components/dialog")
})

test("traps keyboard focus and restores it after Escape and Cancel", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Edit matter details" })
  const dialog = page.getByRole("dialog", { name: "Edit matter details" })
  const name = dialog.getByRole("textbox", { name: "Matter name" })
  const cancel = dialog.getByRole("button", { name: "Cancel" })
  const save = dialog.getByRole("button", { name: "Save changes" })

  await trigger.focus()
  await page.keyboard.press("Enter")
  await expect(dialog).toHaveAccessibleDescription("Update the matter name, reference, and summary.")
  await expect(name).toBeFocused()
  await page.keyboard.press("Shift+Tab")
  await expect(save).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(name).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(dialog.getByRole("textbox", { name: "Reference" })).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(dialog.getByRole("textbox", { name: "Summary" })).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(cancel).toBeFocused()
  await name.fill("Discarded edit")
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()

  await page.keyboard.press("Enter")
  await expect(name).toHaveValue("Alder House lease")
  await name.fill("Another discarded edit")
  await page.keyboard.press("Tab")
  await page.keyboard.press("Tab")
  await page.keyboard.press("Tab")
  await expect(cancel).toBeFocused()
  await page.keyboard.press("Space")
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
  await expect(page.getByRole("heading", { name: "Alder House lease" })).toBeVisible()
  await expect(page.getByText("Matter details saved.", { exact: true })).toHaveCount(0)
})

test("validates required fields and announces a local save", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Edit matter details" })
  const dialog = page.getByRole("dialog", { name: "Edit matter details" })
  const name = dialog.getByRole("textbox", { name: "Matter name" })

  await trigger.click()
  await name.fill("   ")
  await name.press("Enter")
  await expect(name).toBeFocused()
  await expect(dialog).toBeVisible()
  await name.fill("Alder House renewal")
  await dialog.getByRole("textbox", { name: "Reference" }).fill("MAT-0251")
  await dialog.getByRole("textbox", { name: "Summary" }).fill("Check the revised renewal terms.")
  await dialog.getByRole("button", { name: "Save changes" }).press("Enter")
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
  await expect(page.getByRole("status").filter({ hasText: "Matter details saved." })).toBeVisible()
  await expect(page.getByRole("heading", { name: "Alder House renewal" })).toBeVisible()
  await expect(page.getByText("MAT-0251", { exact: true })).toBeVisible()
  await expect(page.getByText("Check the revised renewal terms.", { exact: true })).toBeVisible()
  await trigger.click()
  await expect(name).toHaveValue("Alder House renewal")
  await expect(dialog.getByRole("textbox", { name: "Reference" })).toHaveValue("MAT-0251")
})

test("inherits RTL in the portal and mirrors the action row", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 })
  await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  const trigger = page.getByRole("button", { name: "Edit matter details" })
  await trigger.click()

  const dialog = page.getByRole("dialog", { name: "Edit matter details" })
  await expect(dialog).toHaveCSS("direction", "rtl")
  await expect(dialog.getByRole("textbox", { name: "Reference" })).toHaveCSS("direction", "ltr")
  await expect(dialog.getByRole("textbox", { name: "Matter name" })).toBeFocused()
  await expect.poll(async () => {
    const cancel = await dialog.getByRole("button", { name: "Cancel" }).boundingBox()
    const save = await dialog.getByRole("button", { name: "Save changes" }).boundingBox()
    return Boolean(cancel && save && save.x < cancel.x)
  }).toBe(true)
  await page.keyboard.press("Escape")
  await expect(trigger).toBeFocused()
})

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`applies the ${reducedMotion} motion preference to the panel and overlay`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    const trigger = page.getByRole("button", { name: "Edit matter details" })
    await trigger.click()

    const dialog = page.getByRole("dialog", { name: "Edit matter details" })
    const overlay = page.locator('[data-slot="dialog-overlay"]:has(+ [data-matter-editor])')
    for (const surface of [dialog, overlay]) {
      if (reducedMotion === "reduce") {
        await expect(surface).toHaveCSS("animation-name", "none")
      } else {
        await expect(surface).not.toHaveCSS("animation-name", "none")
      }
    }
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })
}
