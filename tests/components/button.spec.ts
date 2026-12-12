import { expect, test } from "@playwright/test"

test("saves a review from the keyboard and keeps focus through feedback", async ({ page }) => {
  await page.clock.install()
  await page.goto("/components/button")

  const specimen = page.getByRole("region", { name: "Saving a review" })
  const notes = specimen.getByRole("textbox", { name: "Review notes" })
  const button = specimen.getByRole("button")
  const status = specimen.getByRole("status")

  await expect(button).toHaveAccessibleName("Save review")
  await notes.focus()
  await page.keyboard.press("Tab")
  await expect(button).toBeFocused()
  await page.keyboard.press("Enter")

  await expect(button).toHaveAccessibleName("Saving…")
  await expect(button).toBeFocused()
  await expect(button).toBeDisabled()
  await expect(button).toHaveAttribute("aria-busy", "true")
  await expect(status).toHaveText("Saving review.")
  await page.keyboard.press("Space")
  await page.clock.runFor(900)

  await expect(button).toHaveAccessibleName("Review saved")
  await expect(button).toBeFocused()
  await expect(button).not.toHaveAttribute("aria-busy", "true")
  await expect(status).toHaveText("Review saved.")
  await notes.fill("A revised review.")
  await expect(button).toHaveAccessibleName("Save review")
  await expect(button).toBeEnabled()
  await expect(status).toBeEmpty()
})

test("a blank review disables the button and removes it from the tab order", async ({ page }) => {
  await page.goto("/components/button")
  const specimen = page.getByRole("region", { name: "Saving a review" })
  const notes = specimen.getByRole("textbox", { name: "Review notes" })
  const button = specimen.getByRole("button", { name: "Save review" })

  await notes.fill("   ")
  await expect(button).toHaveAttribute("disabled", "")
  await page.keyboard.press("Tab")
  await expect(button).not.toBeFocused()
  await expect(specimen.getByRole("status")).toBeEmpty()
})

test("the icon and padding follow the inline direction", async ({ page }) => {
  await page.goto("/components/button")
  const specimen = page.getByRole("region", { name: "Saving a review" })
  const button = specimen.getByRole("button", { name: "Save review" })
  const icon = button.locator('[data-icon="inline-start"]')
  await expect(icon).toHaveAttribute("aria-hidden", "true")
  const directionToggle = page.getByRole("button", { name: "Right-to-left layout" })

  for (const direction of ["ltr", "rtl"]) {
    if (direction === "rtl") await directionToggle.click()
    await expect(directionToggle).toHaveAttribute("aria-pressed", String(direction === "rtl"))
    await expect.poll(() => icon.evaluate((element) => {
      const button = element.closest("button")!
      const iconRect = element.getBoundingClientRect()
      const buttonRect = button.getBoundingClientRect()
      const style = getComputedStyle(button)
      return {
        iconOnLeft: iconRect.left + iconRect.width / 2 < buttonRect.left + buttonRect.width / 2,
        tighterLeftPadding: parseFloat(style.paddingLeft) < parseFloat(style.paddingRight),
      }
    })).toEqual({
      iconOnLeft: direction === "ltr",
      tighterLeftPadding: direction === "ltr",
    })
  }
})

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`pending feedback with reduced motion set to ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.clock.install()
    await page.goto("/components/button")
    const specimen = page.getByRole("region", { name: "Saving a review" })
    const button = specimen.getByRole("button", { name: "Save review" })
    await button.focus()
    await page.keyboard.press("Space")

    const pending = specimen.getByRole("button", { name: "Saving…" })
    const spinner = pending.locator('[data-slot="spinner"]')
    if (reducedMotion === "reduce") {
      await expect(spinner).toHaveCSS("animation-name", "none")
      await expect(pending).toHaveCSS("transition-property", "none")
    } else {
      await expect(spinner).toHaveCSS("animation-name", "spin")
    }
    await page.clock.runFor(900)
    await expect(specimen.getByRole("status")).toHaveText("Review saved.")
  })
}
