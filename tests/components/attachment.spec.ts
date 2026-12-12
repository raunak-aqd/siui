import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

import { directionCookie, modeCookie } from "../../components/guide/navigation"

const route = "/components/attachment"
const names = {
  msa: "Exhibit 12 – Master services agreement (executed).pdf",
  email: "Exhibit 13 – Email, A. Okafor to R. Lindqvist, 3 Mar 2026.eml",
  deposition: "Exhibit 14 – Deposition transcript of Dana Whitlock (redacted).pdf",
  damages: "Exhibit 15 – Damages schedule, Q1–Q3 2026.xlsx",
}

function controls(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" })
  const list = preview.getByRole("list", { name: "Evidence for filing" })
  const row = (id: string) => list.locator(`li[data-exhibit="${id}"]`)
  return {
    preview,
    list,
    row,
    card: (id: string) => row(id).locator('[data-slot="attachment"]'),
    status: preview.getByRole("status"),
    count: preview.locator('[data-slot="bundle-count"]'),
    adjacent: page.getByRole("navigation", { name: "Adjacent components" }),
    previewMsa: list.getByRole("button", { name: `Preview ${names.msa}` }),
    downloadMsa: list.getByRole("link", { name: `Download text excerpt of ${names.msa}` }),
    removeMsa: list.getByRole("button", { name: `Remove ${names.msa}` }),
    undoMsa: list.getByRole("button", { name: `Undo removal of ${names.msa}` }),
    retry: list.getByRole("button", { name: `Retry upload of ${names.deposition}` }),
    removeDeposition: list.getByRole("button", { name: `Remove ${names.deposition}` }),
    undoDeposition: list.getByRole("button", { name: `Undo removal of ${names.deposition}` }),
    previewDeposition: list.getByRole("button", { name: `Preview ${names.deposition}` }),
  }
}

async function box(locator: Locator) {
  return locator.evaluate((node) => {
    const { left, top, width, height } = node.getBoundingClientRect()
    return {
      x: Math.round(left + window.scrollX),
      y: Math.round(top + window.scrollY),
      width: Math.round(width),
      height: Math.round(height),
    }
  })
}

/** Rows, status region, and adjacent navigation: everything that must hold still. */
async function geometry(page: Page) {
  const { row, status, adjacent } = controls(page)
  return {
    rows: await Promise.all(["ex-12", "ex-13", "ex-14", "ex-15"].map((id) => box(row(id)))),
    status: await box(status),
    adjacent: await box(adjacent),
  }
}

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .include('[aria-labelledby="live-preview"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(results.violations).toEqual([])
}

async function ready(page: Page) {
  await page.goto(route)
  await expect(page.getByRole("heading", { name: "Attachment", level: 1 })).toBeVisible()
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
}

test.describe("desktop light LTR with motion", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.emulateMedia({ reducedMotion: "no-preference" })
    await ready(page)
  })

  test("names each file and action, and previews from the keyboard with focus return", async ({ page }) => {
    const c = controls(page)
    await expect(c.list.getByRole("listitem")).toHaveCount(4)
    for (const name of Object.values(names)) await expect(c.list.getByText(name, { exact: true })).toBeVisible()
    await expect(c.row("ex-12")).toContainText("PDF · 2.4 MB · Added by Priya Shah, 9 Dec")
    await expect(c.row("ex-14")).toContainText("Upload failed. Upload stopped at 41%.")
    await expect(c.card("ex-14")).toHaveAttribute("data-state", "error")
    await expect(c.card("ex-15")).toHaveAttribute("aria-busy", "true")
    await expect(c.list.getByRole("button", { name: `Remove ${names.damages}` })).toBeVisible()
    await expect(c.count).toHaveText("2 of 4 attached")
    await expect(c.status).toBeEmpty()
    await expectNoAxeViolations(page)

    // Reading order within a row: preview, download, remove. Keyboard focus on
    // the full-card trigger draws the card perimeter; action focus does not.
    await c.downloadMsa.focus()
    await page.keyboard.press("Shift+Tab")
    await expect(c.previewMsa).toBeFocused()
    await expect(c.card("ex-12")).toHaveCSS("outline-style", "solid")
    await expect(c.card("ex-12")).toHaveCSS("outline-width", "2px")
    await page.keyboard.press("Tab")
    await expect(c.downloadMsa).toBeFocused()
    await expect(c.card("ex-12")).toHaveCSS("outline-style", "none")
    await page.keyboard.press("Tab")
    await expect(c.removeMsa).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(c.list.getByRole("button", { name: `Preview ${names.email}` })).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Shift+Tab")
    await expect(c.previewMsa).toBeFocused()

    await page.keyboard.press("Enter")
    const dialog = page.getByRole("dialog", { name: names.msa })
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAccessibleDescription("PDF · 2.4 MB · Added by Priya Shah, 9 Dec")
    await expect(dialog).toHaveCSS("transition-duration", "0.24s")
    await expect(dialog.getByRole("button", { name: "Close preview" })).toBeFocused()
    const dialogBox = (await dialog.boundingBox())!
    expect(dialogBox.x + dialogBox.width / 2).toBeCloseTo(640, 0)
    await page.keyboard.press("Escape")
    await expect(page.locator('[data-slot="dialog-content"]')).toHaveCount(0)
    await expect(c.previewMsa).toBeFocused()

    await page.keyboard.press("Space")
    await expect(dialog).toBeVisible()
    await page.keyboard.press("Enter")
    await expect(page.locator('[data-slot="dialog-content"]')).toHaveCount(0)
    await expect(c.previewMsa).toBeFocused()
  })

  test("downloads a labelled text excerpt with the keyboard", async ({ page }) => {
    const c = controls(page)
    await expect(c.downloadMsa).toHaveAttribute("title", "Download text excerpt (.txt)")
    await c.downloadMsa.focus()
    const [download] = await Promise.all([page.waitForEvent("download"), page.keyboard.press("Enter")])
    expect(download.suggestedFilename()).toBe("Exhibit 12 excerpt.txt")
    const text = await (await download.createReadStream()).toArray()
    expect(Buffer.concat(text).toString()).toContain("Not the original PDF file.")
  })

  test("removes and restores in place with focus handoff and steady geometry", async ({ page }) => {
    const c = controls(page)
    const before = await geometry(page)

    await c.removeMsa.focus()
    await page.keyboard.press("Enter")
    await expect(c.undoMsa).toBeFocused()
    await expect(c.removeMsa).toBeHidden()
    await expect(c.previewMsa).toHaveCount(0)
    await expect(c.card("ex-12")).toHaveAttribute("data-state", "idle")
    await expect(c.row("ex-12")).toContainText("Removed from the bundle. Undo restores it in place.")
    await expect(c.row("ex-12").locator('[data-slot="attachment-title"]')).toHaveCSS("text-decoration-line", "line-through")
    await expect(c.status).toHaveText("Exhibit 12 removed from the filing bundle. Use Undo on its row to restore it.")
    await expect(c.count).toHaveText("1 of 3 attached")
    const glyph = c.row("ex-12").locator('[data-slot="attachment-glyph"]')
    await expect(glyph).toHaveCSS("animation-name", "enter")
    await expect(glyph).toHaveCSS("animation-duration", "0.22s")
    await expect(glyph).toHaveCSS("animation-timing-function", "cubic-bezier(0.2, 0.7, 0.3, 1)")
    expect(await geometry(page)).toEqual(before)
    await expectNoAxeViolations(page)

    await page.keyboard.press("Space")
    await expect(c.removeMsa).toBeFocused()
    await expect(c.previewMsa).toBeVisible()
    await expect(c.card("ex-12")).toHaveAttribute("data-state", "done")
    await expect(c.status).toHaveText("Exhibit 12 restored to the filing bundle.")
    await expect(c.count).toHaveText("2 of 4 attached")
    await page.waitForTimeout(300)
    expect(await geometry(page)).toEqual(before)
  })

  test("retries a failed upload through pending to attached without moving the layout", async ({ page }) => {
    const c = controls(page)
    const before = await geometry(page)
    const title = c.row("ex-14").locator('[data-slot="attachment-title"]')

    await c.retry.focus()
    await page.keyboard.press("Enter")
    await expect(c.removeDeposition).toBeFocused()
    await expect(c.card("ex-14")).toHaveAttribute("data-state", "uploading")
    await expect(c.card("ex-14")).toHaveAttribute("aria-busy", "true")
    await expect(c.status).toHaveText("Retrying the Exhibit 14 upload.")
    await expect(title).toHaveCSS("animation-name", "siui-shimmer-text")
    await expect(title).toHaveCSS("animation-direction", "normal")
    await expect(c.row("ex-14")).toContainText(/Uploading · (58|73|88|100)% of 5\.1 MB/)
    expect(await geometry(page)).toEqual(before)

    await expect(c.card("ex-14")).toHaveAttribute("data-state", "processing")
    expect(await geometry(page)).toEqual(before)
    await expect(c.card("ex-14")).toHaveAttribute("data-state", "done", { timeout: 5_000 })
    await expect(c.card("ex-14")).not.toHaveAttribute("aria-busy")
    await expect(title).toHaveCSS("animation-name", "none")
    await expect(c.status).toHaveText("Exhibit 14 uploaded, scanned, and attached.")
    await expect(c.count).toHaveText("3 of 4 attached")
    await expect(c.removeDeposition).toBeFocused()
    await expect(c.previewDeposition).toBeVisible()
    await page.waitForTimeout(300)
    expect(await geometry(page)).toEqual(before)
  })

  test("cancels a running retry on removal and never resumes it after Undo", async ({ page }) => {
    const c = controls(page)
    await c.retry.click()
    await expect(c.card("ex-14")).toHaveAttribute("data-state", "uploading")
    await c.removeDeposition.click()
    await expect(c.undoDeposition).toBeFocused()
    await c.undoDeposition.click()
    await expect(c.card("ex-14")).toHaveAttribute("data-state", "error")
    await expect(c.removeDeposition).toBeFocused()

    // Start a fresh run straight away. Timers left from the cancelled run would
    // move it to processing early; the new run needs five 260 ms upload steps.
    await c.card("ex-14").evaluate((card) => {
      const marks: Record<string, number> = {}
      ;(window as unknown as { __marks: typeof marks }).__marks = marks
      new MutationObserver(() => {
        const state = card.getAttribute("data-state")!
        marks[state] ??= performance.now()
      }).observe(card, { attributes: true, attributeFilter: ["data-state"] })
    })
    await c.retry.click()
    await expect(c.row("ex-14")).toContainText("Uploading · 41% of 5.1 MB")
    await expect(c.card("ex-14")).toHaveAttribute("data-state", "done", { timeout: 5_000 })
    const marks = await page.evaluate(() => (window as unknown as { __marks: Record<string, number> }).__marks)
    expect(marks.processing - marks.uploading).toBeGreaterThanOrEqual(1_250)
    expect(marks.done - marks.processing).toBeGreaterThanOrEqual(850)

    // Undo after a completed run restores the attached state.
    await c.removeDeposition.click()
    await c.undoDeposition.click()
    await expect(c.card("ex-14")).toHaveAttribute("data-state", "done")
  })
})

for (const width of [320, 375]) {
  test(`dark RTL at ${width}px with reduced motion keeps state changes in place`, async ({ baseURL, context, page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await context.addCookies([
      { name: directionCookie, value: "rtl", url: baseURL },
      { name: modeCookie, value: "dark", url: baseURL },
    ])
    await ready(page)
    const c = controls(page)
    await expect(c.preview).toHaveCSS("direction", "rtl")
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

    // Actions sit at inline end (physical left in RTL), the media at inline start.
    const actions = (await c.row("ex-12").locator('[data-slot="attachment-actions"]').boundingBox())!
    const media = (await c.row("ex-12").locator('[data-slot="attachment-media"]').boundingBox())!
    expect(actions.x + actions.width).toBeLessThan(media.x)
    await expect(c.card("ex-15").locator('[data-slot="attachment-title"]')).toHaveCSS("animation-name", "none")
    await expect(c.card("ex-15").locator('[data-slot="spinner"]')).toHaveCSS("animation-name", "none")
    await expectNoAxeViolations(page)

    const before = await geometry(page)
    await c.removeMsa.focus()
    await page.keyboard.press("Enter")
    await expect(c.undoMsa).toBeFocused()
    await expect(c.row("ex-12").locator('[data-slot="attachment-glyph"]')).toHaveCSS("animation-name", "none")
    await expect(c.status).toHaveText("Exhibit 12 removed from the filing bundle. Use Undo on its row to restore it.")
    expect(await geometry(page)).toEqual(before)

    await page.keyboard.press("Enter")
    await expect(c.removeMsa).toBeFocused()
    expect(await geometry(page)).toEqual(before)

    await c.retry.focus()
    await page.keyboard.press("Enter")
    await expect(c.removeDeposition).toBeFocused()
    await expect(c.card("ex-14").locator('[data-slot="attachment-title"]')).toHaveCSS("animation-name", "none")
    expect(await geometry(page)).toEqual(before)
    await expect(c.card("ex-14")).toHaveAttribute("data-state", "done", { timeout: 5_000 })
    expect(await geometry(page)).toEqual(before)

    await c.previewDeposition.focus()
    await page.keyboard.press("Enter")
    const dialog = page.getByRole("dialog", { name: names.deposition })
    await expect(dialog).toHaveCSS("direction", "rtl")
    await expect(dialog).toHaveCSS("animation-name", "none")
    await expect(dialog).toHaveCSS("transition-property", "none")
    const bounds = (await dialog.boundingBox())!
    expect(bounds.x).toBeGreaterThanOrEqual(15)
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width - 15)
    await page.keyboard.press("Escape")
    await expect(c.previewDeposition).toBeFocused()
  })
}
