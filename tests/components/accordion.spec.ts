import { expect, test } from "@playwright/test"

const scope = "Confirm the matter scope"
const evidence = "Review the supporting documents"
const signOff = "Prepare the matter for sign-off"

test("exposes named sections and supports keyboard disclosure with visible focus", async ({ page }) => {
  await page.goto("/components/accordion")
  await expect(page.getByRole("heading", { name: "Accordion", exact: true })).toBeVisible()
  const preview = page.getByRole("region", { name: "Live preview" })
  const first = preview.getByRole("button", { name: scope, exact: true })
  const second = preview.getByRole("button", { name: evidence, exact: true })
  const third = preview.getByRole("button", { name: signOff, exact: true })
  await expect(preview.getByRole("region", { name: scope })).toBeVisible()
  await first.focus()
  await page.keyboard.press("Tab")
  await expect(second).toBeFocused()
  await expect(second).toHaveCSS("outline-style", "solid")
  await expect(second).toHaveCSS("outline-width", "2px")
  await page.keyboard.press("Enter")
  await expect(first).toHaveAttribute("aria-expanded", "false")
  await expect(second).toHaveAttribute("aria-expanded", "true")
  await expect(preview.getByRole("region", { name: evidence })).toBeVisible()
  await expect(preview.getByRole("region", { name: scope })).toHaveCount(0)
  await expect(second).toBeFocused()
  await page.keyboard.press("Space")
  await expect(second).toHaveAttribute("aria-expanded", "false")
  await expect(second).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await expect(third).toBeFocused()
  await page.keyboard.press("Home")
  await expect(first).toBeFocused()
})

test("repeats curved disclosure and keeps the trigger in place", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/accordion")
  const preview = page.getByRole("region", { name: "Live preview" })
  const trigger = preview.getByRole("button", { name: scope, exact: true })
  const panel = preview.locator('[data-slot="accordion-content"]').first()
  const initial = await trigger.boundingBox()
  const timings = await panel.evaluateHandle((element) => {
    const events: Array<{ name: string; duration: string; easing: string }> = []
    element.addEventListener("animationstart", (event) => {
      if (!(event instanceof AnimationEvent) || event.target !== element) return
      const style = getComputedStyle(element)
      events.push({ name: event.animationName, duration: style.animationDuration, easing: style.animationTimingFunction })
    })
    return events
  })

  for (let cycle = 0; cycle < 2; cycle++) {
    await trigger.click()
    await expect(panel).toBeHidden()
    await trigger.click()
    await expect(panel).toBeVisible()
    await expect.poll(() => timings.evaluate((events) => events.length)).toBe((cycle + 1) * 2)
    await expect.poll(() => panel.evaluate((element) => element.getAnimations().every((animation) => animation.playState === "finished"))).toBe(true)
    expect(await trigger.boundingBox()).toEqual(initial)
  }

  // Both directions ease out; collapse runs at the 180ms exit tier.
  const close = { name: "siui-accordion-collapse", duration: "0.18s", easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
  const open = { name: "siui-accordion-expand", duration: "0.22s", easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
  expect(await timings.jsonValue()).toEqual([close, open, close, open])
})

for (const width of [320, 375]) {
  test(`snaps in reduced motion and wraps in RTL at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/components/accordion")
    await page.getByRole("button", { name: "Right-to-left layout" }).click()
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
    const preview = page.getByRole("region", { name: "Live preview" })
    const first = preview.getByRole("button", { name: scope })
    await first.focus()
    await page.keyboard.press("ArrowDown")
    const second = preview.getByRole("button", { name: evidence })
    await expect(second).toBeFocused()
    await page.keyboard.press("Space")
    const panel = preview.getByRole("region", { name: evidence })
    await expect(panel).toBeVisible()
    await expect(panel).toHaveCSS("animation-name", "none")
    expect(await panel.evaluate((element) => element.scrollWidth <= element.clientWidth && element.scrollHeight <= element.clientHeight)).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await page.keyboard.press("Space")
    await expect(panel).toHaveCount(0)
    await expect(second).toBeFocused()
  })
}
