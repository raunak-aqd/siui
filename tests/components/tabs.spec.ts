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
  await markReviewed.focus()
  await page.keyboard.press("Space")
  await expect(panel.getByRole("status")).toHaveText("Clause reviewed")
  await expect(panel.getByRole("button", { name: "Reopen review" })).toBeFocused()

  await workspace.getByRole("tab", { name: "Activity" }).click()
  await expect(workspace.getByRole("tabpanel")).toContainText("Liability cap marked reviewed")
  await review.click()
  await expect(panel.getByRole("status")).toHaveText("Clause reviewed")
  await panel.getByRole("button", { name: "Reopen review" }).click()
  await expect(panel.getByRole("status")).toHaveText("Review pending")
  await workspace.getByRole("tab", { name: "Activity" }).click()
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

test("animates a single active panel without resizing the narrow specimen", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/tabs")
  const workspace = page.getByRole("region", { name: "Matter workspace" })
  const review = workspace.getByRole("tab", { name: "Review" })
  const initialHeight = (await workspace.boundingBox())!.height
  await review.press("ArrowRight")
  const panel = workspace.getByRole("tabpanel", { name: "Activity" })
  await expect(panel).toHaveCSS("animation-name", "enter")
  await expect(panel).toHaveCSS("animation-duration", "0.16s")
  expect((await workspace.boundingBox())!.height).toBe(initialHeight)
  await expect(workspace.getByRole("tabpanel")).toHaveCount(1)
  await page.keyboard.press("Tab")
  await expect(panel).toBeFocused()
  await page.keyboard.press("Shift+Tab")
  await page.keyboard.press("ArrowLeft")
  await expect(workspace.getByRole("tabpanel", { name: "Review" })).toHaveCSS("animation-name", "enter")
  await expect(workspace.getByRole("tabpanel")).toHaveCount(1)
})
