import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

function review(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" })
  const trigger = preview.getByRole("button", { name: "Edit review note" })
  const editor = page.getByRole("dialog", { name: "Note on § 8.2" })

  return {
    preview,
    trigger,
    editor,
    note: editor.getByRole("textbox", { name: "Review note" }),
    save: editor.getByRole("button", { name: "Save", exact: true }),
    close: editor.getByRole("button", { name: "Close", exact: true }),
    status: preview.getByRole("status"),
    saved: preview.locator('[aria-hidden="true"] > span').filter({ hasText: "Review note saved" }),
    adjacent: page.getByRole("navigation", { name: "Adjacent components" }),
  }
}

async function geometry(...landmarks: Locator[]) {
  return Promise.all(landmarks.map((locator) => locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return { x: x + window.scrollX, y: y + window.scrollY, width, height }
  })))
}

test("documents and runs editor shortcuts while preserving editing and focus", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto("/components/kbd")
  const { trigger, editor, note, save, close, status } = review(page)

  await trigger.focus()
  await page.keyboard.press("Control+Enter")
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAttribute("aria-expanded", "false")
  await expect(status).toHaveText("No review note")
  await page.keyboard.press("Enter")
  await expect(note).toBeFocused()
  await expect(note).toHaveCSS("outline-style", "solid")
  await expect(editor).toHaveAccessibleDescription(/In this editor, Control or Command plus Enter saves the note/)
  await expect(save).toHaveAttribute("aria-keyshortcuts", "Control+Enter Meta+Enter")
  await expect(close).toHaveAttribute("aria-keyshortcuts", "Escape")
  await expect(save).toBeDisabled()
  await page.keyboard.press("Control+Enter")
  await expect(note).toBeFocused()

  await note.fill("Confirm the notice deadline.")
  await page.keyboard.press("Enter")
  await page.keyboard.type("Check the service address.")
  const original = "Confirm the notice deadline.\nCheck the service address."
  await expect(note).toHaveValue(original)
  await expect(save).toBeEnabled()
  await page.keyboard.press("Tab")
  await expect(close).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(save).toBeFocused()
  await page.keyboard.press("Shift+Tab")
  await page.keyboard.press("Shift+Tab")
  await expect(note).toBeFocused()
  await page.keyboard.press("Control+Enter")
  await expect(status).toHaveText("Review note saved")
  await expect(trigger).toBeFocused()

  await page.keyboard.press("Space")
  await expect(note).toHaveValue(original)
  await note.fill("Unsaved change")
  await page.keyboard.press("Escape")
  await expect(editor).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(note).toHaveValue(original)
  await note.fill("Notify the contract owner.")
  await page.keyboard.press("Meta+Enter")
  await expect(trigger).toBeFocused()
  await trigger.press("Enter")
  await expect(note).toHaveValue("Notify the contract owner.")
  await close.click()
  await expect(trigger).toBeFocused()
})

test("anchors the editor and eases save feedback inside a steady footprint", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 960 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/kbd")
  const { trigger, editor, note, save, status, saved, adjacent } = review(page)
  await page.evaluate(() => document.fonts.ready)
  await trigger.focus()
  const before = await geometry(trigger, adjacent)
  await page.keyboard.press("Enter")
  await expect(note).toBeFocused()
  await expect(editor).toHaveCSS("transition-duration", "0.24s, 0.24s, 0.24s")
  await editor.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)))
  const [opener, popup] = await geometry(trigger, editor)
  expect(popup.x + popup.width).toBeCloseTo(opener.x + opener.width, 0)
  const gap = popup.y > opener.y ? popup.y - (opener.y + opener.height) : opener.y - (popup.y + popup.height)
  expect(gap).toBeCloseTo(8, 0)
  expect(await geometry(trigger, adjacent)).toEqual(before)

  await note.fill("Escalate the renewal window to the contract owner.")
  const midpoint = await saved.evaluateHandle((element) => ({
    opacity: new Promise<number>((resolve) => {
      element.addEventListener("transitionrun", () => {
        const fade = element.getAnimations().find((animation) =>
          animation instanceof CSSTransition && animation.transitionProperty === "opacity"
        )!
        fade.currentTime = Number(fade.effect!.getTiming().duration) / 2
        resolve(Number(getComputedStyle(element).opacity))
      }, { once: true })
    }),
  }))
  await page.keyboard.press("Tab")
  await page.keyboard.press("Tab")
  await expect(save).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(status).toHaveText("Review note saved")
  expect(await geometry(trigger, adjacent)).toEqual(before)
  const opacity = await midpoint.evaluate(({ opacity }) => opacity)
  await midpoint.dispose()
  expect(opacity).toBeGreaterThan(0.5)
  expect(opacity).toBeLessThan(1)
  await expect(saved).toHaveCSS("transition-duration", "0.22s")
  await expect(saved).toHaveCSS("opacity", "1")
  await expect(trigger).toBeFocused()
  expect(await geometry(trigger, adjacent)).toEqual(before)
})

test("fits narrow dark RTL with intact chords and immediate reduced-motion feedback", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 840 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/components/kbd")
  await page.getByRole("button", { name: "Dark mode", exact: true }).click()
  await page.getByRole("button", { name: "Right-to-left layout" }).click()
  const { preview, trigger, editor, note, save, close, status, saved, adjacent } = review(page)
  await expect(page.locator("html")).toHaveClass(/\bdark\b/)
  await expect(preview).toHaveCSS("direction", "rtl")
  await page.evaluate(() => document.fonts.ready)
  await trigger.focus()
  const before = await geometry(trigger, adjacent)
  await page.keyboard.press("Enter")
  await expect(note).toBeFocused()
  await expect(editor).toHaveCSS("direction", "rtl")
  await expect(editor).toHaveCSS("transition-property", "none")
  await expect(save.locator('[data-slot="kbd-group"]')).toHaveCSS("direction", "ltr")
  const [ctrl, enter] = await geometry(save.getByText("Ctrl"), save.getByText("Enter"))
  expect(ctrl.x + ctrl.width).toBeLessThan(enter.x)
  await expect.poll(async () => {
    const [popup] = await geometry(editor)
    return Math.min(popup.x, 320 - popup.x - popup.width)
  }).toBeGreaterThanOrEqual(11)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  const controls = await geometry(note, close, save)
  await note.fill("راجع مهلة الإشعار")
  await expect(note).toHaveCSS("direction", "rtl")
  await note.fill("Confirm notice before renewing.")
  expect(await geometry(note, close, save)).toEqual(controls)
  await expect(note).toHaveCSS("direction", "ltr")
  expect((await new AxeBuilder({ page }).include('[data-slot="popover-content"]').analyze()).violations).toEqual([])
  await save.click()
  await expect(status).toHaveText("Review note saved")
  await expect(saved).toHaveCSS("transition-property", "none")
  await expect(saved).toHaveCSS("opacity", "1")
  await expect(trigger).toBeFocused()
  expect(await geometry(trigger, adjacent)).toEqual(before)
})
