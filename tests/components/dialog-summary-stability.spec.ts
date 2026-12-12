import { expect, test } from "@playwright/test"

for (const { width, rtl, reducedMotion } of [
  { width: 1280, rtl: false, reducedMotion: "no-preference" },
  { width: 320, rtl: true, reducedMotion: "no-preference" },
  { width: 320, rtl: true, reducedMotion: "reduce" },
] as const) {
  test(`keeps Matter summary saves in place at ${width}px with motion set to ${reducedMotion}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.emulateMedia({ reducedMotion })
    await page.goto("/components/dialog")
    if (rtl) {
      await page.getByRole("button", { name: "Dark mode" }).click()
      await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
      await expect(page.locator("html")).toHaveClass(/\bdark\b/)
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
    }
    await page.evaluate(() => document.fonts.ready)
    const preview = page.getByRole("region", { name: "Live preview" })
    const trigger = preview.getByRole("button", { name: "Edit matter details" })
    const summary = preview.getByRole("region", { name: "Summary" })
    const editor = page.getByRole("dialog", { name: "Edit matter details" })
    const field = editor.getByRole("textbox", { name: "Summary" })
    const save = editor.getByRole("button", { name: "Save changes" })
    const status = preview.getByRole("status")
    const lastLine = rtl ? "نهاية ملخص المسألة القانونية" : "End of the matter summary"
    const longSummary = [
      rtl ? "مراجعة مسودة عقد الإيجار" : "Review the draft lease",
      "",
      "MAT-0248-".repeat(30),
      ...Array.from({ length: 16 }, (_, index) => `Review item ${index + 1}`),
      lastLine,
    ].join("\n")

    const measurements = await preview.evaluateHandle((element) => {
      const article = element.closest("article")!
      const measured = [
        element.querySelector('[role="region"][aria-labelledby$="-saved-summary"]')!,
        element.querySelector('[data-slot="matter-actions"]')!,
        element.querySelector('[data-slot="dialog-trigger"]')!,
        article.querySelector('nav[aria-label="Adjacent components"] a[rel="prev"]')!,
        article.querySelector('nav[aria-label="Adjacent components"] a[rel="next"]')!,
      ]
      function geometry() {
        const origin = article.getBoundingClientRect()
        return measured.map((node) => {
          const { x, y, width, height } = node.getBoundingClientRect()
          return [x - origin.x, y - origin.y, width, height]
        })
      }

      const before = geometry()
      const during: ReturnType<typeof geometry>[] = []
      const animations: { duration: number; easing: string; textOpacity: string }[] = []
      const completion: {
        text: string | null
        exitActive: boolean
        statusExposed: boolean
        triggerInert: boolean
      }[] = []
      const status = element.querySelector('[role="status"][aria-live="polite"]')!
      const isHidden = (node: Element) => Boolean(node.closest('[aria-hidden="true"], [inert]'))
      const observer = new MutationObserver(() => {
        during.push(geometry())
        if (!status.textContent || completion.length) return
        const closingEditor = document.querySelector('[data-matter-editor][data-state="closed"]')
        completion.push({
          text: status.textContent,
          exitActive: Boolean(closingEditor?.getAnimations().some(
            (animation) => animation instanceof CSSAnimation && animation.animationName === "siui-overlay-exit",
          )),
          statusExposed: !isHidden(status),
          triggerInert: Boolean(measured[2].closest("[inert]")),
        })
        const region = measured[0]
        for (const animation of region.parentElement!.getAnimations({ subtree: true })) {
          const timing = animation.effect!.getTiming()
          animation.pause()
          animation.currentTime = 110
          during.push(geometry())
          animations.push({
            duration: Number(timing.duration),
            easing: (animation.effect as KeyframeEffect).getKeyframes()[0].easing,
            textOpacity: getComputedStyle(region).opacity,
          })
          animation.play()
        }
      })
      observer.observe(element, { childList: true, characterData: true, subtree: true })
      return { before, during, animations, completion, geometry, observer }
    })

    await trigger.press("Enter")
    await expect(editor.getByRole("textbox", { name: "Matter name" })).toBeFocused()
    const editorGeometry = () => editor.evaluate(async (element) => {
      await Promise.all(element.getAnimations().map((animation) => animation.finished))
      return [element, ...element.querySelectorAll("textarea, button")].map((node) => {
        const { x, y, width, height } = node.getBoundingClientRect()
        return [x, y, width, height]
      })
    })
    const beforeTyping = await editorGeometry()
    expect(beforeTyping[0][0]).toBeGreaterThanOrEqual(16)
    expect(beforeTyping[0][2]).toBeLessThanOrEqual(width - 32)
    await field.fill(longSummary)
    expect(await editorGeometry()).toEqual(beforeTyping)
    await save.press("Enter")
    await expect(editor).toBeHidden()
    await expect(trigger).toBeFocused()
    await expect(status).toHaveText("Matter details saved.")
    await expect(summary).toHaveAccessibleDescription("Scroll to read more")
    await expect(preview.getByText("Scroll to read more")).toBeVisible()
    await expect(summary).toHaveCSS("direction", rtl ? "rtl" : "ltr")

    const result = await measurements.evaluate(async ({ before, during, animations, completion, geometry, observer }) => {
      const feedback = document.querySelector('[aria-labelledby$="-saved-summary"]')!.parentElement!
      await Promise.all(feedback.getAnimations({ subtree: true }).map((animation) => animation.finished))
      observer.disconnect()
      return { before, during, animations, completion, after: geometry() }
    })
    expect(result.during.length).toBeGreaterThanOrEqual(1)
    for (const frame of [...result.during, result.after]) {
      for (const [index, box] of frame.entries()) {
        for (const [axis, value] of box.entries()) {
          expect(Math.abs(value - result.before[index][axis])).toBeLessThanOrEqual(0.5)
        }
      }
    }
    if (reducedMotion === "reduce") {
      expect(result.animations).toEqual([])
    } else {
      expect(result.completion).toEqual([
        { text: "Matter details saved.", exitActive: true, statusExposed: true, triggerInert: true },
      ])
      expect(result.animations).toEqual([
        { duration: 220, easing: expect.stringMatching(/^cubic-bezier/), textOpacity: "1" },
      ])
    }

    const paragraph = summary.locator("p")
    expect(await paragraph.textContent()).toBe(longSummary)
    await expect(paragraph).toHaveCSS("white-space", "pre-wrap")
    expect(await summary.evaluate((element) => element.scrollWidth)).toBe(
      await summary.evaluate((element) => element.clientWidth),
    )
    await page.keyboard.press("Shift+Tab")
    await expect(summary).toBeFocused()
    await expect(summary).toHaveCSS("outline-style", "solid")
    await expect.poll(() => summary.evaluate((element) => element.scrollTop)).toBe(0)
    await page.keyboard.press("End")
    await expect.poll(() => summary.evaluate((element) => (
      element.scrollHeight - element.clientHeight - element.scrollTop
    ))).toBeLessThanOrEqual(1)
    expect(await paragraph.evaluate((element, lastLine) => {
      const text = element.firstChild!
      const end = text.textContent!.length
      const range = document.createRange()
      range.setStart(text, end - lastLine.length)
      range.setEnd(text, end)
      const line = range.getBoundingClientRect()
      const region = element.parentElement!.getBoundingClientRect()
      return line.top >= region.top && line.bottom <= region.bottom
    }, lastLine)).toBe(true)
    await page.keyboard.press("Tab")
    await expect(trigger).toBeFocused()

    await trigger.press("Enter")
    await expect(field).toHaveValue(longSummary)
    await field.fill("")
    await editor.getByRole("button", { name: "Cancel" }).press("Enter")
    await expect(trigger).toBeFocused()
    expect(await paragraph.textContent()).toBe(longSummary)

    await trigger.press("Enter")
    await field.fill("")
    await save.press("Enter")
    await expect(trigger).toBeFocused()
    await expect(paragraph).toHaveText("No summary provided.")
    await expect(summary).not.toHaveAccessibleDescription("Scroll to read more")
    expect(await measurements.evaluate(({ geometry }) => geometry())).toEqual(result.before)
  })
}
