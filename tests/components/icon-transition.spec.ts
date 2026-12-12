import { expect, test, type Locator } from "@playwright/test"

function geometry(locator: Locator) {
  return locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return { x: x + window.scrollX, y: y + window.scrollY, width, height }
  })
}

// A hidden layer rests at scale 0.8 around its center, so compare its untransformed slot.
function slot(locator: Locator) {
  return locator.evaluate((element: HTMLElement) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    const cx = x + width / 2 + window.scrollX
    const cy = y + height / 2 + window.scrollY
    const w = element.offsetWidth
    const h = element.offsetHeight
    return { x: cx - w / 2, y: cy - h / 2, width: w, height: h }
  })
}

for (const mode of ["light", "dark"]) {
  for (const dir of ["ltr", "rtl"]) {
    for (const reducedMotion of ["no-preference", "reduce"] as const) {
      test(`icon transitions preserve semantics and geometry in ${mode} ${dir} with ${reducedMotion}`, async ({ page, baseURL }) => {
        await page.context().addCookies([
          { name: "siui-mode", value: mode, url: baseURL! },
          { name: "siui-direction", value: dir, url: baseURL! },
        ])
        await page.emulateMedia({ reducedMotion })
        if (dir === "rtl") await page.setViewportSize({ width: 320, height: 812 })
        await page.goto("/design/iconography")
        await expect(page.locator("html")).toHaveAttribute("dir", dir)
        await expect(page.locator("html")).toHaveClass(new RegExp(`\\b${mode}\\b`))

        const demo = page.getByRole("region", { name: "Icon transitions" })
        const pin = demo.getByRole("button", { name: "Pin matter", exact: true })
        const details = demo.getByRole("button", { name: "Matter details", exact: true })
        const pair = pin.locator('[data-slot="icon-transition"]')
        const caret = details.locator('[data-slot="icon-rotation"]')
        const off = pair.locator(":scope > span").nth(0)
        const on = pair.locator(":scope > span").nth(1)
        const glyph = caret.locator(":scope > span")
        const content = demo.getByText("Northstar renewal is awaiting legal review.")
        const reduced = reducedMotion === "reduce"

        await expect(pair).toHaveAttribute("aria-hidden", "true")
        await expect(caret).toHaveAttribute("aria-hidden", "true")
        await expect(pair.locator("svg")).toHaveCount(2)
        await expect(caret.locator("svg")).toHaveCount(1)
        await expect(pin).toHaveAttribute("aria-pressed", "false")
        await expect(details).toHaveAttribute("aria-expanded", "false")
        await expect(content).toHaveAttribute("id", (await details.getAttribute("aria-controls"))!)
        await expect(content).toBeHidden()
        await expect(on).toHaveCSS("filter", reduced ? "none" : "blur(2px)")
        await expect(on).toHaveCSS("scale", reduced ? "none" : "0.8")
        await expect(off).toHaveCSS("scale", reduced ? "none" : "1")
        await expect(off).toHaveCSS("opacity", "1")
        await expect(on).toHaveCSS("opacity", "0")
        await expect(glyph).toHaveCSS("transform", "none")

        for (const layer of [off, on, glyph]) {
          if (reduced) {
            await expect(layer).toHaveCSS("transition-property", "none")
          } else {
            await expect(layer).toHaveCSS("transition-duration", "0.22s")
            if (layer !== glyph) await expect(layer).toHaveCSS("transition-property", "opacity, filter, scale")
            await expect(layer).toHaveCSS("transition-timing-function", "cubic-bezier(0.645, 0.045, 0.355, 1)")
          }
        }

        await demo.scrollIntoViewIfNeeded()
        const before = await Promise.all([pin, details, pair, caret].map(geometry))
        expect(await slot(off)).toEqual(before[2])
        expect(await slot(on)).toEqual(before[2])
        expect(await geometry(glyph)).toEqual(before[3])
        await pin.press("Space")
        await expect(pin).toBeFocused()
        await expect(pin).toHaveAttribute("aria-pressed", "true")
        await page.keyboard.press("Tab")
        await expect(details).toBeFocused()
        await page.keyboard.press("Enter")
        await expect(details).toHaveAttribute("aria-expanded", "true")
        await expect(content).toBeVisible()
        expect(await Promise.all([pin, details, pair, caret].map(geometry))).toEqual(before)
        await expect(off).toHaveCSS("opacity", "0")
        await expect(on).toHaveCSS("opacity", "1")
        await expect(on).toHaveCSS("filter", reduced ? "none" : "blur(0px)")
        await expect(on).toHaveCSS("scale", reduced ? "none" : "1")
        await expect(off).toHaveCSS("scale", reduced ? "none" : "0.8")
        await expect(glyph).toHaveCSS("transform", "matrix(-1, 0, 0, -1, 0, 0)")

        for (const [state, layer] of [
          ["aria-pressed", off],
          ["aria-expanded", glyph],
        ] as const) {
          const sample = await layer.evaluate(async (element, stateAttribute) => {
            const control = element.closest("button")!
            const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
            const property = stateAttribute === "aria-pressed" ? "opacity" : "transform"
            function transition() {
              return element.getAnimations().find((animation) =>
                animation instanceof CSSTransition && animation.transitionProperty === property
              )
            }
            function progress() {
              const style = getComputedStyle(element)
              return property === "opacity" ? Number(style.opacity) : new DOMMatrix(style.transform).a
            }

            control.click()
            await frame()
            const closed = control.getAttribute(stateAttribute)
            const outgoing = transition()
            let midpoint: number | undefined
            if (outgoing) {
              outgoing.pause()
              outgoing.currentTime = 80
              midpoint = progress()
            }

            control.click()
            await frame()
            const reopened = control.getAttribute(stateAttribute)
            const incoming = transition()
            let reverseStart: number | undefined
            if (incoming) {
              incoming.pause()
              incoming.currentTime = 0
              reverseStart = progress()
              incoming.finish()
            }

            control.click()
            await frame()
            return { closed, reopened, final: control.getAttribute(stateAttribute), midpoint, reverseStart }
          }, state)
          expect([sample.closed, sample.reopened, sample.final]).toEqual(["false", "true", "false"])
          if (reduced) {
            expect(sample.midpoint).toBeUndefined()
            expect(sample.reverseStart).toBeUndefined()
          } else {
            expect(sample.midpoint).toBeGreaterThan(state === "aria-pressed" ? 0 : -1)
            expect(sample.midpoint).toBeLessThan(1)
            expect(sample.reverseStart).toBeCloseTo(sample.midpoint!, 3)
          }
        }

        await expect(on).toHaveCSS("opacity", "0")
        await expect(off).toHaveCSS("opacity", "1")
        await expect(glyph).toHaveCSS("transform", "none")
        await expect(content).toBeHidden()
        expect(await Promise.all([pin, details, pair, caret].map(geometry))).toEqual(before)
      })
    }
  }
}
