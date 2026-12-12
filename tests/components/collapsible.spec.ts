import { expect, test, type Locator } from "@playwright/test"

import { directionCookie, modeCookie } from "../../components/guide/navigation"

async function bounds(locator: Locator) {
  return locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x + scrollX, y + scrollY, width, height]
  })
}

for (const scenario of [
  { width: 1440, mode: "light", dir: "ltr", motion: "no-preference" },
  { width: 320, mode: "dark", dir: "rtl", motion: "reduce" },
] as const) {
  test(`reveals evidence with steady landmarks in ${scenario.mode} ${scenario.dir}`, async ({ page, context, baseURL }) => {
    await context.addCookies([
      { name: directionCookie, value: scenario.dir, url: baseURL },
      { name: modeCookie, value: scenario.mode, url: baseURL },
    ])
    await page.setViewportSize({ width: scenario.width, height: 900 })
    await page.emulateMedia({ reducedMotion: scenario.motion })
    await page.goto("/components/collapsible")
    await expect(page.locator("html")).toHaveAttribute("dir", scenario.dir)
    await expect(page.locator("html")).toHaveClass(new RegExp(scenario.mode))
    await page.evaluate(() => document.fonts.ready.then(() => undefined))

    const preview = page.getByRole("region", { name: "Live preview" })
    const finding = preview.getByText("The landlord received the signed renewal notice", { exact: false })
    const trigger = preview.getByRole("button", { name: "Evidence details" })
    const panel = preview.locator('[data-slot="collapsible-content"]')
    const evidence = preview.getByRole("list", { name: "Evidence details" })
    const caret = trigger.locator("svg").last()
    const nav = page.getByRole("navigation", { name: "Adjacent components" })

    await expect(trigger).toHaveAttribute("aria-expanded", "false")
    await expect(panel).toHaveAttribute("id", (await trigger.getAttribute("aria-controls"))!)
    await expect(panel).toHaveAttribute("inert", "")
    await expect(panel).toHaveCSS("height", "0px")
    await expect(evidence).toHaveCount(0)

    await page.getByRole("link", { name: "All components" }).focus()
    await page.keyboard.press("Tab")
    await expect(trigger).toBeFocused()
    await expect(trigger).toHaveCSS("outline-width", "2px")
    await expect(trigger).toHaveCSS("outline-style", "solid")

    const original = await Promise.all([bounds(trigger), bounds(finding), bounds(nav)])
    const scroll = await page.evaluate(() => [scrollX, scrollY])
    const [iconBox, caretBox] = await Promise.all([trigger.locator("svg").first().boundingBox(), caret.boundingBox()])
    expect(iconBox!.x > caretBox!.x).toBe(scenario.dir === "rtl")
    expect(original[0][3]).toBeGreaterThanOrEqual(44)

    await page.keyboard.press("Enter")
    await expect(trigger).toHaveAttribute("aria-expanded", "true")
    await expect(trigger).toBeFocused()
    await expect(panel).not.toHaveAttribute("inert")
    await expect(evidence.getByRole("listitem")).toHaveText([
      /Executed lease.*Requires written notice/,
      /Landlord acknowledgment.*confirmed receipt/,
    ])
    if (scenario.motion === "reduce") {
      expect(await panel.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0)
    }
    await expect(caret).toHaveCSS("rotate", "180deg")
    expect(await page.evaluate(() => [scrollX, scrollY])).toEqual(scroll)
    expect(await Promise.all([bounds(trigger), bounds(finding)])).toEqual(original.slice(0, 2))
    const openHeight = (await bounds(panel))[3]
    expect(openHeight).toBeGreaterThan(0)
    expect((await bounds(nav))[1] - original[2][1]).toBeCloseTo(openHeight, 0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(scenario.width)

    await page.keyboard.press("Space")
    await expect(trigger).toHaveAttribute("aria-expanded", "false")
    await expect(trigger).toBeFocused()
    await expect(evidence).toHaveCount(0)
    await expect(panel).toHaveCSS("height", "0px")
    expect(await Promise.all([bounds(trigger), bounds(finding), bounds(nav)])).toEqual(original)

    if (scenario.motion === "no-preference") {
      const frame = await trigger.evaluate(async (button: HTMLButtonElement) => {
        const panel = document.getElementById(button.getAttribute("aria-controls")!)!
        const reveal = panel.firstElementChild!
        const height = () => reveal.getBoundingClientRect().height
        const triggerTop = button.getBoundingClientRect().top
        const beforeScroll = scrollY

        button.click()
        await Promise.resolve()
        const opening = reveal.getAnimations().find((animation) =>
          animation instanceof CSSTransition && animation.transitionProperty === "grid-template-rows",
        )!
        const duration = opening.effect!.getTiming().duration as number
        opening.currentTime = duration / 2
        const openingHeight = height()
        button.click()
        await Promise.resolve()
        const exit = {
          expanded: button.getAttribute("aria-expanded"),
          inert: panel.inert,
          height: height(),
          steady: button.getBoundingClientRect().top === triggerTop && scrollY === beforeScroll,
          focused: document.activeElement === button,
        }
        await Promise.all(reveal.getAnimations().map((animation) => animation.finished))
        return { duration, openingHeight, exit, finalHeight: height() }
      })
      expect(frame.duration).toBe(220)
      expect(frame.openingHeight).toBeGreaterThan(0)
      expect(frame.openingHeight).toBeLessThan(openHeight)
      expect(frame.exit).toEqual({ expanded: "false", inert: true, height: frame.openingHeight, steady: true, focused: true })
      expect(frame.finalHeight).toBe(0)
    }

    await page.keyboard.press("Tab")
    await expect(nav.getByRole("link").first()).toBeFocused()
  })
}
