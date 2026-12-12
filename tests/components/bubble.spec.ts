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
  test(`keeps the handoff attributed and steady in ${rtl ? "narrow dark RTL with reduced motion" : "light LTR"}`, async ({ page, context, baseURL }) => {
    const width = rtl ? 320 : 1440
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: rtl ? "reduce" : "no-preference" })
    if (rtl) {
      await context.addCookies([
        { name: "siui-direction", value: "rtl", url: baseURL! },
        { name: "siui-mode", value: "dark", url: baseURL! },
      ])
    }
    await page.goto("/components/bubble")
    const preview = page.getByRole("region", { name: "Live preview" })
    const thread = preview.getByRole("list", { name: "Handoff conversation" })
    const incoming = thread.getByRole("listitem", { name: "Priya Shah" })
    const outgoing = thread.getByRole("listitem", { name: "Marcus Chen (you)" })
    const reaction = incoming.last().getByRole("button", { name: "Mark Priya Shah’s reply as seen" })
    const reply = incoming.last().locator("[data-slot=bubble-content]").first()
    const note = incoming.last().getByRole("button", { name: "Filing handoff note" })
    const nav = page.getByRole("navigation", { name: "Adjacent components" })
    const panel = page.getByRole("dialog", { name: "Filing handoff note" })
    const close = panel.getByRole("button", { name: "Close note" })
    const measure = () => Promise.all([reaction, note, nav].map(documentBox))
    const expectReactionBelowCopy = async () => {
      const textBottom = await reply.evaluate((element) => {
        const range = document.createRange()
        range.selectNodeContents(element)
        return range.getBoundingClientRect().bottom + scrollY
      })
      const [, reactionTop] = await documentBox(reaction)
      expect(reactionTop).toBeGreaterThanOrEqual(textBottom)
    }

    await expect(preview).toHaveCSS("direction", rtl ? "rtl" : "ltr")
    await expect(thread.getByRole("listitem")).toHaveCount(3)
    await expect(incoming.first()).toContainText("Can you take over Friday’s filing?")
    await expect(outgoing).toContainText("Is the signed authority in the bundle?")
    await expect(incoming.last()).toContainText("The registry closes at 14:00 GST.")
    await expect(note).toHaveAttribute("data-slot", "bubble-content")
    await expect(reaction).toHaveAttribute("aria-pressed", "false")
    await expect(note).toHaveAttribute("aria-expanded", "false")
    await page.evaluate(() => document.fonts.ready.then(() => undefined))

    for (const [turn, align] of [[incoming.first(), "start"], [outgoing, "end"]] as const) {
      const group = turn.locator("[data-slot=bubble-group]")
      const [groupX, , groupWidth] = await documentBox(group)
      const [bubbleX, , bubbleWidth] = await documentBox(group.locator("[data-slot=bubble-content]"))
      const leftAligned = rtl ? align === "end" : align === "start"
      const offset = leftAligned ? bubbleX - groupX : groupX + groupWidth - bubbleX - bubbleWidth
      expect(Math.abs(offset)).toBeLessThanOrEqual(1)
    }
    await expectReactionBelowCopy()

    const before = await measure()
    const restFill = await reaction.evaluate((element) => getComputedStyle(element).backgroundColor)
    await reaction.press("Space")
    await expect(reaction).toBeFocused()
    await expect(reaction).toHaveAttribute("aria-pressed", "true")
    await expect(reaction).toHaveCSS("transition-property", rtl ? "none" : "background-color, color, scale")
    if (!rtl) await expect(reaction).toHaveCSS("transition-duration", "0.22s, 0.22s, 0.14s")
    expectSteady(before, await measure())
    await expect(reaction).not.toHaveCSS("background-color", restFill)
    await reaction.press("Space")
    await expect(reaction).toHaveAttribute("aria-pressed", "false")
    await expect(reaction).toHaveCSS("background-color", restFill)
    expectSteady(before, await measure())

    await page.keyboard.press("Tab")
    await expect(note).toBeFocused()
    await expect(note).toHaveCSS("outline-style", "solid")
    await page.keyboard.press("Enter")
    await expect(note).toHaveAttribute("aria-expanded", "true")
    await expect(close).toBeFocused()
    await expect(panel).toHaveCSS("direction", rtl ? "rtl" : "ltr")
    if (rtl) await expect(panel).toHaveCSS("transition-property", "none")
    await expect(panel).toHaveCSS("opacity", "1")
    await expect.poll(async () => {
      const [popup, anchor] = await Promise.all([panel.boundingBox(), note.boundingBox()])
      const side = await panel.getAttribute("data-side")
      return side === "top" ? anchor!.y - popup!.y - popup!.height : popup!.y - anchor!.y - anchor!.height
    }).toBeCloseTo(8, 0)
    const [popup, anchor] = await Promise.all([panel.boundingBox(), note.boundingBox()])
    expect(popup!.x).toBeGreaterThanOrEqual(0)
    expect(popup!.x + popup!.width).toBeLessThanOrEqual(width)
    if (!rtl) expect(popup!.x - anchor!.x).toBeCloseTo(0, 0)
    expectSteady(before, await measure())

    if (rtl) {
      const { violations } = await new AxeBuilder({ page })
        .include('[aria-labelledby="live-preview"], [data-slot="popover-content"]')
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze()
      expect(violations).toEqual([])
    }

    await page.keyboard.press("Escape")
    await expect(note).toBeFocused()
    await expect(note).toHaveAttribute("aria-expanded", "false")
    await expect(panel).toHaveCount(0)
    expectSteady(before, await measure())
    expect(await preview.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)

    if (rtl) {
      await page.addStyleTag({ content: "html { font-size: 200% }" })
      await reaction.focus()
      await expect(note).toHaveCSS("font-size", "28px")
      await page.evaluate(() => document.fonts.ready.then(() => undefined))
      const zoomed = await measure()
      await reaction.press("Space")
      await expect(reaction).toHaveAttribute("aria-pressed", "true")
      expectSteady(zoomed, await measure())
      await expectReactionBelowCopy()
      expect(await note.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)
      expect(await preview.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
  })
}
