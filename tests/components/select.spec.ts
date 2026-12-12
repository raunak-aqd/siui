import { expect, test } from "@playwright/test"

const heading = "Choose matter jurisdiction"
const dubai = "Dubai International Financial Centre"

test("uses the placeholder, keyboard typeahead and selection feedback", async ({ page }) => {
  await page.goto("/components/select")
  const specimen = page.getByRole("region", { name: heading })
  const trigger = specimen.getByRole("combobox", { name: "Jurisdiction" })
  const status = specimen.getByRole("status")

  await expect(trigger).toHaveText("Select a jurisdiction")
  await expect(status).toHaveText("Awaiting jurisdiction")
  await trigger.focus()
  await page.keyboard.press("ArrowDown")
  const list = page.getByRole("listbox")
  await expect(list.getByRole("option", { name: "Abu Dhabi Global Market" })).toBeFocused()
  await page.keyboard.type("du")
  await expect(list.getByRole("option", { name: dubai })).toBeFocused()
  await expect(page.getByText("Awaiting jurisdiction", { exact: true })).toHaveText("Awaiting jurisdiction")
  await page.keyboard.press("Enter")
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveText(dubai)
  await expect(status).toHaveText(`Intake jurisdiction set to ${dubai}.`)

  await trigger.press("Enter")
  await expect(list.getByRole("option", { name: dubai })).toHaveAttribute("aria-selected", "true")
  await page.keyboard.press("ArrowDown")
  await expect(list.getByRole("option", { name: "England and Wales" })).toBeFocused()
  await expect(list.getByRole("option", { name: /Singapore.*Unavailable/ })).toBeDisabled()
  await page.keyboard.press("ArrowDown")
  await expect(list.getByRole("option", { name: "United States" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(list).toBeHidden()
  await expect(trigger).toBeFocused()
  await expect(status).toHaveText(`Intake jurisdiction set to ${dubai}.`)
})

test("opens the portaled list in RTL and retains keyboard selection", async ({ page }) => {
  await page.goto("/components/select")
  const trigger = page.getByRole("region", { name: heading }).getByRole("combobox")
  await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
  await expect(trigger).toHaveCSS("direction", "rtl")
  await trigger.press("ArrowDown")
  const list = page.getByRole("listbox")
  await expect(list).toHaveCSS("direction", "rtl")
  await page.keyboard.press("End")
  await expect(list.getByRole("option", { name: "United States" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveText("United States")
})

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`honors the ${reducedMotion} motion preference`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.goto("/components/select")
    const trigger = page.getByRole("region", { name: heading }).getByRole("combobox")
    if (reducedMotion === "reduce") {
      await expect(trigger).toHaveCSS("transition-property", "none")
    }
    await trigger.press("Enter")
    const list = page.getByRole("listbox")
    if (reducedMotion === "reduce") {
      await expect(list).toHaveCSS("animation-name", "none")
    } else {
      await expect(list).not.toHaveCSS("animation-name", "none")
    }
    await page.keyboard.press("Escape")
    await expect(list).toBeHidden()
    await expect(trigger).toBeFocused()
  })
}
