import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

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

function specimen(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" })
  const panel = preview.getByRole("region", { name: "Exhibit index" })
  const adjacent = page.getByRole("navigation", { name: "Adjacent components" })

  return {
    preview,
    panel,
    rows: panel.locator("li"),
    exhibits: panel.getByRole("list", { name: "Exhibits" }),
    shapes: panel.locator('[data-slot="skeleton"]'),
    reload: preview.getByRole("button", { name: "Reload index" }),
    download: panel.getByRole("link", { name: "Download index" }),
    status: preview.getByRole("status"),
    adjacent,
  }
}

async function openSpecimen(page: Page) {
  await page.goto("/components/skeleton")
  await page.evaluate(() => document.fonts.ready)
  await expect(specimen(page).reload).toBeEnabled()
  const now = new Date("2026-12-12T00:00:00Z")
  await page.clock.install({ time: now })
  await page.clock.pauseAt(now.getTime() + 1000)
}

async function bounds(locator: Locator) {
  return locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x + window.scrollX, y + window.scrollY, width, height]
  })
}

async function geometry(page: Page) {
  const { panel, reload, status, adjacent, rows } = specimen(page)
  const rowParts = await rows.locator(":scope > :first-child, p").all()
  return Promise.all([panel, reload, status, adjacent, ...rowParts].map(bounds))
}

function expectStable(before: number[][], after: number[][]) {
  expect(after).toHaveLength(before.length)
  for (const [index, rect] of before.entries()) {
    for (const [axis, value] of rect.entries()) {
      expect(Math.abs(after[index][axis] - value), `bounds ${index} moved from ${rect} to ${after[index]}`).toBeLessThanOrEqual(0.5)
    }
  }
}

test("reloads the exhibit index in place and announces the result without moving focus", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await openSpecimen(page)
  const { panel, exhibits, shapes, reload, download, status } = specimen(page)

  await expect(panel).toHaveAttribute("aria-busy", "false")
  await expect(exhibits.getByRole("listitem")).toHaveCount(3)
  await expect(exhibits).toHaveCSS("animation-name", "none")
  await expect(reload).toHaveAttribute("aria-controls", (await panel.getAttribute("id"))!)
  await reload.focus()
  const before = await geometry(page)
  const action = await bounds(download)
  const scroll = await page.evaluate(() => window.scrollY)

  await reload.press("Enter")
  await expect(panel).toHaveAttribute("aria-busy", "true")
  await expect(status).toHaveText("Loading exhibit index…")
  await expect(panel.getByRole("status")).toHaveCount(0)
  await expect(reload).toBeDisabled()
  await expect(reload).toBeFocused()
  await expect(reload).toHaveCSS("outline-style", "solid")
  await expect(exhibits).toHaveCount(0)
  await expect(download).toHaveCount(0)
  await expect(shapes).toHaveCount(10)
  await expect(panel.locator('[data-slot="skeleton"][aria-hidden="true"]')).toHaveCount(10)
  await expect(shapes.first()).toHaveCSS("background-attachment", "fixed")
  await expect(shapes.first()).toHaveCSS("animation-iteration-count", "infinite")
  await expect(shapes.first()).toHaveCSS("--skeleton-end", "100vw")
  expectStable(before, await geometry(page))
  expectStable([action], [await bounds(shapes.last())])
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll)

  // Repeated activation during pending leaves the original completion time intact.
  await page.clock.runFor(800)
  await reload.press("Space")
  await page.clock.runFor(400)
  const entrance = await exhibits.evaluate((element) => {
    const [animation] = element.getAnimations()
    animation.pause()
    animation.currentTime = 90
    const style = getComputedStyle(element)
    return { opacity: Number(style.opacity), duration: style.animationDuration, easing: style.animationTimingFunction }
  })
  expect(entrance.duration).toBe("0.22s")
  expect(entrance.easing).not.toBe("linear")
  expect(entrance.opacity).toBeGreaterThan(0.75)
  expect(entrance.opacity).toBeLessThan(1)
  await expect(status).toHaveText("3 exhibits ready for review")
  await expect(panel).toHaveAttribute("aria-busy", "false")
  await expect(reload).toBeFocused()
  await expect(shapes).toHaveCount(0)
  expectStable(before, await geometry(page))

  // Start a new load during the entrance and check the final cycle and action.
  await reload.press("Enter")
  await expect(panel).toHaveAttribute("aria-busy", "true")
  await page.clock.runFor(1200)
  await expect(status).toHaveText("3 exhibits ready for review")
  await expect(exhibits).toHaveCSS("opacity", "1")
  expectStable(before, await geometry(page))
  await page.keyboard.press("Tab")
  await expect(download).toBeFocused()
  const file = page.waitForEvent("download")
  await download.press("Enter")
  expect((await file).suggestedFilename()).toBe("ARB-2418-exhibit-index.txt")
})

test("keeps wrapped geometry and static placeholders in narrow dark RTL with reduced motion", async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 320, height: 900 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await context.addCookies([
    { name: "siui-direction", value: "rtl", url: baseURL! },
    { name: "siui-mode", value: "dark", url: baseURL! },
  ])
  await openSpecimen(page)
  const { panel, exhibits, shapes, reload, download, status, adjacent } = specimen(page)
  await expect(panel).toHaveCSS("direction", "rtl")
  const root = page.locator("html")
  await expect(root).toHaveClass(/\bdark\b/)

  for (const size of ["", "200%"]) {
    await root.evaluate((element, value) => { element.style.fontSize = value }, size)
    await expect(root).toHaveCSS("font-size", size ? "32px" : "16px")
    await reload.focus()
    const before = await geometry(page)
    const action = await bounds(download)
    await reload.press("Space")
    await expect(status).toHaveText("Loading exhibit index…")
    await expect(panel).toHaveAttribute("aria-busy", "true")
    await expect(shapes.first()).toHaveCSS("animation-name", "none")
    await expect(shapes.first()).toHaveCSS("background-image", "none")
    expectStable(before, await geometry(page))
    expectStable([action], [await bounds(shapes.last())])

    if (!size) {
      await page.emulateMedia({ reducedMotion: "no-preference" })
      await expect(shapes.first()).toHaveCSS("--skeleton-start", "100vw")
      await page.emulateMedia({ reducedMotion: "reduce" })
    }

    await page.keyboard.press("Tab")
    await expect(adjacent.getByRole("link").first()).toBeFocused()
    await page.clock.runFor(1200)
    await expect(status).toHaveText("3 exhibits ready for review")
    await expect(panel).toHaveAttribute("aria-busy", "false")
    await expect(adjacent.getByRole("link").first()).toBeFocused()
    await expect(exhibits).toHaveCSS("animation-name", "none")
    await expect(exhibits).toHaveCSS("opacity", "1")
    expectStable(before, await geometry(page))
    expect(await root.evaluate((element) => element.scrollWidth)).toBe(320)
  }
  await root.evaluate((element) => { element.style.fontSize = "" })
  await expect(root).toHaveCSS("font-size", "16px")
  await page.clock.resume()
  const audit = await new AxeBuilder({ page })
    .include('[aria-labelledby="live-preview"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(audit.violations).toEqual([])
})
