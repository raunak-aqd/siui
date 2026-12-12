import { expect, test } from "@playwright/test"

for (const { path, region, tab, width, rtl } of [
  { path: "/components/tabs", region: "Matter workspace", tab: "Review", width: 1440, rtl: false },
  { path: "/", region: "Interactive matter preview", tab: "Activity", width: 375, rtl: true },
]) {
  test(`shares one sweep in the ${rtl ? "dark RTL home preview" : "light LTR Tabs specimen"}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: "no-preference", forcedColors: "none" })
    await page.goto(path)
    if (rtl) {
      await page.getByRole("button", { name: "Dark mode" }).click()
      await page.getByRole("button", { name: "Right-to-left layout" }).click()
    }

    const demo = page.getByRole("region", { name: region })
    const panel = demo.getByRole("tabpanel", { name: tab })
    const skeletons = panel.locator('[data-slot="skeleton"]')
    const footprint = await demo.boundingBox()

    await page.clock.install()
    await page.clock.pauseAt(new Date(Date.now() + 1000))
    await demo.getByRole("tab", { name: tab }).click()
    await expect(panel).toHaveAttribute("aria-busy", "true")
    await expect(demo.getByRole("status").filter({ hasText: `Loading ${tab}…` })).toBeAttached()
    await expect(skeletons.first()).toHaveAttribute("aria-hidden", "true")
    await expect(skeletons.first()).toHaveCSS("animation-timing-function", /^cubic-bezier/)
    expect(await demo.boundingBox()).toEqual(footprint)

    const frames = await skeletons.evaluateAll((blocks) => blocks.map((block) => {
      const style = getComputedStyle(block)
      const bounds = block.getBoundingClientRect()
      const [sweep] = block.getAnimations()
      const startTime = sweep.startTime
      sweep.pause()

      return {
        startTime,
        attachment: style.backgroundAttachment,
        bandWidth: parseFloat(style.backgroundSize),
        left: bounds.left,
        right: bounds.right,
        positions: [0, 80, 160, 240, 320, 400].map((time) => {
          sweep.currentTime = time
          return parseFloat(style.backgroundPositionX)
        }),
      }
    }))
    expect(frames.length).toBeGreaterThan(1)
    const [first] = frames
    for (const frame of frames) {
      expect(frame.attachment).toBe("fixed")
      expect(frame.startTime).toBe(first.startTime)
      expect(frame.positions).toEqual(first.positions)
    }
    expect(first.positions[0]).toBe(rtl ? width : -first.bandWidth)
    expect(Math.sign(first.positions[2] - first.positions[1])).toBe(rtl ? -1 : 1)
    expect(first.positions.slice(1).some((left) => {
      const center = left + first.bandWidth / 2
      return frames.filter((frame) => frame.left < center && center < frame.right).length > 1
    })).toBe(true)

    await page.clock.runFor(420)
    await expect(panel).toHaveAttribute("aria-busy", "false")
    await expect(skeletons).toHaveCount(0)
    expect(await demo.boundingBox()).toEqual(footprint)
  })
}

for (const { name, media } of [
  { name: "reduced motion", media: { reducedMotion: "reduce", forcedColors: "none" } },
  { name: "forced colors", media: { reducedMotion: "no-preference", forcedColors: "active" } },
] as const) {
  test(`keeps a visible static placeholder with ${name}`, async ({ page }) => {
    await page.emulateMedia(media)
    await page.goto("/components/tabs")
    await page.clock.install()
    await page.clock.pauseAt(new Date(Date.now() + 1000))
    await page.getByRole("tab", { name: "Review" }).click()

    const panel = page.getByRole("tabpanel", { name: "Review" })
    const skeleton = panel.locator('[data-slot="skeleton"]').first()
    await expect(skeleton).toBeVisible()
    await expect(skeleton).toHaveCSS("animation-name", "none")
    await expect(skeleton).toHaveCSS("background-image", "none")
    await expect(skeleton).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)")

    await page.clock.runFor(420)
    await expect(panel.getByRole("heading", { name: "Liability cap" })).toBeVisible()
  })
}
