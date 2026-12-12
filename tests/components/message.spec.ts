import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator } from "@playwright/test"

function documentBox(locator: Locator) {
  return locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x + scrollX, y + scrollY, width, height]
  })
}

function expectSteady(before: number[][], after: number[][]) {
  after.forEach((box, index) => {
    box.forEach((value, coordinate) => {
      expect(Math.abs(value - before[index][coordinate])).toBeLessThanOrEqual(1)
    })
  })
}

for (const rtl of [false, true]) {
  test(`keeps attributed turns and actions steady in ${rtl ? "320 px dark RTL with reduced motion" : "light LTR"}`, async ({ page, context, baseURL }) => {
    const width = rtl ? 320 : 1440
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: rtl ? "reduce" : "no-preference" })
    await context.addCookies([
      { name: "siui-direction", value: rtl ? "rtl" : "ltr", url: baseURL! },
      { name: "siui-mode", value: rtl ? "dark" : "light", url: baseURL! },
    ])
    await page.goto("/components/message")
    const preview = page.getByRole("region", { name: "Live preview" })
    const outgoing = preview.getByRole("article", { name: "Daniel Lee (you)" })
    const incoming = preview.getByRole("article", { name: "Mariam Al Mansouri" })
    const clause = incoming.getByRole("button", { name: "View clause" })
    const save = incoming.getByRole("button", { name: "Save message" })
    const status = incoming.getByRole("status")
    const panel = page.getByRole("dialog", { name: "4.2 Payment and release" })
    const close = panel.getByRole("button", { name: "Close" })
    const nav = page.getByRole("navigation", { name: "Adjacent components" })
    const avatar = incoming.locator("[data-slot=message-avatar]")
    const measure = () => Promise.all([outgoing, avatar, clause, save, nav].map(documentBox))

    await expect(preview).toHaveCSS("direction", rtl ? "rtl" : "ltr")
    await expect(outgoing).toContainText("Does the revised settlement release cover the retention balance?")
    await expect(incoming.locator("time")).toHaveAttribute("datetime", "2026-12-10T10:31:00+04:00")
    await expect(incoming.locator("bdi[lang=ar]")).toHaveAttribute("dir", "rtl")
    await expect(incoming.getByText("AED 80,000")).toHaveAttribute("dir", "ltr")
    await expect(save).toHaveAttribute("aria-pressed", "false")
    await page.evaluate(() => document.fonts.ready.then(() => undefined))

    for (const [turn, inlineEnd] of [[outgoing, true], [incoming, false]] as const) {
      const [rowX, , rowWidth] = await documentBox(turn)
      const [avatarX, , avatarWidth] = await documentBox(turn.locator("[data-slot=message-avatar]"))
      const [contentX, , contentWidth] = await documentBox(turn.locator("[data-slot=message-content]"))
      const [bubbleX, , bubbleWidth] = await documentBox(turn.locator("[data-slot=bubble]"))
      const rightAligned = inlineEnd !== rtl
      expect(rightAligned ? rowX + rowWidth - avatarX - avatarWidth : avatarX - rowX).toBeCloseTo(0, 0)
      expect(rightAligned ? contentX + contentWidth - bubbleX - bubbleWidth : bubbleX - contentX).toBeCloseTo(0, 0)
    }

    const before = await measure()
    await clause.focus()
    await page.keyboard.press("Enter")
    await expect(clause).toHaveAttribute("aria-expanded", "true")
    await expect(close).toBeFocused()
    await expect(panel).toHaveCSS("direction", rtl ? "rtl" : "ltr")
    await expect(panel.getByText("On receipt of the final invoice payment", { exact: false })).toBeVisible()
    if (rtl) await expect(panel).toHaveCSS("transition-property", "none")
    await expect(panel).toHaveCSS("opacity", "1")
    await expect.poll(async () => {
      const [popup, anchor] = await Promise.all([panel.boundingBox(), clause.boundingBox()])
      const side = await panel.getAttribute("data-side")
      const gap = side === "top" ? anchor!.y - popup!.y - popup!.height : popup!.y - anchor!.y - anchor!.height
      return Math.abs(gap - 8)
    }).toBeLessThanOrEqual(1)
    const popup = (await panel.boundingBox())!
    expect(popup.x).toBeGreaterThanOrEqual(0)
    expect(popup.x + popup.width).toBeLessThanOrEqual(width)
    if (!rtl) expect(popup.x).toBeCloseTo((await clause.boundingBox())!.x, 0)
    expectSteady(before, await measure())

    if (rtl) {
      const { violations } = await new AxeBuilder({ page })
        .include('[aria-labelledby="live-preview"], [data-slot="popover-content"]')
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze()
      expect(violations).toEqual([])
    }

    await page.keyboard.press("Escape")
    await expect(clause).toBeFocused()
    await expect(clause).toHaveAttribute("aria-expanded", "false")
    await expect(panel).toHaveCount(0)
    await page.keyboard.press("Tab")
    await expect(save).toBeFocused()
    expect(await save.evaluate((button) => button.matches(":focus-visible"))).toBe(true)
    const scrollBeforeSave = await page.evaluate(() => scrollY)

    await page.keyboard.press("Space")
    await expect(save).toHaveAttribute("aria-pressed", "true")
    await expect(save).toBeFocused()
    await expect(status).toHaveText("Message saved to matter notes.")
    const savedFeedback = incoming.locator('span[aria-hidden=true]').filter({ hasText: "Message saved to matter notes." })
    if (rtl) {
      await expect(savedFeedback).toHaveCSS("transition-property", "none")
      await expect(savedFeedback).toHaveCSS("opacity", "1")
    } else {
      await expect(savedFeedback).toHaveCSS("transition-duration", "0.22s")
    }
    expectSteady(before, await measure())
    expect(await page.evaluate(() => scrollY)).toBe(scrollBeforeSave)

    await page.keyboard.press("Enter")
    await expect(save).toHaveAttribute("aria-pressed", "false")
    await expect(status).toHaveText("Message removed from saved notes.")
    await expect(savedFeedback).toHaveCSS("opacity", "0")
    expectSteady(before, await measure())
    expect(await page.evaluate(() => scrollY)).toBe(scrollBeforeSave)

    if (rtl) {
      await page.addStyleTag({ content: "html { font-size: 200% }" })
      await expect(clause).toHaveCSS("font-size", "28px")
      await page.evaluate(() => document.fonts.ready.then(() => undefined))
      await save.scrollIntoViewIfNeeded()
      const zoomed = await measure()
      expect((await documentBox(clause))[1]).toBeLessThan((await documentBox(save))[1])
      await save.press("Space")
      await expect(status).toHaveText("Message saved to matter notes.")
      expectSteady(zoomed, await measure())
    }
    expect(await preview.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  })
}
