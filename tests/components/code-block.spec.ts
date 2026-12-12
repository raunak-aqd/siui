import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

import { directionCookie, modeCookie } from "../../components/guide/navigation"

function specimen(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" })
  return {
    copy: preview.getByRole("button", { name: "Copy JSON" }),
    code: preview.locator("pre"),
    wrap: preview.getByRole("switch", { name: "Wrap lines" }),
    status: preview.getByRole("status"),
    feedback: preview.locator('[data-slot="code-block-copy-feedback"]'),
    adjacent: page.getByRole("navigation", { name: "Adjacent components" }),
  }
}

function measure(...landmarks: Locator[]) {
  return Promise.all(landmarks.map((landmark) => landmark.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x + window.scrollX, y + window.scrollY, width, height]
  })))
}

test("copies the exact export by keyboard and animates confirmation in place", async ({ context, page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/components/code-block")
  const { copy, code, wrap, status, feedback, adjacent } = specimen(page)
  await page.evaluate(() => document.fonts.ready)
  await page.getByRole("main").getByRole("link", { name: "All components" }).focus()
  await page.keyboard.press("Tab")
  await expect(copy).toBeFocused()
  await expect(copy).toHaveCSS("outline-width", "2px")
  const before = await measure(copy, code, wrap, adjacent)

  await page.keyboard.press("Enter")
  await expect(status).toHaveText("Copied")
  await expect(copy).toBeFocused()
  await expect(copy).toHaveAccessibleName("Copy JSON")
  const confirmation = feedback.getByText("Copied", { exact: true })
  await expect(confirmation).toHaveCSS("transition-duration", "0.22s")
  await expect(confirmation).toHaveCSS("transition-timing-function", "cubic-bezier(0.645, 0.045, 0.355, 1)")
  expect(await measure(copy, code, wrap, adjacent)).toEqual(before)
  await expect(confirmation).toHaveCSS("opacity", "1")
  expect(await measure(copy, code, wrap, adjacent)).toEqual(before)

  const clipboard = await page.evaluate(() => navigator.clipboard.readText())
  const lines = await code.locator('[data-slot="code-block-line-content"]').allTextContents()
  expect(clipboard).toBe(lines.join("\n"))
  expect(JSON.parse(clipboard)).toMatchObject({
    matterId: "MAT-0427",
    counterparty: "شركة الميناء",
    documentVersion: 4,
    exhibitVerified: true,
  })
  await expect(status).toBeEmpty()
  await expect(copy).toBeFocused()
})

test("contains overflow, wraps immediately, and keeps focus and neighbors steady in narrow RTL", async ({ baseURL, context, page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await context.addCookies([
    { name: directionCookie, value: "rtl", url: baseURL! },
    { name: modeCookie, value: "dark", url: baseURL! },
  ])
  await page.goto("/components/code-block")
  const { copy, code, wrap, adjacent } = specimen(page)
  const filename = page.getByText("case.json", { exact: true })
  await expect(page.locator("html")).toHaveClass(/\bdark\b/)
  await expect(copy).toHaveCSS("direction", "rtl")
  await expect(code).toHaveCSS("direction", "ltr")
  await expect(code).toHaveAccessibleName("case.json")
  await expect(filename).toHaveCSS("direction", "ltr")
  const arabic = code.locator('bdi[lang="ar"]')
  await expect(arabic).toHaveText("شركة الميناء")
  await expect(arabic).toHaveCSS("direction", "rtl")
  await expect(arabic).toHaveCSS("unicode-bidi", "isolate")
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.evaluate(() => document.fonts.ready)
  expect((await copy.boundingBox())!.x).toBeLessThan((await filename.boundingBox())!.x)
  expect(await filename.evaluate((element) => element.scrollWidth)).toBe(await filename.evaluate((element) => element.clientWidth))

  await copy.focus()
  await page.keyboard.press("Tab")
  await expect(code).toBeFocused()
  await expect(code).toHaveCSS("outline-offset", "-2px")
  await expect(code).toHaveCSS("outline-width", "2px")
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => code.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)

  await page.keyboard.press("Tab")
  await expect(wrap).toBeFocused()
  const before = await measure(copy, code, wrap, adjacent)
  await page.keyboard.press("Space")
  await expect(wrap).toBeChecked()
  await expect(wrap).toBeFocused()
  expect(await code.evaluate((element) => element.scrollWidth)).toBe(await code.evaluate((element) => element.clientWidth))
  expect(await measure(copy, code, wrap, adjacent)).toEqual(before)

  await page.keyboard.press("Shift+Tab")
  await expect(code).toBeFocused()
  expect(await code.evaluate((element) => element.scrollHeight - element.clientHeight)).toBeGreaterThan(0)
  // Let Chrome update its native scroll target after wrapping switches the overflow axis.
  await page.evaluate(() => new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  }))
  await code.press("ArrowDown")
  await expect.poll(() => code.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)

  const results = await new AxeBuilder({ page }).include("#live-preview + div")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([])

  await wrap.press("Space")
  await expect(wrap).not.toBeChecked()
  expect(await measure(copy, code, wrap, adjacent)).toEqual(before)
})

test("announces pending and denied copy, then retries without moving the controls", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.addInitScript(() => {
    let attempts = 0
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: () => {
        attempts += 1
        if (attempts > 1) return Promise.resolve()
        return new Promise<void>((_, reject) => {
          document.addEventListener("deny-copy", () => reject(new DOMException("Denied", "NotAllowedError")), { once: true })
        })
      },
    })
  })
  await page.goto("/components/code-block")
  const { copy, code, wrap, status, feedback, adjacent } = specimen(page)
  await page.evaluate(() => document.fonts.ready)
  const before = await measure(copy, code, wrap, adjacent)
  await copy.click()
  await expect(status).toHaveText("Copying…")
  await copy.press("Enter")
  await expect(status).toHaveText("Copying…")
  await page.evaluate(() => document.dispatchEvent(new Event("deny-copy")))
  await expect(status).toHaveText("Copy failed. Select the code to copy it manually.")
  const failure = feedback.getByText("Copy failed", { exact: true })
  await expect(failure).toHaveCSS("transition-property", "none")
  await expect(failure).toHaveCSS("opacity", "1")
  await expect(copy).toBeFocused()
  expect(await measure(copy, code, wrap, adjacent)).toEqual(before)

  await copy.press("Space")
  await expect(status).toHaveText("Copied")
  await expect(failure).toHaveCSS("opacity", "0")
  await expect(feedback.getByText("Copied", { exact: true })).toHaveCSS("opacity", "1")
  await expect(copy).toBeFocused()
  expect(await measure(copy, code, wrap, adjacent)).toEqual(before)
})
