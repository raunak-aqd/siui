import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

import { directionCookie, modeCookie } from "../../components/guide/navigation"

function parts(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" })

  return {
    preview,
    input: preview.getByRole("combobox", { name: "Search matter actions" }),
    list: preview.getByRole("listbox", { name: "Matter actions" }),
    clear: preview.getByRole("button", { name: "Clear search" }),
    trigger: preview.getByRole("button", { name: "Open palette" }),
    result: preview.getByRole("region", { name: "Next task" }),
    adjacent: page.getByRole("navigation", { name: "Adjacent components" }),
  }
}

function bounds(locators: Locator[]) {
  return Promise.all(locators.map((locator) => locator.evaluate((element) => {
    const rect = element.getBoundingClientRect()
    return [rect.left + scrollX, rect.top + scrollY, rect.width, rect.height]
  })))
}

test("searches and sets a persistent next task without moving the list or its neighbors", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/command")
  await page.evaluate(() => document.fonts.ready)

  const { preview, input, list, clear, trigger, result, adjacent } = parts(page)
  const current = result.locator("[data-current]")
  await expect(current).toContainText("No task selected")
  await expect(current).toHaveCSS("animation-name", "none")

  await trigger.focus()
  await page.keyboard.press("Tab")
  await expect(input).toBeFocused()
  await expect(preview.locator('[data-slot="input-group"]')).toHaveCSS("outline-width", "2px")
  const landmarks = [input, list, clear, trigger, result, adjacent]
  const before = await bounds(landmarks)

  await input.press("ArrowDown")
  const delivery = list.getByRole("option", { name: "Check proof of delivery", selected: true })
  await expect(delivery).toHaveCSS("outline-style", "solid")
  await expect(input).toHaveAttribute("aria-activedescendant", (await delivery.getAttribute("id"))!)
  await result.evaluate((element) => {
    element.addEventListener("animationstart", (event) => {
      if (!(event.target instanceof HTMLElement)) return
      const entrance = event.target.getAnimations()[0]
      entrance.pause()
      entrance.currentTime = 100
    }, { once: true })
  })
  await input.press("Enter")
  await expect(result.getByRole("status")).toHaveText("Next task set to Check proof of delivery.")
  await expect(current).toHaveCSS("animation-duration", "0.22s")
  await expect(current).toHaveCSS("animation-timing-function", "cubic-bezier(0.2, 0.7, 0.3, 1)")
  await expect.poll(() => current.evaluate((element) => element.getAnimations()[0]?.playState)).toBe("paused")
  const opacity = await current.evaluate((element) => Number(getComputedStyle(element).opacity))
  expect(opacity).toBeGreaterThan(0.8)
  expect(opacity).toBeLessThan(1)
  expect(await bounds(landmarks)).toEqual(before)

  await input.press("ArrowUp")
  await input.press("Enter")
  await expect(result.getByRole("status")).toHaveText("Next task set to Review lease notice.")
  await expect(input).toBeFocused()

  await input.fill("download")
  const unavailable = list.getByRole("option", { name: "Export filing bundle" })
  await expect(list.getByRole("option")).toHaveCount(1)
  await expect(unavailable).toBeDisabled()
  await expect(unavailable).toHaveAccessibleName("Export filing bundle Counsel sign-off required")
  await input.press("ArrowDown")
  await input.press("Enter")
  await expect(unavailable).toHaveAttribute("aria-selected", "false")
  await expect(result.getByRole("status")).toHaveText("Next task set to Review lease notice.")

  await input.fill("zzzz")
  const empty = list.getByRole("option", { name: /^No matching actions/ })
  await expect(empty).toBeVisible()
  await expect(empty).toBeDisabled()
  await expect(preview.getByRole("status").filter({ hasText: "No matching actions." })).toHaveCount(1)
  await expect(list.getByRole("option")).toHaveCount(1)
  await expect(input).not.toHaveAttribute("aria-activedescendant", /.+/)
  await input.press("Tab")
  await expect(clear).toBeFocused()
  await clear.press("Enter")
  await expect(input).toBeFocused()
  await expect(input).toHaveValue("")
  await expect(list.getByRole("option")).toHaveCount(4)
  await expect(current).toHaveCSS("opacity", "1")
  expect(await bounds(landmarks)).toEqual(before)
})

test("keeps the narrow dark RTL layout steady and reveals the task immediately with reduced motion", async ({ baseURL, context, page }) => {
  await context.addCookies([
    { name: directionCookie, value: "rtl", url: baseURL },
    { name: modeCookie, value: "dark", url: baseURL },
  ])
  await page.setViewportSize({ width: 320, height: 900 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/components/command")
  await page.evaluate(() => document.fonts.ready)

  const { preview, input, list, clear, trigger, result, adjacent } = parts(page)
  await expect(page.locator("html")).toHaveClass(/dark/)
  await expect(input).toHaveCSS("direction", "rtl")
  const searchIcon = preview.locator('[data-slot="input-group-addon"]')
  const [inputBox, iconBox] = await bounds([input, searchIcon])
  expect(iconBox[0]).toBeGreaterThan(inputBox[0] + inputBox[2])
  const landmarks = [input, list, clear, trigger, result, adjacent]
  const before = await bounds(landmarks)

  await input.fill("courier")
  const delivery = list.getByRole("option", { name: "Check proof of delivery" })
  await expect(list.getByRole("option")).toHaveCount(1)
  await delivery.click()
  await expect(input).toBeFocused()
  const current = result.locator("[data-current]")
  await expect(current).toContainText("Verify the courier receipt against the date in the service log.")
  await expect(current).toHaveCSS("animation-name", "none")
  await expect(current).toHaveCSS("opacity", "1")

  await input.fill("zzzz")
  await expect(list.getByText("No matching actions", { exact: true })).toBeVisible()
  await expect(current).toContainText("Check proof of delivery")
  expect(await bounds(landmarks)).toEqual(before)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  const accessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"])
    .analyze()
  expect(accessibility.violations).toEqual([])
})

test("names and describes the modal palette within its isolated surface and returns focus", async ({ page }) => {
  await page.goto("/components/command")
  const { trigger, result } = parts(page)
  await trigger.focus()
  await trigger.press("Enter")

  const dialog = page.getByRole("dialog", { name: "Harbor Point matter actions" })
  await expect(dialog).toHaveAccessibleDescription("Search available actions and set the next task for this matter.")
  await expect(dialog.getByRole("heading", { name: "Harbor Point matter actions" })).toHaveCount(1)
  const input = dialog.getByRole("combobox", { name: "Search matter actions" })
  await expect(input).toBeFocused()
  await input.press("Shift+Tab")
  await expect(dialog.getByRole("button", { name: "Close", exact: true })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()

  await trigger.press("Space")
  await expect(input).toBeFocused()
  await input.fill("evidence")
  await expect(dialog.getByRole("option", { name: "Prepare exhibit index", selected: true })).toBeVisible()
  await input.press("Enter")
  await expect(dialog.getByRole("region", { name: "Next task" }).getByRole("status"))
    .toHaveText("Next task set to Prepare exhibit index.")
  await expect(input).toBeFocused()
  await input.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await expect(result.getByRole("status")).toHaveText("Next task set to Prepare exhibit index.")
})
