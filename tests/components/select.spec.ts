import { AxeBuilder } from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

import { directionCookie, modeCookie } from "../../components/guide/navigation"

const heading = "Choose matter jurisdiction"
const dubai = "Dubai International Financial Centre"

test("uses the placeholder, keyboard typeahead and selection feedback", async ({ page }) => {
  await page.goto("/components/select")
  const specimen = page.getByRole("region", { name: heading })
  const trigger = specimen.getByRole("combobox", { name: "Jurisdiction" })
  const status = specimen.getByRole("status")

  await expect(trigger).toHaveText("Select a jurisdiction")
  await expect(status).toHaveText("Awaiting jurisdiction")
  await trigger.focus()
  await page.keyboard.press("ArrowDown")
  const list = page.getByRole("listbox")
  await expect(list.getByRole("option", { name: "Abu Dhabi Global Market" })).toBeFocused()
  await page.keyboard.type("du")
  await expect(list.getByRole("option", { name: dubai })).toBeFocused()
  await expect(page.getByText("Awaiting jurisdiction", { exact: true })).toHaveText("Awaiting jurisdiction")
  await page.keyboard.press("Enter")
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveText(dubai)
  await expect(status).toHaveText(`Intake jurisdiction set to ${dubai}.`)

  await trigger.press("Enter")
  await expect(list.getByRole("option", { name: dubai })).toHaveAttribute("aria-selected", "true")
  await page.keyboard.press("ArrowDown")
  await expect(list.getByRole("option", { name: "England and Wales" })).toBeFocused()
  await expect(list.getByRole("option", { name: /Singapore.*Unavailable/ })).toBeDisabled()
  await page.keyboard.press("ArrowDown")
  await expect(list.getByRole("option", { name: "United States" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(list).toBeHidden()
  await expect(trigger).toBeFocused()
  await expect(status).toHaveText(`Intake jurisdiction set to ${dubai}.`)
})

test("opens the portaled list in RTL and retains keyboard selection", async ({ page }) => {
  await page.goto("/components/select")
  const trigger = page.getByRole("region", { name: heading }).getByRole("combobox")
  await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
  await expect(trigger).toHaveCSS("direction", "rtl")
  await trigger.press("ArrowDown")
  const list = page.getByRole("listbox")
  await expect(list).toHaveCSS("direction", "rtl")
  await page.keyboard.press("End")
  await expect(list.getByRole("option", { name: "United States" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveText("United States")
})

for (const { width, dir, mode, reducedMotion } of [
  { width: 1440, dir: "ltr", mode: "light", reducedMotion: "no-preference" },
  { width: 320, dir: "rtl", mode: "dark", reducedMotion: "reduce" },
] as const) {
  test(`keeps focus inside the open Select and passes axe in ${mode} ${dir} at ${width}px`, async ({ page, context, baseURL }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion })
    await context.addCookies([
      { name: directionCookie, value: dir, url: baseURL! },
      { name: modeCookie, value: mode, url: baseURL! },
    ])
    await page.goto("/components/select")

    const trigger = page.getByRole("combobox", { name: "Jurisdiction" })
    const list = page.getByRole("listbox", { name: "Jurisdiction" })
    const option = list.getByRole("option", { name: "Abu Dhabi Global Market" })
    const shell = page.locator('[data-slot="sidebar-wrapper"]')
    await trigger.press("ArrowDown")
    await expect(option).toBeFocused()
    await expect(shell).toHaveAttribute("aria-hidden", "true")
    await expect(shell).toHaveAttribute("inert", "")
    await list.evaluate(async (node) => {
      await Promise.all(node.getAnimations().map((animation) => animation.finished))
    })

    for (const key of ["Tab", "Shift+Tab"]) {
      await page.keyboard.press(key)
      await expect(option).toBeFocused()
      await expect(list).toHaveAttribute("data-state", "open")
    }

    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze()
    expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([])

    await page.keyboard.press("Escape")
    await expect(list).toHaveCount(0)
    await expect(trigger).toBeFocused()
    await expect(shell).not.toHaveAttribute("inert")

    await trigger.press("ArrowDown")
    await expect(option).toBeFocused()
    await expect(list).toBeInViewport()
    const bounds = (await list.boundingBox())!
    await page.mouse.click(width / 2, bounds.y > 40 ? 24 : 860)
    await expect(list).toHaveCount(0)
    await expect(trigger).toBeFocused()
    await expect(shell).not.toHaveAttribute("inert")
  })
}

for (const { width, dir, mode, reducedMotion } of [
  { width: 320, dir: "ltr", mode: "light", reducedMotion: "no-preference" },
  { width: 375, dir: "rtl", mode: "dark", reducedMotion: "reduce" },
] as const) {
  test(`keeps the trigger and wrapped feedback stable at ${width}px ${dir}`, async ({ page, context, baseURL }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion })
    await context.addCookies([
      { name: directionCookie, value: dir, url: baseURL! },
      { name: modeCookie, value: mode, url: baseURL! },
    ])
    await page.goto("/components/select")
    await page.evaluate(() => document.fonts.ready.then(() => undefined))

    const trigger = page.getByRole("combobox", { name: "Jurisdiction" })
    const specimen = page.getByRole("region", { name: heading, includeHidden: true })
    const status = specimen.locator('[role="status"]')
    const feedback = status.locator(":scope > span")
    const list = page.getByRole("listbox", { name: "Jurisdiction" })
    const geometry = () => specimen.evaluate((element) => {
      const trigger = element.querySelector<HTMLElement>('[role="combobox"]')!
      const hint = trigger.parentElement!.querySelector("p")!
      const status = element.querySelector('[role="status"]')!
      const navigation = element.closest("article")!.querySelector("nav")!
      const measure = (node: Element) => {
        const { x, y, width, height } = node.getBoundingClientRect()
        return { x: x + window.scrollX, y: y + window.scrollY, width, height }
      }
      return {
        trigger: measure(trigger),
        field: measure(trigger.parentElement!),
        hint: measure(hint),
        status: measure(status),
        navigation: measure(navigation),
      }
    })

    await trigger.focus()
    await expect(status).toHaveText("Awaiting jurisdiction")
    const baseline = await geometry()
    expect(baseline.trigger.width).toBe(baseline.field.width)
    expect(baseline.trigger.x).toBe(baseline.field.x)

    await trigger.press("ArrowDown")
    await page.keyboard.type("du")
    await expect(list.getByRole("option", { name: dubai, exact: true })).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(status).toHaveText(`Intake jurisdiction set to ${dubai}.`)
    expect(await geometry()).toEqual(baseline)
    expect(await feedback.evaluate((node) =>
      node.getBoundingClientRect().height > parseFloat(getComputedStyle(node).lineHeight)
    )).toBe(true)

    if (reducedMotion === "reduce") {
      await expect(feedback).toHaveCSS("animation-name", "none")
      await expect(feedback).toHaveCSS("opacity", "1")
    } else {
      await expect(feedback).not.toHaveCSS("animation-name", "none")
      await expect(feedback).toHaveCSS("animation-duration", "0.22s")
      await expect(feedback).toHaveCSS("animation-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)")
      await feedback.evaluate(async (node) => {
        await Promise.all(node.getAnimations().map((animation) => animation.finished))
      })
    }

    await expect(trigger).toBeFocused()
    await expect(trigger).toHaveAccessibleName("Jurisdiction")
    await expect(trigger).toHaveAccessibleDescription(`${dubai} Type a name to jump to a jurisdiction.`)
    const selectedLabel = trigger.getByText(dubai, { exact: true })
    await expect(selectedLabel).toHaveCSS("text-overflow", "ellipsis")
    expect(await selectedLabel.evaluate((node) => node.scrollWidth > node.clientWidth)).toBe(true)
    expect(await geometry()).toEqual(baseline)

    await trigger.press("Enter")
    await expect(list.getByRole("option", { name: dubai, exact: true })).toBeFocused()
    await page.keyboard.press("End")
    await expect(list.getByRole("option", { name: "United States", exact: true })).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(status).toHaveText("Intake jurisdiction set to United States.")
    await expect(trigger).toBeFocused()
    expect(await geometry()).toEqual(baseline)
  })
}
