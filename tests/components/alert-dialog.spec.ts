import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

import { directionCookie, modeCookie } from "../../components/guide/navigation"

const route = "/components/alert-dialog"
const note = "Check the renewal date before sending the lease summary."

function controls(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" })
  const dialog = page.getByRole("alertdialog", { name: "Remove draft note?" })

  return {
    preview,
    trigger: preview.getByRole("button", { name: "Remove draft note" }),
    reset: preview.getByRole("button", { name: "Reset example" }),
    heading: preview.getByRole("heading", { name: "Draft note" }),
    status: preview.getByRole("status"),
    feedbackIcon: preview.locator('[data-slot="draft-feedback-icon"]'),
    adjacent: page.getByRole("navigation", { name: "Adjacent components" }),
    dialog,
    keep: dialog.getByRole("button", { name: "Keep draft" }),
    remove: dialog.getByRole("button", { name: "Remove draft", exact: true }),
    scrim: page.locator('[data-slot="alert-dialog-overlay"]'),
  }
}

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(results.violations).toEqual([])
}

async function checkOpenAccessibility(page: Page) {
  const { dialog } = controls(page)
  await expect(dialog).toHaveAccessibleDescription(
    "The lease renewal note will be permanently removed. This action cannot be undone.",
  )
  await expectNoAxeViolations(page)
  await expect(dialog).toBeVisible()
}

test("keeps the draft on Escape and safe activation, then publishes completion on confirmation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto(route)
  await expect(page.getByRole("heading", { name: "Alert Dialog", level: 1 })).toBeVisible()
  const { preview, trigger, reset, heading, status, feedbackIcon, dialog, keep, remove, scrim } = controls(page)

  await trigger.focus()
  await page.keyboard.press("Enter")
  await expect(keep).toBeFocused()
  await expect(feedbackIcon).toHaveCount(0)
  await expect(dialog).toHaveCSS("animation-duration", "0.24s")
  await expect(scrim).toHaveCSS("animation-duration", "0.24s")
  await checkOpenAccessibility(page)
  await page.keyboard.press("Shift+Tab")
  await expect(remove).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(keep).toBeFocused()
  await page.mouse.click(5, 5)
  await expect(dialog).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(scrim).toHaveCSS("animation-duration", "0.18s")
  await expect(scrim).toHaveCSS("animation-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)")
  await expect(trigger).toBeFocused()
  await expect(preview.getByText(note)).toBeVisible()

  await page.keyboard.press("Space")
  await expect(keep).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(trigger).toBeFocused()
  await expect(preview.getByText(note)).toBeVisible()
  await expect(status).toBeEmpty()

  await page.keyboard.press("Enter")
  await expect(keep).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(remove).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.locator('[data-slot="alert-dialog-content"]')).toHaveCount(0)
  await expect(heading).toBeFocused()
  await expect(preview.getByText(note)).toBeHidden()
  await expect(status).toHaveText("Draft note removed.")
  await expect(feedbackIcon).toHaveCSS("animation-name", "enter")
  await expect(feedbackIcon).toHaveCSS("animation-duration", "0.22s")
  await expect(feedbackIcon).toHaveCSS("animation-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)")
  await page.keyboard.press("Tab")
  await expect(reset).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(heading).toBeFocused()
  await expect(preview.getByText(note)).toBeVisible()
  await expect(status).toHaveText("Sample draft restored.")
  await expect(feedbackIcon).toHaveCSS("animation-name", "enter")
  await expect(feedbackIcon).toHaveCSS("animation-duration", "0.22s")
  const restoredIcon = await feedbackIcon.elementHandle()
  await trigger.press("Enter")
  await expect(keep).toBeFocused()
  expect(await restoredIcon.evaluate((node) => node.isConnected)).toBe(true)
})

test("publishes completion during the retained exit while keeping background controls inert", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto(route)
  const { preview, trigger, keep, remove, heading, status, scrim } = controls(page)
  const panel = page.locator('[data-slot="alert-dialog-content"]')
  const opener = await trigger.elementHandle()
  const focusTarget = await heading.elementHandle()
  const liveRegion = await status.elementHandle()
  await expect(status).toHaveAttribute("aria-live", "polite")
  await page.addStyleTag({ content: `
    [data-state="closed"]:is([data-slot="alert-dialog-content"], [data-slot="alert-dialog-overlay"]) {
      animation-play-state: paused;
    }
  ` })

  await trigger.press("Enter")
  await expect(keep).toBeFocused()
  expect(await opener.evaluate((node) => Boolean(node.closest('[aria-hidden="true"][inert]')))).toBe(true)
  await expect(status).toBeEmpty()
  await expect(scrim).not.toHaveAttribute("inert")

  await page.keyboard.press("Tab")
  await expect(remove).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(panel).toHaveAttribute("data-state", "closed")
  await expect(panel).toHaveAttribute("inert", "")
  await expect(panel).toHaveCSS("animation-play-state", "paused")
  await expect(preview.getByText("No draft note.")).toBeVisible()
  await expect(status).toHaveText("Draft note removed.")
  expect(await liveRegion.evaluate((node) => node.isConnected && !node.closest('[aria-hidden="true"], [inert]'))).toBe(true)
  expect(await focusTarget.evaluate((node) => {
    node.focus()
    return {
      isolated: Boolean(node.closest('[aria-hidden="true"][inert]')),
      focused: document.activeElement === node,
    }
  })).toEqual({ isolated: true, focused: false })
  await expectNoAxeViolations(page)

  for (const layer of [scrim, panel]) {
    await layer.evaluate((node) => {
      for (const animation of node.getAnimations()) animation.finish()
    })
    await expect(layer).toHaveCount(0)
  }
  await expect(heading).toBeFocused()
  await expect(status).toHaveText("Draft note removed.")
})

for (const width of [320, 375]) {
  test(`fits and snaps in dark RTL at ${width}px`, async ({ baseURL, context, page }) => {
    await page.setViewportSize({ width, height: 640 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await context.addCookies([
      { name: directionCookie, value: "rtl", url: baseURL },
      { name: modeCookie, value: "dark", url: baseURL },
    ])
    await page.goto(route)
    const { adjacent, preview, trigger, reset, heading, status, feedbackIcon, dialog, keep, remove, scrim } = controls(page)
    await expect(adjacent.getByRole("link")).toHaveCount(2)
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    function navigationPosition() {
      return adjacent.evaluate((nav) => {
        const { left, top, width, height } = nav.getBoundingClientRect()
        return { x: left + window.scrollX, y: top + window.scrollY, width, height }
      })
    }
    const initialPosition = await navigationPosition()
    await trigger.press("Enter")
    await expect(keep).toBeFocused()
    await expect(dialog).toHaveCSS("direction", "rtl")
    await expect(dialog).toHaveCSS("animation-name", "none")
    await expect(scrim).toHaveCSS("animation-name", "none")
    const bounds = (await dialog.boundingBox())!
    expect(bounds.x).toBeGreaterThanOrEqual(16)
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width - 16)
    expect(bounds.x + bounds.width / 2).toBeCloseTo(width / 2)
    expect(bounds.y + bounds.height / 2).toBeCloseTo(320)
    await checkOpenAccessibility(page)
    await page.keyboard.press("Escape")
    await expect(scrim).toHaveCount(0)
    await expect(trigger).toBeFocused()

    await trigger.press("Enter")
    await expect(keep).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(remove).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(heading).toBeFocused()
    await expect(preview.getByText("No draft note.")).toBeVisible()
    await expect(status).toHaveText("Draft note removed.")
    await expect(feedbackIcon).toHaveCSS("animation-name", "none")
    expect(await preview.ariaSnapshot()).not.toContain(note)
    expect(await navigationPosition()).toEqual(initialPosition)

    await page.keyboard.press("Tab")
    await expect(reset).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(heading).toBeFocused()
    await expect(preview.getByText(note)).toBeVisible()
    await expect(status).toHaveText("Sample draft restored.")
    await expect(feedbackIcon).toHaveCSS("animation-name", "none")
    expect(await navigationPosition()).toEqual(initialPosition)
  })
}
