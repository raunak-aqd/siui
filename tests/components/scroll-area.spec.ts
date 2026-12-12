import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Locator } from "@playwright/test"

function position(viewport: Locator) {
  return viewport.evaluate((element) => ({
    top: element.scrollTop,
    remaining: element.scrollHeight - element.clientHeight - element.scrollTop,
    pageY: window.scrollY,
  }))
}

function geometry(...elements: Locator[]) {
  return Promise.all(elements.map((element) => element.evaluate((node) => {
    const { x, y, width, height } = node.getBoundingClientRect()
    return { x: x + window.scrollX, y: y + window.scrollY, width, height }
  })))
}

for (const narrow of [false, true]) {
  const appearance = narrow ? "narrow dark RTL with reduced motion" : "desktop light LTR"

  test(`scrolls to the filing instruction without shifting the document in ${appearance}`, async ({ page, context, baseURL }) => {
    const width = narrow ? 320 : 1280
    const direction = narrow ? "rtl" : "ltr"
    const mode = narrow ? "dark" : "light"
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: narrow ? "reduce" : "no-preference" })
    await context.addCookies([
      { name: "siui-mode", value: mode, url: baseURL! },
      { name: "siui-direction", value: direction, url: baseURL! },
    ])
    await page.goto("/components/scroll-area")
    await page.evaluate(() => document.fonts.ready)

    const preview = page.getByRole("region", { name: "Live preview" })
    const heading = preview.getByRole("heading", { name: "Filing packet activity" })
    const area = preview.getByRole("region", { name: "Filing packet activity" })
    const viewport = area.locator('[data-slot="scroll-area-viewport"]')
    const rail = area.locator('[data-slot="scroll-area-scrollbar"]')
    const thumb = rail.locator('[data-slot="scroll-area-thumb"]')
    const firstEntry = viewport.getByText("Filing packet opened")
    const instruction = viewport.getByText("Submit the public bundle first.", { exact: false })
    const cutoff = preview.getByText("Registry cutoff", { exact: true })
    const adjacent = page.getByRole("navigation", { name: "Adjacent components" })
    const landmarks = [heading, viewport, cutoff, adjacent]

    await expect(page.locator("html")).toHaveClass(new RegExp(`\\b${mode}\\b`))
    await expect(viewport).toHaveCSS("direction", direction)
    await expect(viewport).toHaveCSS("overflow-y", "scroll")
    await expect(rail).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    expect(await viewport.evaluate((node) => node.scrollWidth - node.clientWidth)).toBe(0)
    const [pane, bar] = await geometry(viewport, rail)
    expect(narrow ? bar.x - pane.x : pane.x + pane.width - bar.x - bar.width).toBeCloseTo(0)

    await page.getByRole("link", { name: "All components" }).focus()
    await page.keyboard.press("Tab")
    await expect(viewport).toBeFocused()
    await expect(viewport).toHaveCSS("outline-style", "solid")
    await expect(viewport).toHaveCSS("outline-width", "2px")
    await expect(viewport).toHaveCSS("outline-offset", "-2px")
    await expect(viewport).toHaveCSS("transition-property", narrow ? "all" : "box-shadow")
    if (!narrow) {
      await expect(viewport).toHaveCSS("transition-duration", "0.22s")
      await expect(thumb).toHaveCSS("transition-timing-function", "cubic-bezier(0.2, 0.7, 0.3, 1)")
    }

    const initial = await position(viewport)
    const before = await geometry(...landmarks)
    expect(initial.top).toBe(0)
    expect(initial.remaining).toBeGreaterThan(0)
    await expect(firstEntry).toBeInViewport()
    await expect(instruction).not.toBeInViewport()

    await page.keyboard.press("ArrowDown")
    await expect.poll(async () => (await position(viewport)).top).toBeGreaterThan(0)
    await page.keyboard.press("End")
    await expect.poll(async () => (await position(viewport)).remaining).toBeLessThanOrEqual(1)
    await expect(instruction).toBeInViewport({ ratio: 0.98 })
    await expect(firstEntry).not.toBeInViewport()
    await expect(viewport).toBeFocused()
    expect((await position(viewport)).pageY).toBe(initial.pageY)
    expect(await geometry(...landmarks)).toEqual(before)

    await page.keyboard.press("Home")
    await expect.poll(async () => (await position(viewport)).top).toBe(0)
    await expect(firstEntry).toBeInViewport()
    await expect(instruction).not.toBeInViewport()
    expect(await geometry(...landmarks)).toEqual(before)
    await page.keyboard.press("Tab")
    await expect(adjacent.getByRole("link").first()).toBeFocused()

    await viewport.scrollIntoViewIfNeeded()
    const handle = (await thumb.boundingBox())!
    const track = (await rail.boundingBox())!
    await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2)
    await page.mouse.down()
    await page.mouse.move(handle.x + handle.width / 2, track.y + track.height - 1, { steps: 8 })
    await page.mouse.up()
    await expect.poll(async () => (await position(viewport)).remaining).toBeLessThanOrEqual(1)
    expect(await geometry(...landmarks)).toEqual(before)

    if (narrow) {
      expect((await new AxeBuilder({ page }).include("#live-preview + div").analyze()).violations).toEqual([])
    }
  })
}
