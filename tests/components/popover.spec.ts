import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

async function clickAndSample(page: Page, target: Locator) {
  const box = await target.boundingBox()
  if (!box) throw new Error("Click target is outside the preview")

  const capture = await page.evaluateHandle(() => {
    function readFrame() {
      const state = (node: Element | null) => {
        if (!node) return null
        const style = getComputedStyle(node)
        return {
          opacity: Number(style.opacity),
          translateY: Number.parseFloat(style.translate.split(" ")[1]) || 0,
          rotate: Number.parseFloat(style.rotate) || 0,
          background: style.backgroundColor,
          delay: style.transitionDelay,
          duration: style.transitionDuration,
          easing: style.transitionTimingFunction,
        }
      }
      const list = document.querySelector('ul[aria-label="Matters"]:not([aria-hidden])')
      const strip = document.querySelector<HTMLElement>('[data-slot="filter-summary"] [data-digit]')
      const stripStyle = strip && getComputedStyle(strip)
      const anchors = [
        document.querySelector('[data-slot="popover-trigger"]'),
        document.querySelector('[data-slot="popover-content"]'),
        document.querySelector('[data-slot="popover-content"] label'),
        document.querySelector('[data-slot="checkbox"]'),
        document.querySelector('[data-slot="popover-content"] button[aria-disabled]'),
        list?.parentElement,
        document.querySelector('nav[aria-label="Adjacent components"]'),
      ]
      return {
        checked: document.querySelector('[role="checkbox"]')?.getAttribute("aria-checked"),
        status: document.querySelector('[role="status"]')?.textContent,
        rows: Array.from(list?.children ?? [], (row) => row.firstElementChild?.textContent),
        count: state(document.querySelector('[data-current="true"]')),
        roll: stripStyle && {
          cells: Math.round((-new DOMMatrixReadOnly(stripStyle.transform).m42 / (Number.parseFloat(stripStyle.height) / 21)) * 1000) / 1000 + 0,
          text: document.querySelector('[data-slot="filter-summary"] [data-slot="number-roll"]')?.textContent,
          animations: strip.getAnimations().map((animation) => animation.effect?.getTiming()),
        },
        results: Array.from(list?.children ?? [], (row) => ({
          text: state(row.firstElementChild)!,
          background: getComputedStyle(row).backgroundColor,
        })),
        caret: state(document.querySelector('[data-slot="popover-trigger"] svg')),
        check: state(document.querySelector('[data-slot="checkbox-check-icon"]')),
        checkbox: state(document.querySelector('[data-slot="checkbox"]')),
        bounds: anchors.map((node) => {
          const box = node?.getBoundingClientRect()
          return box && { x: box.x, y: box.y, width: box.width, height: box.height }
        }),
      }
    }

    const frames = new Promise<Array<ReturnType<typeof readFrame>>>((resolve) => {
      document.addEventListener("click", (event) => {
        if (!event.isTrusted) {
          resolve([])
          return
        }
        const frames: Array<ReturnType<typeof readFrame>> = []
        const start = performance.now()
        function sample(now: number) {
          frames.push(readFrame())
          if (now - start < 320) requestAnimationFrame(sample)
          else resolve(frames)
        }
        requestAnimationFrame(sample)
      }, { capture: true, once: true })
    })
    return { frames }
  })
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  const frames = await capture.evaluate(({ frames }) => frames)
  await capture.dispose()
  expect(frames.length).toBeGreaterThan(1)
  return frames
}

function expectResultStagger(frames: Awaited<ReturnType<typeof clickAndSample>>, delays: string[]) {
  for (const { count, results } of frames) {
    expect(count?.background).toBe("rgba(0, 0, 0, 0)")
    expect(results.map(({ text }) => text.delay)).toEqual(delays)
    for (const { text, background } of results) {
      expect(text.opacity).toBe(1)
      expect(background).toBe("rgba(0, 0, 0, 0)")
    }
  }
  for (const [index, { text }] of frames.at(-1)!.results.entries()) {
    expect(text).toMatchObject({ translateY: 0, duration: "0.22s" })
    expect(frames.some(({ results }) => {
      const position = results[index].text.translateY
      return position > 0 && position < 4
    })).toBe(true)
    if (index > 0) {
      expect(frames.some(({ results }) => results[index - 1].text.translateY < results[index].text.translateY)).toBe(true)
    }
  }
}

test("matter filters expose state and keep keyboard focus predictable", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/components/popover")
  await expect(page.getByRole("heading", { name: "Popover", exact: true })).toBeVisible()
  const preview = page.getByRole("region", { name: "Live preview" })
  const trigger = preview.getByRole("button", { name: "Matter filters" })
  const status = preview.getByRole("status")
  const matters = preview.getByRole("list", { name: "Matters" })
  const panel = page.getByRole("dialog", { name: "Matter filters" })
  const openOnly = panel.getByRole("checkbox", { name: "Open matters only" })
  const clear = panel.getByRole("button", { name: "Clear filters" })

  await expect(trigger).toHaveAttribute("aria-expanded", "false")
  await trigger.press("Enter")
  await expect(trigger).toHaveAttribute("aria-expanded", "true")
  await expect(trigger).toBeVisible()
  await expect(panel).toHaveAccessibleDescription("Filter the matter list by status.")
  await expect(panel).toHaveCSS("transition-duration", "0.18s")
  await expect(panel).toHaveCSS("transition-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)")
  await expect(panel).toHaveCSS("will-change", "transform, opacity")
  await expect(openOnly).toBeFocused()
  await expect(clear).toBeDisabled()
  await page.keyboard.press("Space")
  await expect(openOnly).toBeChecked()
  await expect(status).toHaveText("2 matters · Open only")
  await expect(matters.getByText("Harbour renewal")).toHaveCount(0)
  await page.keyboard.press("Tab")
  await expect(clear).toBeFocused()
  const surface = page.locator('[data-slot="popover-content"]')
  const pauseExit = await page.addStyleTag({
    // Hold a translucent exit frame long enough for axe to inspect it.
    content: '.siui-popover-motion[data-state="closed"] { animation-play-state: paused; transition: none; opacity: 0.65 }',
  })
  await page.keyboard.press("Escape")
  await expect(trigger).toHaveAttribute("aria-expanded", "false")
  await expect(surface).toHaveCSS("animation-duration", "0.14s")
  await expect(surface).toHaveCSS("interactivity", "inert")
  await expect(surface).toHaveAttribute("inert", "")
  await expect(surface).toHaveCSS("opacity", "0.65")
  await expect.poll(() => surface.evaluate((node) => {
    node.querySelector<HTMLButtonElement>('button[role="checkbox"]')?.focus()
    return node.contains(document.activeElement)
  })).toBe(false)
  expect((await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze()).violations).toEqual([])
  await pauseExit.evaluate((node) => node.parentNode?.removeChild(node))
  await expect(surface).toHaveCount(0)
  await expect(trigger).toBeFocused()

  await page.keyboard.press("Space")
  await expect(openOnly).toBeFocused()
  await expect(openOnly).toBeChecked()
  await page.keyboard.press("Tab")
  await page.keyboard.press("Enter")
  await expect(clear).toBeFocused()
  await expect(clear).toBeDisabled()
  await expect(status).toHaveText("3 matters · All statuses")
  await expect(matters.getByText("Harbour renewal")).toBeVisible()
  await page.keyboard.press("Shift+Tab")
  await expect(openOnly).toBeFocused()
  await expect(openOnly).not.toBeChecked()
})

test("quick clicks animate the caret, checkbox, count, and current results", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/components/popover")
  const preview = page.getByRole("region", { name: "Live preview" })
  const trigger = preview.getByRole("button", { name: "Matter filters" })
  const panel = page.getByRole("dialog", { name: "Matter filters" })
  const checkbox = panel.getByRole("checkbox", { name: "Open matters only" })
  const label = panel.getByText("Open matters only", { exact: true })
  const matters = preview.getByRole("list", { name: "Matters" })
  const ease = "cubic-bezier(0.23, 1, 0.32, 1)"
  const caretEase = "cubic-bezier(0.645, 0.045, 0.355, 1)"

  await trigger.scrollIntoViewIfNeeded()
  const triggerBox = await trigger.boundingBox()
  const opening = await clickAndSample(page, trigger)
  expect(opening.some(({ caret }) => caret && caret.rotate > 0 && caret.rotate < 180)).toBe(true)
  expect(opening.at(-1)?.caret).toMatchObject({ rotate: 180, duration: "0.22s", easing: caretEase })
  expect(await trigger.boundingBox()).toEqual(triggerBox)
  expect(opening.every(({ results }) => results.length === 3 && results.every(({ text }) => text.translateY === 0))).toBe(true)

  const frames = await clickAndSample(page, label)
  const names = ["Alder House lease", "Northline acquisition"]
  for (const frame of frames) {
    expect(frame).toMatchObject({ checked: "true", status: "2 matters · Open only", rows: names })
    expect(frame.count?.opacity).toBe(1)
  }
  expectResultStagger(frames, ["0s", "0.02s"])
  const final = frames.at(-1)!
  expect(frames.some(({ count }) => count && count.translateY > 0 && count.translateY < 4)).toBe(true)
  expect(final.count?.translateY).toBe(0)
  expect(final.count?.duration).toContain("0.22s")
  // The filter name swaps in place on screen, so it uses the ease-in-out token.
  expect(final.count?.easing).toContain("cubic-bezier(0.645, 0.045, 0.355, 1)")
  // The count rolls its digit down from 3 to 2 while the filter name swaps beside it.
  expect(frames.every(({ roll }) => roll?.text === "2")).toBe(true)
  expect(frames.some(({ roll }) => roll && roll.cells > 2.05 && roll.cells < 2.95)).toBe(true)
  expect(frames.find(({ roll }) => roll?.animations.length)?.roll?.animations).toEqual([
    expect.objectContaining({ duration: 220, easing: caretEase }),
  ])
  frames.slice(1).forEach(({ roll }, index) => expect(roll!.cells).toBeLessThanOrEqual(frames[index].roll!.cells + 0.001))
  expect(final.roll).toMatchObject({ cells: 2, animations: [] })
  expect(frames.some(({ check }) => check && check.opacity > 0 && check.opacity < 1)).toBe(true)
  expect(new Set(frames.map(({ checkbox }) => checkbox?.background)).size).toBeGreaterThan(1)
  expect(final.check?.opacity).toBe(1)
  expect(final.check?.duration).toContain("0.22s")
  expect(final.check?.easing).toContain(ease)
  await expect(checkbox).toBeFocused()
  await expect(matters).toHaveCount(1)
  await expect(matters.getByRole("listitem")).toHaveCount(2)
  await expect(preview.getByRole("status")).toHaveAttribute("aria-atomic", "true")
  expect(await preview.ariaSnapshot()).not.toContain("Harbour renewal")

  const box = (await checkbox.boundingBox())!
  await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2, { delay: 50 })
  await expect(checkbox).toBeChecked()
  await expect(checkbox).toBeFocused()
  await expect(matters.getByRole("listitem")).toHaveCount(2)
  await expect(preview.getByRole("status")).toHaveText("2 matters · Open only")
  await expect(checkbox.locator('[data-slot="checkbox-check-icon"]')).toHaveCSS("opacity", "1")
  for (const name of names) {
    await expect(matters.getByText(name)).toHaveCSS("translate", "none")
  }

  const cleared = await clickAndSample(page, panel.getByRole("button", { name: "Clear filters" }))
  for (const frame of cleared) {
    expect(frame).toMatchObject({
      checked: "false",
      status: "3 matters · All statuses",
      rows: ["Alder House lease", "Harbour renewal", "Northline acquisition"],
    })
  }
  expectResultStagger(cleared, ["0s", "0.02s", "0.04s"])
  expect(cleared.some(({ roll }) => roll && roll.cells > 2.05 && roll.cells < 2.95)).toBe(true)
  expect(cleared.at(-1)?.roll).toMatchObject({ cells: 3, text: "3", animations: [] })

  const closing = await clickAndSample(page, trigger)
  expect(closing.some(({ caret }) => caret && caret.rotate > 0 && caret.rotate < 180)).toBe(true)
  expect(closing.at(-1)?.caret).toMatchObject({ rotate: 0, duration: "0.22s", easing: caretEase })
  await expect(trigger).toBeFocused()
})

test("wrapped RTL filter feedback holds geometry and reduced motion settles on the first frame", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 850 })
  await page.goto("/components/popover")
  await page.getByRole("button", { name: /^Dark mode\b/ }).click()
  await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
  await page.addStyleTag({ content: "html { font-size: 180% }" })
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const preview = page.getByRole("region", { name: "Live preview" })
  const trigger = preview.getByRole("button", { name: "Matter filters" })
  const panel = page.getByRole("dialog", { name: "Matter filters" })
  const label = panel.getByText("Open matters only", { exact: true })
  const checkbox = panel.getByRole("checkbox", { name: "Open matters only" })
  const clear = panel.getByRole("button", { name: "Clear filters" })
  const matters = preview.getByRole("list", { name: "Matters" })
  const summary = preview.locator('[data-slot="filter-summary"]')
  const navigation = page.getByRole("navigation", { name: "Adjacent components" })

  await trigger.click()
  await expect(panel).toHaveCSS("direction", "rtl")
  await expect(checkbox).toBeFocused()
  await panel.evaluate((node) => Promise.all(node.getAnimations().map((animation) => animation.finished)))
  const wraps = (locator: Locator) => locator.evaluate((node) => {
    const range = document.createRange()
    range.selectNodeContents(node)
    return range.getClientRects().length > 1
  })
  expect(await wraps(summary)).toBe(true)
  expect(await wraps(matters.getByText("Northline acquisition"))).toBe(true)

  const geometry = () => Promise.all([
    trigger, panel, label, checkbox, clear, matters.locator(".."), navigation,
  ].map((locator) => locator.boundingBox()))
  const before = await geometry()
  const filtered = await clickAndSample(page, label)
  expect(filtered.some(({ count }) => count && count.translateY > 0 && count.translateY < 4)).toBe(true)
  expectResultStagger(filtered, ["0s", "0.02s"])
  expect(filtered.every((frame) => JSON.stringify(frame.bounds) === JSON.stringify(before))).toBe(true)
  expect(await geometry()).toEqual(before)
  expect(await wraps(summary)).toBe(true)
  await expect(checkbox).toBeFocused()
  expect((await new AxeBuilder({ page }).include('[data-slot="popover-content"]').withRules(["color-contrast"]).analyze()).violations).toEqual([])

  await page.emulateMedia({ reducedMotion: "reduce" })
  const cleared = await clickAndSample(page, clear)
  expect(cleared[0]).toMatchObject({
    checked: "false",
    status: "3 matters · All statuses",
    rows: ["Alder House lease", "Harbour renewal", "Northline acquisition"],
    count: { opacity: 1, translateY: 0 },
    roll: { cells: 3, text: "3", animations: [] },
    check: { opacity: 0 },
  })
  for (const { text, background } of cleared[0].results) {
    expect(text).toMatchObject({ opacity: 1, translateY: 0, delay: "0s" })
    expect(background).toBe("rgba(0, 0, 0, 0)")
    expect(Number.parseFloat(text.duration)).toBeLessThan(0.001)
  }
  for (const part of [cleared[0].count, cleared[0].check]) {
    expect(Number.parseFloat(part!.duration)).toBeLessThan(0.001)
  }
  expect(await geometry()).toEqual(before)
  await expect(clear).toBeFocused()
  const closed = await clickAndSample(page, trigger)
  expect(closed[0]?.caret?.rotate).toBe(0)
  expect(Number.parseFloat(closed[0].caret!.duration)).toBeLessThan(0.001)
  await expect(panel).toHaveCount(0)
  await expect(trigger).toBeFocused()
})

for (const width of [320, 375]) {
  test(`fits a flipped RTL popover at ${width}px with reduced motion`, async ({ page }) => {
    await page.setViewportSize({ width, height: 680 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/components/popover")
    await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
    const trigger = page.getByRole("region", { name: "Live preview" }).getByRole("button", { name: "Matter filters" })
    await trigger.evaluate((node) => {
      // Give the requested bottom side too little room to fit.
      Object.assign(node.style, { position: "fixed", bottom: "12px", insetInlineStart: "20px" })
    })
    await trigger.press("Enter")
    const panel = page.getByRole("dialog", { name: "Matter filters" })
    const checkbox = panel.getByRole("checkbox", { name: "Open matters only" })
    await expect(checkbox).toBeFocused()
    await expect(panel).toHaveCSS("direction", "rtl")
    await expect(panel).toHaveAttribute("data-side", "top")
    await expect(panel).toHaveAttribute("data-align", "end")
    await expect(panel).toHaveCSS("transition-property", "none")
    await expect(panel).toHaveCSS("animation-name", "none")
    await expect(async () => {
      const [surface, anchor] = await Promise.all([panel.boundingBox(), trigger.boundingBox()])
      expect(surface).not.toBeNull()
      expect(anchor).not.toBeNull()
      expect(surface!.x).toBeGreaterThanOrEqual(12)
      expect(surface!.x + surface!.width).toBeLessThanOrEqual(width - 12)
      expect(surface!.y + surface!.height).toBeCloseTo(anchor!.y - 8)
    }).toPass({ timeout: 5000 })
    await page.keyboard.press("Space")
    await expect(checkbox).toBeChecked()
    await page.keyboard.press("Escape")
    await expect(page.locator('[data-slot="popover-content"]')).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })
}
