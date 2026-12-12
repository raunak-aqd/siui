import { expect, test } from "@playwright/test"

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

test("keeps the selected indicator visible with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/tabs")
  const workspace = page.getByRole("region", { name: "Matter workspace" })
  const review = workspace.getByRole("tab", { name: "Review" })
  const indicatorTransition = () =>
    review.evaluate((tab) => getComputedStyle(tab, "::after").transitionProperty)

  await expect.poll(indicatorTransition).toBe("opacity")
  await page.emulateMedia({ reducedMotion: "reduce" })
  await review.click()
  await expect(review).toHaveAttribute("aria-selected", "true")
  await expect(review).toHaveCSS("transition-property", "none")
  await expect.poll(indicatorTransition).toBe("none")
  await expect.poll(() => review.evaluate((tab) => getComputedStyle(tab, "::after").opacity)).toBe("1")
  await expect(workspace.getByRole("tabpanel", { name: "Review" })).toHaveCSS("animation-name", "none")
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
    const header = workspace.locator("header")
    const loading = workspace.getByRole("status").filter({ hasText: "Loading" })

    await activity.hover()
    await expect(overview).toHaveAttribute("aria-selected", "true")
    await expect(workspace.getByRole("tabpanel")).toHaveAttribute("aria-busy", "false")
    const footprint = await workspace.boundingBox()
    const headerBox = await header.boundingBox()
    const panelBox = await workspace.getByRole("tabpanel").boundingBox()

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
    await page.clock.runFor(170)
    await expect(panel).toHaveAttribute("aria-busy", "false")
    await expect(panel).toBeFocused()
    await expect(loading).toHaveCount(0)
    await expect(skeleton).toHaveCount(0)
    await expect(workspace.getByRole("tabpanel")).toHaveCount(1)
    await expect(panel.getByRole("heading", { name: "Liability cap" })).toBeVisible()
    const reveal = panel.locator(":scope > div")
    await expect(reveal).toHaveCSS("animation-name", viewport.rtl ? "none" : "enter")
    if (!viewport.rtl) {
      await expect(reveal).toHaveCSS("animation-duration", "0.22s")
      await expect(reveal).toHaveCSS("animation-timing-function", /^cubic-bezier/)
    }
    const action = panel.getByRole("button", { name: "Mark reviewed" })
    expect(await action.boundingBox()).toEqual(actionBox)
    expect(await panel.boundingBox()).toEqual(panelBox)
    expect(await workspace.boundingBox()).toEqual(footprint)
    expect(await header.boundingBox()).toEqual(headerBox)
    await page.keyboard.press("Tab")
    await expect(action).toBeFocused()
  })
}
