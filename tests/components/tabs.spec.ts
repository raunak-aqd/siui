import { expect, test, type Locator } from "@playwright/test"

function indicatorAlignmentError(list: Locator) {
  return list.evaluate((element) => {
    const indicator = element.querySelector('[data-slot="tabs-indicator"]')!
    const tab = element.querySelector('[role="tab"][aria-selected="true"]')!
    const line = indicator.getBoundingClientRect()
    const target = tab.getBoundingClientRect()
    const border = getComputedStyle(tab)
    return Math.max(
      Math.abs(line.left - (target.left + parseFloat(border.borderLeftWidth))),
      Math.abs(line.right - (target.right - parseFloat(border.borderRightWidth))),
      Math.abs(line.bottom - (target.bottom - parseFloat(border.borderBottomWidth) + 5)),
    )
  })
}

for (const direction of ["ltr", "rtl"] as const) {
  test(`moves focus and selection with the visual arrow direction in ${direction}`, async ({
    page,
  }) => {
    await page.goto("/components/tabs")
    if (direction === "rtl") {
      await page.getByRole("button", { name: "Right-to-left layout" }).click()
    }
    await expect(page.locator("html")).toHaveAttribute("dir", direction)

    const workspace = page.getByRole("region", { name: "Matter workspace" })
    const list = workspace.getByRole("tablist", { name: "Matter panels" })
    const overview = list.getByRole("tab", { name: "Overview" })
    const review = list.getByRole("tab", { name: "Review" })
    const activity = list.getByRole("tab", { name: "Activity" })
    const forward = direction === "rtl" ? "ArrowLeft" : "ArrowRight"
    const backward = direction === "rtl" ? "ArrowRight" : "ArrowLeft"

    await expect(overview).toHaveAttribute("aria-selected", "true")
    await overview.focus()
    await page.keyboard.press(forward)
    await expect(review).toBeFocused()
    await expect(review).toHaveAttribute("aria-selected", "true")
    await expect(overview).toHaveAttribute("aria-selected", "false")
    await expect.poll(() => review.evaluate((tab) => tab.matches(":focus-visible"))).toBe(true)

    const panel = workspace.getByRole("tabpanel", { name: "Review" })
    await expect(workspace.getByRole("tabpanel")).toHaveCount(1)
    await expect(panel).toBeVisible()
    await expect(review).toHaveAttribute("aria-controls", (await panel.getAttribute("id"))!)
    await page.keyboard.press("Tab")
    await expect(panel).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await expect(review).toBeFocused()

    await page.keyboard.press(backward)
    await expect(overview).toBeFocused()
    await expect(overview).toHaveAttribute("aria-selected", "true")
    await page.keyboard.press(backward)
    await expect(activity).toBeFocused()
    await expect(activity).toHaveAttribute("aria-selected", "true")
    await page.keyboard.press(forward)
    await expect(overview).toBeFocused()
    await expect(overview).toHaveAttribute("aria-selected", "true")
  })
}

test("announces reversible review feedback and retains it between panels", async ({ page }) => {
  await page.goto("/components/tabs")
  const workspace = page.getByRole("region", { name: "Matter workspace" })
  const review = workspace.getByRole("tab", { name: "Review" })
  await review.click()

  const panel = workspace.getByRole("tabpanel", { name: "Review" })
  const markReviewed = panel.getByRole("button", { name: "Mark reviewed" })
  await markReviewed.press("Space")
  await expect(panel.getByRole("status")).toHaveText("Clause reviewed")
  await expect(panel.getByRole("button", { name: "Reopen review" })).toBeFocused()

  await workspace.getByRole("tab", { name: "Activity" }).click()
  await expect(workspace.getByRole("tabpanel")).toContainText("Liability cap marked reviewed")
  await review.click()
  await expect(panel.getByRole("status")).toHaveText("Clause reviewed")
  await panel.getByRole("button", { name: "Reopen review" }).click()
  await expect(panel.getByRole("status")).toHaveText("Review pending")
  await workspace.getByRole("tab", { name: "Activity" }).click()
  await expect(workspace.getByRole("tabpanel")).toContainText("Maya Chen opened the matter")
  await expect(workspace.getByRole("tabpanel")).not.toContainText("Liability cap marked reviewed")
})

test("reverses one underline from its current position during rapid pointer selection", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/tabs")
  const list = page.getByRole("tablist", { name: "Matter panels" })
  const indicator = list.locator('[data-slot="tabs-indicator"]')
  await expect(indicator).toHaveCount(1)
  await expect(indicator).toHaveAttribute("aria-hidden", "true")
  await expect(indicator).toHaveCSS("pointer-events", "none")
  await expect(indicator).toHaveCSS("transition-property", "none")
  await expect.poll(() => indicatorAlignmentError(list)).toBeLessThan(0.5)

  const motion = await list.evaluate(async (element) => {
    const line = element.querySelector('[data-slot="tabs-indicator"]')!
    const [overview, , activity] = element.querySelectorAll('[role="tab"]')
    const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
    const select = (tab: Element) => tab.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }))
    const left = () => line.getBoundingClientRect().left
    function transformTransition() {
      const transition = line.getAnimations().find((animation) =>
        animation instanceof CSSTransition && animation.transitionProperty === "transform"
      )
      if (!transition) throw new Error("Expected an underline transform transition")
      return transition
    }

    const start = left()
    select(activity)
    await frame()
    // Sample the live transition at an exact time, independent of browser frame rate.
    const travel = transformTransition()
    travel.pause()
    travel.currentTime = 80
    const midFlight = left()
    const timing = getComputedStyle(line)
    const { transitionDuration, transitionTimingFunction } = timing
    select(overview)
    await frame()
    const retargeted = transformTransition()
    // The first sampled frame can already include travel back toward Overview.
    retargeted.pause()
    retargeted.currentTime = 0
    const retargetStart = left()
    retargeted.play()
    return {
      start, midFlight, retargetStart, transitionDuration, transitionTimingFunction,
      replacedTransition: retargeted !== travel,
      activityX: activity.getBoundingClientRect().left,
      overviewSelected: overview.getAttribute("aria-selected"),
      activitySelected: activity.getAttribute("aria-selected"),
    }
  })
  expect(motion.midFlight).toBeGreaterThan(motion.start + 1)
  expect(motion.midFlight).toBeLessThan(motion.activityX - 1)
  expect(motion.replacedTransition).toBe(true)
  expect(Math.abs(motion.retargetStart - motion.midFlight)).toBeLessThan(1)
  expect(motion.transitionDuration).toBe("0.22s, 0.22s")
  expect(motion.transitionTimingFunction).toBe("cubic-bezier(0.645, 0.045, 0.355, 1), cubic-bezier(0.645, 0.045, 0.355, 1)")
  expect(motion.overviewSelected).toBe("true")
  expect(motion.activitySelected).toBe("false")
  await expect(page.getByRole("tabpanel", { name: "Overview" })).toBeVisible()
  await expect.poll(() => indicatorAlignmentError(list)).toBeLessThan(0.5)

  await list.getByRole("tab", { name: "Activity" }).click()
  await expect(page.getByRole("tabpanel", { name: "Activity" })).toBeVisible()
  await expect.poll(() => indicatorAlignmentError(list)).toBeLessThan(0.5)
})

test("renders the selected underline and panel on the server", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  try {
    await page.goto("/components/tabs")
    const list = page.getByRole("tablist", { name: "Matter panels" })
    const overview = list.getByRole("tab", { name: "Overview" })
    await expect(list.locator('[data-slot="tabs-indicator"]')).toBeHidden()
    await expect(overview).toHaveAttribute("aria-selected", "true")
    await expect.poll(() => overview.evaluate((tab) => {
      const line = getComputedStyle(tab, "::after")
      return [line.content, line.opacity, line.transitionProperty]
    })).toEqual(['""', "1", "none"])
    await expect(page.getByRole("tabpanel", { name: "Overview" })).toContainText("Matter brief")
  } finally {
    await page.close()
  }
})

test("snaps the underline on direction, viewport and font changes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/tabs")
  const list = page.getByRole("tablist", { name: "Matter panels" })
  const indicator = list.locator('[data-slot="tabs-indicator"]')
  const review = list.getByRole("tab", { name: "Review" })
  await expect(indicator).toHaveCSS("background-color", "rgb(23, 23, 23)")
  await review.click()
  await expect(indicator).toHaveCSS("transition-property", "transform, width")

  await page.getByRole("button", { name: "Right-to-left layout" }).click()
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  await expect(indicator).toHaveCSS("transition-property", "none")
  await expect.poll(() => indicatorAlignmentError(list)).toBeLessThan(0.5)

  await page.getByRole("button", { name: "Dark mode" }).click()
  await expect(indicator).toHaveCSS("background-color", "rgb(252, 210, 24)")
  await list.getByRole("tab", { name: "Activity" }).click()
  await expect(indicator).toHaveCSS("transition-property", "transform, width")
  await page.setViewportSize({ width: 320, height: 900 })
  await expect(indicator).toHaveCSS("transition-property", "none")
  await expect.poll(() => indicatorAlignmentError(list)).toBeLessThan(0.5)

  await review.click()
  await expect(indicator).toHaveCSS("transition-property", "transform, width")
  await list.evaluate((element) => {
    element.style.fontFamily = "monospace"
    document.fonts.dispatchEvent(new Event("loadingdone"))
  })
  await expect(indicator).toHaveCSS("transition-property", "none")
  await expect.poll(() => indicatorAlignmentError(list)).toBeLessThan(0.5)
})

test("keeps the selected indicator visible with reduced motion and forced colors", async ({ page }) => {
  await page.goto("/components/tabs")
  const list = page.getByRole("tablist", { name: "Matter panels" })
  const indicator = list.locator('[data-slot="tabs-indicator"]')
  const review = list.getByRole("tab", { name: "Review" })
  await expect(indicator).toBeVisible()
  await page.emulateMedia({ reducedMotion: "reduce" })
  await review.click()
  await expect(review).toHaveAttribute("aria-selected", "true")
  await expect(review).toHaveCSS("transition-property", "none")
  await expect(indicator).toHaveCSS("transition-property", "none")
  expect(await indicatorAlignmentError(list)).toBeLessThan(0.5)
  await expect(page.getByRole("tabpanel", { name: "Review" })).toHaveCSS("animation-name", "none")

  await page.emulateMedia({ forcedColors: "active" })
  await expect(indicator).toBeHidden()
  await expect.poll(() => review.evaluate((tab) => {
    const line = getComputedStyle(tab, "::after")
    return [line.content, line.opacity, line.forcedColorAdjust]
  })).toEqual(['""', "1", "none"])
})

for (const viewport of [
  { width: 1440, height: 900, rtl: false, reducedMotion: "no-preference" },
  { width: 320, height: 900, rtl: true, reducedMotion: "reduce" },
] as const) {
  test(`reserves the panel and action footprint through rapid loading at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: viewport.reducedMotion })
    await page.goto("/components/tabs")
    if (viewport.rtl) {
      await page.getByRole("button", { name: "Right-to-left layout" }).click()
      await page.getByRole("button", { name: "Dark mode" }).click()
    }

    const workspace = page.getByRole("region", { name: "Matter workspace" })
    const overview = workspace.getByRole("tab", { name: "Overview" })
    const review = workspace.getByRole("tab", { name: "Review" })
    const activity = workspace.getByRole("tab", { name: "Activity" })
    const forward = viewport.rtl ? "ArrowLeft" : "ArrowRight"
    const backward = viewport.rtl ? "ArrowRight" : "ArrowLeft"
    const panel = workspace.getByRole("tabpanel", { name: "Review" })
    const list = workspace.getByRole("tablist", { name: "Matter panels" })
    const header = workspace.locator("header")
    const loading = workspace.getByRole("status").filter({ hasText: "Loading" })

    await activity.hover()
    await expect(overview).toHaveAttribute("aria-selected", "true")
    await expect(workspace.getByRole("tabpanel")).toHaveAttribute("aria-busy", "false")
    const footprint = await workspace.boundingBox()
    const headerBox = await header.boundingBox()
    const panelBox = await workspace.getByRole("tabpanel").boundingBox()
    const triggerBoxes = await Promise.all([overview.boundingBox(), review.boundingBox(), activity.boundingBox()])
    const scroll = await page.evaluate(() => window.scrollY)

    await page.clock.install()
    await page.clock.pauseAt(new Date(Date.now() + 1000))
    await overview.press(forward)
    // Radix schedules arrow-key focus in a zero-delay callback.
    await page.clock.runFor(1)
    await expect(review).toBeFocused()
    await expect(review).toHaveAttribute("aria-selected", "true")
    await expect(panel).toHaveAttribute("aria-busy", "true")
    await expect(loading).toHaveText("Loading Review…")
    await expect(workspace.getByRole("tabpanel")).toHaveCount(1)
    const skeleton = panel.locator('[data-slot="skeleton"]')
    await expect(skeleton.first()).toBeVisible()
    await expect(skeleton.first()).toHaveCSS("animation-name", viewport.rtl ? "none" : /sweep/)
    await expect(panel.getByRole("button")).toHaveCount(0)
    expect(await panel.boundingBox()).toEqual(panelBox)
    expect(await workspace.boundingBox()).toEqual(footprint)
    expect(await header.boundingBox()).toEqual(headerBox)
    expect(await Promise.all([overview.boundingBox(), review.boundingBox(), activity.boundingBox()])).toEqual(triggerBoxes)
    expect(await page.evaluate(() => window.scrollY)).toBe(scroll)

    await page.clock.runFor(160)
    await page.keyboard.press(forward)
    await page.clock.runFor(1)
    await expect(activity).toBeFocused()
    await expect(loading).toHaveText("Loading Activity…")
    await page.clock.runFor(160)
    await page.keyboard.press(backward)
    await page.clock.runFor(1)
    await expect(review).toBeFocused()
    await page.clock.runFor(250)
    await expect(panel).toHaveAttribute("aria-busy", "true")
    await expect(loading).toHaveText("Loading Review…")
    const actionBox = await skeleton.nth(4).boundingBox()

    await page.keyboard.press("Tab")
    await expect(panel).toBeFocused()
    const content = panel.locator('[data-slot="skeleton-reveal-content"]')
    const outgoing = panel.locator('[data-slot="skeleton-reveal-placeholder"]')
    if (!viewport.rtl) {
      // Freeze the crossfade as soon as the content mounts.
      await page.evaluate(() => {
        new MutationObserver((_, observer) => {
          if (!document.querySelector('[data-slot="skeleton-reveal-content"]')) return
          document.getAnimations().forEach((animation) => {
            if ((animation as CSSAnimation).animationName?.includes("reveal-")) animation.pause()
          })
          observer.disconnect()
        }).observe(document.body, { childList: true, subtree: true })
      })
    }
    await page.clock.runFor(170)
    await expect(panel).toHaveAttribute("aria-busy", "false")
    await expect(panel).toBeFocused()
    await expect(loading).toHaveCount(0)
    await expect(workspace.getByRole("tabpanel")).toHaveCount(1)
    await expect(panel.getByRole("heading", { name: "Liability cap" })).toBeVisible()
    const action = panel.getByRole("button", { name: "Mark reviewed" })
    if (viewport.rtl) {
      await expect(outgoing).toHaveCount(0)
      await expect(content).toHaveCSS("animation-name", "none")
    } else {
      // The arriving content and the outgoing placeholder crossfade in one box.
      await expect(outgoing).toHaveAttribute("aria-hidden", "true")
      await expect(outgoing).toHaveJSProperty("inert", true)
      await expect(outgoing).toHaveCSS("position", "absolute")
      expect(await action.boundingBox()).toEqual(actionBox)
      expect(await panel.boundingBox()).toEqual(panelBox)
      const frames = await panel.evaluate((element) => element.getAnimations({ subtree: true })
        .filter((animation) => (animation as CSSAnimation).animationName?.includes("reveal-"))
        .map((animation) => {
          animation.currentTime = 110
          const target = (animation.effect as KeyframeEffect).target as HTMLElement
          const style = getComputedStyle(target)
          return {
            slot: target.dataset.slot,
            duration: style.animationDuration,
            easing: style.animationTimingFunction,
            opacity: Number(style.opacity),
            blurred: style.filter.startsWith("blur("),
          }
        }))
      expect(frames.map(({ slot }) => slot).sort()).toEqual(["skeleton-reveal-content", "skeleton-reveal-placeholder"])
      for (const frame of frames) {
        expect(frame.duration).toBe("0.22s")
        expect(frame.easing).toMatch(/^cubic-bezier/)
        expect(frame.opacity).toBeGreaterThan(0)
        expect(frame.opacity).toBeLessThan(1)
        expect(frame.blurred).toBe(true)
      }
      await page.evaluate(() => document.getAnimations().forEach((animation) => animation.play()))
    }
    await expect(skeleton).toHaveCount(0)
    await expect(content).toHaveCSS("opacity", "1")
    await expect(content).toHaveCSS("filter", "none")
    expect(await action.boundingBox()).toEqual(actionBox)
    expect(await panel.boundingBox()).toEqual(panelBox)
    expect(await workspace.boundingBox()).toEqual(footprint)
    expect(await header.boundingBox()).toEqual(headerBox)
    expect(await Promise.all([overview.boundingBox(), review.boundingBox(), activity.boundingBox()])).toEqual(triggerBoxes)
    expect(await page.evaluate(() => window.scrollY)).toBe(scroll)
    await expect.poll(() => indicatorAlignmentError(list)).toBeLessThan(0.5)
    await page.keyboard.press("Tab")
    await expect(action).toBeFocused()
  })
}
