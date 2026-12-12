import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

const easeInOut = "cubic-bezier(0.645, 0.045, 0.355, 1)"

function progress(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" })
  const count = preview.locator('[data-slot="review-count"]')
  const roll = count.locator('[data-slot="number-roll"]')
  return {
    preview,
    count,
    roll,
    strip: roll.locator("[data-digit]"),
    label: preview.getByText("Exhibits reviewed", { exact: true }),
    bar: preview.getByRole("progressbar", { name: "Exhibits reviewed" }),
    advance: preview.getByRole("button", { name: "Mark next reviewed" }),
    reset: preview.getByRole("button", { name: "Reset review" }),
  }
}

/** Reads the digit strip position in cells: 2 means the window shows the digit 2. */
function position(strip: Locator) {
  return strip.evaluate((element) => {
    const style = getComputedStyle(element)
    return Math.round((-new DOMMatrixReadOnly(style.transform).m42 / (Number.parseFloat(style.height) / 21)) * 1000) / 1000 + 0
  })
}

/** Records the strip position, the "of" text and the label on every frame after the next trusted click. */
async function clickAndSample(page: Page, target: Locator, duration = 320) {
  const capture = await page.evaluateHandle((duration) => {
    type Frame = { cells: number; rolling: boolean; willChange: string; of: number[]; label: number[]; bar: number[]; text: string }
    function read(): Frame {
      const count = document.querySelector('[data-slot="review-count"]')!
      const strip = count.querySelector<HTMLElement>("[data-digit]")!
      const style = getComputedStyle(strip)
      const range = document.createRange()
      const words = Array.from(count.childNodes).find((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.includes("of"))!
      range.selectNodeContents(words)
      const box = (rect: DOMRect) => [rect.x, rect.y, rect.width, rect.height].map((value) => Math.round(value * 10) / 10)
      return {
        cells: Math.round((-new DOMMatrixReadOnly(style.transform).m42 / (Number.parseFloat(style.height) / 21)) * 1000) / 1000 + 0,
        rolling: strip.hasAttribute("data-rolling"),
        willChange: style.willChange,
        of: box(range.getBoundingClientRect()),
        label: box(count.previousElementSibling!.getBoundingClientRect()),
        bar: box(document.querySelector('[role="progressbar"]')!.getBoundingClientRect()),
        text: count.querySelector('[data-slot="number-roll"]')!.textContent!,
      }
    }
    const frames = new Promise<Frame[]>((resolve) => {
      document.addEventListener("click", () => {
        const frames: Frame[] = []
        const start = performance.now()
        function sample(now: number) {
          frames.push(read())
          if (now - start < duration) requestAnimationFrame(sample)
          else resolve(frames)
        }
        requestAnimationFrame(sample)
      }, { capture: true, once: true })
    })
    return { frames, before: read() }
  }, duration)
  await target.click()
  const result = await capture.evaluate(async ({ frames, before }) => ({ frames: await frames, before }))
  await capture.dispose()
  return result
}

test("renders the server value in place with no motion before hydration", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto("/components/progress")
  const { count, roll, strip } = progress(page)
  await expect(count).toHaveText("2 of 4")
  await expect(roll).toHaveText("2")
  await expect(strip).toHaveAttribute("data-digit", "2")
  expect(await position(strip)).toBe(2)
  expect(await strip.evaluate((element) => element.getAnimations().length)).toBe(0)
  await context.close()
})

test("rolls each digit up on increase and down on decrease without moving neighbours", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/progress")
  const { count, roll, strip, advance, reset } = progress(page)
  await page.evaluate(() => document.fonts.ready.then(() => undefined))

  // Only the formatted value is text. The strips and reserved width are generated content.
  await expect(count).toHaveText("2 of 4")
  await expect(roll).toHaveText("2")
  await expect(roll.locator(":scope > [aria-hidden='true']")).toHaveCount(1)
  await expect(roll.locator(":scope > [aria-hidden='true']")).toHaveAttribute("dir", "ltr")
  await expect(roll).toHaveCSS("font-variant-numeric", "tabular-nums")
  await expect(strip).toHaveCSS("will-change", "auto")

  const up = await clickAndSample(page, advance)
  await expect(roll).toHaveText("3")
  await expect(strip).toHaveAttribute("data-digit", "3")
  expect(up.frames.every(({ text }) => text === "3")).toBe(true)
  const midway = up.frames.filter(({ cells }) => cells > 2.05 && cells < 2.95)
  expect(midway.length).toBeGreaterThan(0)
  expect(midway.every(({ rolling, willChange }) => rolling && willChange === "transform")).toBe(true)
  // Increasing values only travel forward, so the strip moves up.
  up.frames.slice(1).forEach(({ cells }, index) => expect(cells).toBeGreaterThanOrEqual(up.frames[index].cells - 0.001))
  expect(up.frames.at(-1)).toMatchObject({ cells: 3, rolling: false, willChange: "auto" })
  for (const frame of up.frames) {
    expect(frame.of).toEqual(up.before.of)
    expect(frame.label).toEqual(up.before.label)
    expect(frame.bar).toEqual(up.before.bar)
  }

  // Sample the running animation's timing.
  await advance.click()
  const timing = await strip.evaluate((element) => element.getAnimations().map((animation) => {
    const { duration, easing } = animation.effect!.getTiming()
    return { duration, easing }
  }))
  expect(timing).toEqual([{ duration: 220, easing: easeInOut }])
  await expect(strip).not.toHaveAttribute("data-rolling")
  expect(await position(strip)).toBe(4)

  const down = await clickAndSample(page, reset)
  await expect(roll).toHaveText("0")
  down.frames.slice(1).forEach(({ cells }, index) => expect(cells).toBeLessThanOrEqual(down.frames[index].cells + 0.001))
  expect(down.frames.some(({ cells }) => cells > 0.1 && cells < 3.9)).toBe(true)
  expect(down.frames.at(-1)).toMatchObject({ cells: 0, rolling: false })
  for (const frame of down.frames) expect(frame.of).toEqual(down.before.of)
})

test("retargets an interrupted roll from the frame on screen", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/progress")
  const { roll, strip, advance } = progress(page)

  await advance.click()
  await expect.poll(() => position(strip)).toBeGreaterThan(2.2)
  const handoff = await strip.evaluate((element) => new Promise<{ before: number; first: number }>((resolve) => {
    const read = () => {
      const style = getComputedStyle(element)
      return -new DOMMatrixReadOnly(style.transform).m42 / (Number.parseFloat(style.height) / 21)
    }
    const button = Array.from(document.querySelectorAll("button")).find((node) => node.textContent?.includes("Reset review"))!
    let before = read()
    // Runs after React commits the new digit and its layout effect starts the replacement roll.
    const observer = new MutationObserver(() => {
      observer.disconnect()
      const [animation] = element.getAnimations()
      animation.pause()
      animation.currentTime = 0
      const first = read()
      animation.play()
      resolve({ before, first })
    })
    observer.observe(element, { attributeFilter: ["data-digit"] })
    before = read()
    button.click()
  }))
  expect(handoff.before).toBeGreaterThan(2)
  expect(handoff.before).toBeLessThan(3)
  // Retargeting normalises a decreasing roll onto the second band of the strip.
  expect(Math.abs((handoff.first % 10) - handoff.before)).toBeLessThan(0.05)
  await expect(roll).toHaveText("0")
  await expect(strip).not.toHaveAttribute("data-rolling")
  expect(await position(strip)).toBe(0)
})

test("reduced motion shows the final digit immediately", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/components/progress")
  const { roll, strip, advance } = progress(page)

  const { frames } = await clickAndSample(page, advance, 120)
  expect(frames.every(({ cells, rolling, text }) => cells === 3 && !rolling && text === "3")).toBe(true)
  expect(await strip.evaluate((element) => element.getAnimations().length)).toBe(0)
  await expect(roll).toHaveText("3")
})

test("keeps the accessible value whole and fits narrow dark RTL", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 320, height: 900 })
  await page.context().addCookies([
    { name: "siui-direction", value: "rtl", url: baseURL! },
    { name: "siui-mode", value: "dark", url: baseURL! },
  ])
  await page.goto("/components/attachment")
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  const count = page.getByRole("region", { name: "Live preview" }).locator('[data-slot="bundle-count"]')
  await expect(count).toHaveText("2 of 4 attached")
  // Screen readers get the formatted values only, never the strip digits.
  await expect(count).toMatchAriaSnapshot('- paragraph: 2 of 4 attached')
  const rolls = count.locator('[data-slot="number-roll"]')
  await expect(rolls).toHaveCount(2)
  for (const roll of await rolls.all()) {
    await expect(roll.locator(":scope > [aria-hidden='true']")).toHaveAttribute("dir", "ltr")
  }
  // The digits keep their order and sit inline with the words in the isolated LTR run.
  const [first, second] = await rolls.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().x))
  expect(first).toBeLessThan(second)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await page.goto("/components/progress")
  const { roll, advance } = progress(page)
  await advance.click()
  await expect(roll).toHaveText("3")
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)))
  const results = await new AxeBuilder({ page })
    .include('[aria-labelledby="live-preview"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(results.violations).toEqual([])
})
