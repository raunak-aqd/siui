import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Locator } from "@playwright/test"
import { everySide, hitAreaProbes } from "../hit-area"

function geometry(...landmarks: Locator[]) {
  return Promise.all(landmarks.map((landmark) => landmark.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x, y, width, height].map((value) => Math.round(value))
  })))
}

test("shows contract changes with one stable pressed action and reversible feedback", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/toggle")
  await page.evaluate(() => document.fonts.ready)
  const preview = page.getByRole("region", { name: "Live preview" })
  const toggle = preview.getByRole("button", { name: "Show changes", exact: true })
  const noteLink = preview.getByRole("link", { name: "Review note" })
  const note = preview.getByRole("complementary", { name: "Review note" })
  const clause = preview.getByRole("region", { name: "§ 8.2 Renewal notice" })
  const deleted = clause.getByRole("deletion")
  const added = clause.getByRole("insertion")
  const landmarks = [toggle, noteLink, note, page.getByRole("navigation", { name: "Adjacent components" })]

  await preview.scrollIntoViewIfNeeded()
  await expect(toggle).toHaveAttribute("aria-pressed", "false")
  await expect(toggle).toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
  await expect(deleted).toHaveCount(0)
  const before = await geometry(...landmarks)

  const checkmark = toggle.locator('[data-slot="icon-transition"] > span').last()
  await checkmark.evaluate((layer) => {
    layer.addEventListener("transitionrun", () => {
      const fade = layer.getAnimations().find((animation) =>
        animation instanceof CSSTransition && animation.transitionProperty === "opacity")
      if (!fade) return
      fade.currentTime = 80
      layer.setAttribute("data-sampled-opacity", getComputedStyle(layer).opacity)
    }, { once: true })
  })
  await toggle.click()
  await expect(toggle).toHaveAttribute("aria-pressed", "true")
  await expect(deleted).toHaveText("Removed: 30 days")
  await expect(added).toHaveText("Added: 60 days")
  await expect(checkmark).toHaveAttribute("data-sampled-opacity", /^0\.[1-9]/)
  expect(await geometry(...landmarks)).toEqual(before)

  // Reverse before waiting for the icon to settle.
  await page.keyboard.press("Space")
  await expect(toggle).toBeFocused()
  await expect(toggle).toHaveCSS("outline-style", "solid")
  await expect(toggle).toHaveCSS("outline-width", "2px")
  await expect(toggle).toHaveAttribute("aria-pressed", "false")
  await expect(deleted).toHaveCount(0)
  await page.keyboard.press("Enter")
  await expect(toggle).toBeFocused()
  await expect(toggle).toHaveAttribute("aria-pressed", "true")
  await expect(toggle).toHaveCSS("background-color", "rgb(23, 23, 23)")
  await expect(toggle).toHaveCSS("color", "rgb(252, 210, 24)")
  await expect(checkmark).toHaveCSS("opacity", "1")
  expect(await geometry(...landmarks)).toEqual(before)

  await page.keyboard.press("Tab")
  await expect(noteLink).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(note.getByRole("heading")).toBeFocused()
})

test("keeps wrapped content and neighbors steady in narrow dark RTL with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/components/toggle")
  await page.getByRole("button", { name: "Dark mode" }).click()
  await page.getByRole("button", { name: /^Right-to-left layout/ }).click()
  const preview = page.getByRole("region", { name: "Live preview" })
  const toggle = preview.getByRole("button", { name: "Show changes", exact: true })
  const noteLink = preview.getByRole("link", { name: "Review note" })
  const note = preview.getByRole("complementary", { name: "Review note" })
  const clause = preview.getByRole("region", { name: "§ 8.2 Renewal notice" })
  const mark = toggle.locator('[data-slot="icon-transition"]')
  const landmarks = [toggle, noteLink, note, page.getByRole("navigation", { name: "Adjacent components" })]

  await expect(page.locator("html")).toHaveClass(/\bdark\b/)
  await expect(toggle).toHaveCSS("direction", "rtl")
  await page.evaluate(() => document.fonts.ready)
  const [icon, label] = await Promise.all([mark.boundingBox(), toggle.getByText("Show changes").boundingBox()])
  expect(icon!.x).toBeGreaterThan(label!.x)

  for (const doubledText of [false, true]) {
    if (doubledText) {
      await page.addStyleTag({ content: "html { font-size: 200%; }" })
      await page.evaluate(async () => {
        await new Promise(requestAnimationFrame)
        await document.fonts.ready
        await new Promise(requestAnimationFrame)
      })
    }
    await noteLink.focus()
    await page.keyboard.press("Shift+Tab")
    await expect(toggle).toBeFocused()
    const before = await geometry(...landmarks)

    await page.keyboard.press("Space")
    await expect(toggle).toHaveAttribute("aria-pressed", "true")
    await expect(toggle).toHaveCSS("transition-property", "none")
    await expect(toggle).toHaveCSS("outline-color", "rgb(252, 210, 24)")
    await expect(mark.locator("span").last()).toHaveCSS("opacity", "1")
    await expect(clause.getByRole("insertion")).toHaveCSS("background-color", "rgb(58, 50, 28)")
    expect(await geometry(...landmarks)).toEqual(before)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

    if (!doubledText) {
      const results = await new AxeBuilder({ page }).include('[aria-labelledby="live-preview"]').withTags([
        "wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa",
      ]).analyze()
      expect(results.violations).toEqual([])
    }

    await page.keyboard.press("Enter")
    await expect(toggle).toHaveAttribute("aria-pressed", "false")
    await expect(clause.getByRole("deletion")).toHaveCount(0)
    await expect(toggle).toBeFocused()
    expect(await geometry(...landmarks)).toEqual(before)
  }
})

test("extends a small Toggle to a centered 40px hit area", async ({ page }) => {
  await page.goto("/components/toggle")
  const toggle = page.getByRole("region", { name: "Live preview" }).getByRole("button", { name: "Show changes", exact: true })
  // The specimen enlarges its Toggle; return it to the 28px sm height to probe the primitive.
  await toggle.evaluate((element: HTMLElement) => Object.assign(element.style, { minHeight: "0", height: "28px" }))
  const probes = await hitAreaProbes(toggle)
  expect(probes.height).toBe(28)
  expect(probes.inside).toEqual(everySide(true))
  expect(probes.outside).toEqual(everySide(false))
  const box = (await toggle.boundingBox())!
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2 + 19)
  await expect(toggle).toHaveAttribute("aria-pressed", "true")
})
