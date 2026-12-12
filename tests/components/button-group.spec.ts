import { expect, test, type Locator } from "@playwright/test"

import { directionCookie, modeCookie } from "../../components/guide/navigation"

function boxes(locators: Locator[]) {
  return Promise.all(locators.map((locator) => locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x + scrollX, y + scrollY, width, height]
  })))
}

async function finishMotion(locator: Locator) {
  await locator.evaluate(async (element) => {
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
    await Promise.allSettled(element.getAnimations({ subtree: true }).map((animation) => animation.finished))
  })
}

for (const scenario of [
  { width: 1440, mode: "light", dir: "ltr", motion: "no-preference" },
  { width: 320, mode: "dark", dir: "rtl", motion: "reduce" },
] as const) {
  test(`closing actions keep focus and geometry in ${scenario.mode} ${scenario.dir}`, async ({ page, context, baseURL }) => {
    await context.addCookies([
      { name: directionCookie, value: scenario.dir, url: baseURL },
      { name: modeCookie, value: scenario.mode, url: baseURL },
    ])
    await page.setViewportSize({ width: scenario.width, height: 900 })
    await page.emulateMedia({ reducedMotion: scenario.motion })
    await page.goto("/components/button-group")
    await expect(page.locator("html")).toHaveAttribute("dir", scenario.dir)
    await expect(page.locator("html")).toHaveClass(new RegExp(scenario.mode))
    await page.evaluate(() => document.fonts.ready.then(() => undefined))

    const preview = page.getByRole("region", { name: "Live preview" })
    const browse = preview.getByRole("group", { name: "Browse closing documents" })
    const previous = browse.getByRole("button", { name: "Previous document" })
    const next = browse.getByRole("button", { name: "Next document" })
    const actions = preview.getByRole("group", { name: "Document review actions" })
    const mark = actions.getByRole("button", { name: "Mark reviewed" })
    const more = actions.getByRole("button", { name: "More review actions" })
    const status = preview.getByRole("status")
    const menu = page.getByRole("menu", { name: "More review actions" })
    const nav = page.getByRole("navigation", { name: "Adjacent components" })
    const flag = menu.getByRole("menuitem", { name: "Flag for follow-up" })
    const returnToReview = menu.getByRole("menuitem", { name: "Return to review" })
    const anchors = [previous, next, mark, more, nav]
    const original = await boxes(anchors)

    async function expectSteady() {
      const current = await boxes(anchors)
      for (const [index, box] of current.entries()) {
        box.forEach((value, axis) => {
          expect(Math.abs(value - original[index][axis])).toBeLessThanOrEqual(1)
        })
      }
    }

    const rtl = scenario.dir === "rtl"
    expect(original[0][0] > original[1][0]).toBe(rtl)
    expect(original[2][0] > original[3][0]).toBe(rtl)
    for (const [, , width, height] of original.slice(0, 4)) {
      expect(Math.min(width, height)).toBeGreaterThanOrEqual(44)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(scenario.width)
    await expect(more).toHaveCSS(rtl ? "border-right-width" : "border-left-width", "0px")
    await expect(more).toHaveCSS(rtl ? "border-bottom-left-radius" : "border-bottom-right-radius", "8px")
    await expect(previous.locator("svg")).toHaveCSS("rotate", rtl ? "180deg" : "none")
    await expect(status).toHaveText("Escrow release instructions. Awaiting review.")
    await expect(previous).toBeDisabled()
    const restingTriggerBorder = await more.evaluate((el) => getComputedStyle(el).borderInlineEndColor)

    await previous.focus()
    await page.keyboard.press("Tab")
    await expect(next).toBeFocused()
    await expect(next).toHaveCSS("outline-width", "2px")
    await expect(next).toHaveCSS("z-index", "10")
    await page.keyboard.press("Tab")
    await expect(mark).toBeFocused()
    await page.keyboard.press("Space")
    await expect(status).toHaveText("Escrow release instructions. Reviewed for closing.")
    await expect(mark).toBeDisabled()
    await expect(mark).toBeFocused()
    await expectSteady()

    await page.keyboard.press("Tab")
    await expect(more).toBeFocused()
    await expect(more).toHaveCSS("border-inline-end-color", restingTriggerBorder)
    await expect(more).toHaveCSS("outline-width", "2px")
    await page.keyboard.press("ArrowDown")
    await expect(flag).toBeFocused()
    await expect(menu).toHaveAttribute("dir", scenario.dir)
    await expect(more.locator("svg")).toHaveCSS("rotate", "180deg")
    await finishMotion(menu)
    const menuBox = (await menu.boundingBox())!
    const triggerBox = (await more.boundingBox())!
    expect(Math.abs(rtl ? menuBox.x - triggerBox.x : menuBox.x + menuBox.width - triggerBox.x - triggerBox.width)).toBeLessThanOrEqual(1)
    await expect(menu).toHaveCSS("transition-property", scenario.motion === "reduce" ? "none" : "opacity, scale, --siui-overlay-travel")
    await page.keyboard.press("Escape")
    await expect(more).toBeFocused()
    await page.keyboard.press("ArrowDown")
    await expect(flag).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(status).toHaveText("Escrow release instructions. Follow-up needed before release.")
    await expectSteady()
    await expect(more).toBeFocused()

    await next.press("Enter")
    const title = preview.getByRole("heading", { name: "Landlord consent to assignment" })
    await expect(title).toBeVisible()
    await expect(preview.getByRole("heading", { name: "Escrow release instructions" })).toHaveCount(0)
    await expect(status).toHaveText("Landlord consent to assignment. Awaiting review.")
    await expect(next).toBeDisabled()
    await expect(next).toBeFocused()
    await expect(mark).toBeEnabled()
    await expectSteady()

    await previous.press("Enter")
    await expect(status).toHaveText("Escrow release instructions. Follow-up needed before release.")
    await more.press("ArrowDown")
    await expect(flag).toBeDisabled()
    await expect(returnToReview).toBeFocused()
    await page.keyboard.press("Space")
    await expect(status).toHaveText("Escrow release instructions. Awaiting review.")
    await expect(more).toBeFocused()
    await finishMotion(preview)
    await expectSteady()
  })
}
