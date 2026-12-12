import { expect, test, type Locator } from "@playwright/test"

function layout(scope: Locator, selectors: string[]) {
  return scope.evaluate((element, selectors) => ({
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
    elements: selectors.flatMap((selector) =>
      Array.from(element.querySelectorAll(selector), (node) => node.getBoundingClientRect().toJSON()),
    ),
  }), selectors)
}

test("validates both required fields in order and resets cancelled drafts", async ({ page }) => {
  await page.goto("/components/dialog")
  const trigger = page.getByRole("button", { name: "Edit matter details" })
  const dialog = page.getByRole("dialog", { name: "Edit matter details" })
  const name = dialog.getByRole("textbox", { name: "Matter name" })
  const reference = dialog.getByRole("textbox", { name: "Reference" })
  const summary = dialog.getByRole("textbox", { name: "Summary" })
  const save = dialog.getByRole("button", { name: "Save changes" })
  const errors = dialog.locator('[data-slot="matter-field-error"]')

  await trigger.press("Enter")
  await expect(name).toBeFocused()
  await name.fill("")
  await reference.fill("   ")
  await summary.fill("Unsaved draft")
  await save.press("Enter")
  await expect(name).toBeFocused()
  await expect(name).toHaveCSS("outline-style", "solid")
  await expect(name).toHaveAttribute("aria-invalid", "true")
  await expect(reference).toHaveAttribute("aria-invalid", "true")
  await expect(name).toHaveAccessibleDescription("Enter a matter name.")
  await expect(reference).toHaveAccessibleDescription("Enter a matter reference.")
  await expect(errors.filter({ visible: true })).toHaveCount(2)
  await expect(summary).toHaveValue("Unsaved draft")

  await name.fill("  ")
  await expect(name).toHaveAttribute("aria-invalid", "true")
  await name.fill("Draft renewal")
  await expect(name).not.toHaveAttribute("aria-invalid")
  await expect(name).not.toHaveAttribute("aria-describedby")
  await name.press("Enter")
  await expect(reference).toBeFocused()
  await expect(reference).toHaveAttribute("aria-invalid", "true")
  await reference.fill("MAT-0300")
  await expect(reference).not.toHaveAttribute("aria-invalid")
  await expect(reference).not.toHaveAttribute("aria-describedby")
  await expect(errors.filter({ visible: true })).toHaveCount(0)

  await reference.fill("")
  await reference.press("Enter")
  await expect(reference).toHaveAttribute("aria-invalid", "true")
  await page.keyboard.press("Tab")
  await expect(summary).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused()
  await page.keyboard.press("Space")
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(name).toBeFocused()
  await expect(name).toHaveValue("Alder House lease")
  await expect(reference).toHaveValue("MAT-0248")
  await expect(summary).toHaveValue("Review the draft lease and prepare comments for the client.")
  await expect(reference).not.toHaveAttribute("aria-invalid")
  await expect(reference).not.toHaveAttribute("aria-describedby")
  await expect(errors.filter({ visible: true })).toHaveCount(0)
  await page.keyboard.press("Escape")
  await expect(trigger).toBeFocused()
})

for (const { theme, reducedMotion } of [
  { theme: "light", reducedMotion: "no-preference" },
  { theme: "dark", reducedMotion: "reduce" },
] as const) {
  test(`reserves wrapped RTL errors at 375px in ${theme} mode with motion set to ${reducedMotion}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.emulateMedia({ reducedMotion })
    await page.goto("/components/dialog")
    if (theme === "dark") await page.getByRole("button", { name: "Dark mode" }).click()
    await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
    await page.getByRole("button", { name: "Edit matter details" }).click()
    const dialog = page.getByRole("dialog", { name: "Edit matter details" })
    const name = dialog.getByRole("textbox", { name: "Matter name" })
    const reference = dialog.getByRole("textbox", { name: "Reference" })
    const errors = dialog.locator('[data-slot="matter-field-error"]')

    await expect(dialog).toHaveCSS("direction", "rtl")
    await expect(reference).toHaveCSS("direction", "ltr")
    await dialog.evaluate(async (element) => {
      await document.fonts.ready
      await Promise.all(element.getAnimations().map((animation) => animation.finished))
    })
    await errors.locator("span").evaluateAll((messages) => {
      messages[0].textContent = "أدخل الاسم الكامل للمسألة القانونية كما يظهر في المستندات الرسمية حتى يتمكن فريق العمل من التعرف على المسألة بسهولة."
      messages[1].textContent = "أدخل الرقم المرجعي الكامل للمسألة القانونية كما يظهر في سجل القضايا الداخلي حتى يتمكن الفريق من العثور عليها بسرعة."
    })
    const geometry = () => layout(dialog, ["form", "label", "input", "textarea", '[data-slot="matter-field-error"]', "button"])
    const initial = await geometry()
    expect(initial.scrollWidth).toBe(initial.clientWidth)
    await name.fill("")
    await reference.fill("")
    await dialog.getByRole("button", { name: "Save changes" }).press("Enter")
    await expect(name).toBeFocused()
    expect(await geometry()).toEqual(initial)
    for (const error of await errors.all()) {
      await expect(error).toHaveCSS("transition-property", reducedMotion === "reduce" ? "none" : "opacity, visibility")
      if (reducedMotion !== "reduce") {
        await expect(error).toHaveCSS("transition-duration", "0.25s")
        await expect(error).toHaveCSS("transition-timing-function", /cubic-bezier|ease-out/)
      }
      await expect(error).toHaveCSS("opacity", "1")
      expect(await error.evaluate((element) => {
        const range = document.createRange()
        range.selectNodeContents(element.querySelector("span")!)
        const bounds = element.getBoundingClientRect()
        const lines = Array.from(range.getClientRects())
        return lines.length > 1 && lines.every((line) =>
          line.left >= bounds.left && line.right <= bounds.right && line.bottom <= bounds.bottom,
        )
      })).toBe(true)
    }
    await name.fill("Alder House lease")
    await reference.fill("MAT-0248")
    await expect(errors.filter({ visible: true })).toHaveCount(0)
    expect(await geometry()).toEqual(initial)
  })
}

test("reserves the save confirmation footprint at 320px RTL", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto("/components/dialog")
  await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
  await page.evaluate(() => document.fonts.ready)
  const preview = page.getByRole("region", { name: "Live preview" })
  const trigger = preview.getByRole("button", { name: "Edit matter details" })
  const dialog = page.getByRole("dialog", { name: "Edit matter details" })
  const status = preview.getByRole("status")
  const geometry = () => layout(preview, ["section", "h2", '[data-slot="matter-actions"]', "button"])

  await expect(preview).toHaveCSS("direction", "rtl")
  await expect(status).toBeEmpty()
  const initial = await geometry()
  await trigger.press("Enter")
  await dialog.getByRole("button", { name: "Save changes" }).press("Enter")
  await expect(trigger).toBeFocused()
  await expect(status).toHaveText("Matter details saved.")
  await expect(status).toBeVisible()
  expect(await geometry()).toEqual(initial)
  await trigger.press("Enter")
  await expect(dialog.getByRole("textbox", { name: "Matter name" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(trigger).toBeFocused()
  await expect(status).toBeEmpty()
  expect(await geometry()).toEqual(initial)
})
