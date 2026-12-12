import { expect, test, type Locator } from "@playwright/test"

async function geometry(locator: Locator) {
  return locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x + window.scrollX, y + window.scrollY, width, height]
  })
}

test("changes local reading order and Radix arrows without changing the guide", async ({ page }) => {
  await page.goto("/components/direction")
  const preview = page.getByRole("region", { name: "Live preview" })
  const options = preview.getByRole("radiogroup", { name: "Preview language" })
  const english = options.getByRole("radio", { name: "English" })
  const arabic = options.getByRole("radio", { name: "العربية" })
  const notice = preview.getByRole("region", { name: /Renewal notice|إشعار التجديد/ })
  const tabs = notice.getByRole("tablist")
  const clause = tabs.getByRole("tab", { name: /Clause|البند/ })
  const delivery = tabs.getByRole("tab", { name: /Delivery|التبليغ/ })
  const deadline = tabs.getByRole("tab", { name: /Deadline|المهلة/ })

  await expect(english).toBeChecked()
  await expect(notice).toHaveAttribute("lang", "en")
  await expect(notice.locator('[data-slot="tabs"]')).toHaveAttribute("dir", "ltr")
  expect((await geometry(clause))[0]).toBeLessThan((await geometry(deadline))[0])

  await english.focus()
  await page.keyboard.press("Tab")
  await expect(clause).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(delivery).toBeFocused()
  await expect(delivery).toHaveAttribute("aria-selected", "true")
  await expect(delivery).toHaveAttribute("tabindex", "0")
  await page.keyboard.press("Tab")
  await expect(notice.getByRole("tabpanel", { name: "Delivery" })).toBeFocused()

  await page.keyboard.press("Shift+Tab")
  await page.keyboard.press("Shift+Tab")
  await expect(english).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(arabic).toBeChecked()
  await expect(arabic).toBeFocused()
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr")
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
  await expect(notice).toHaveAttribute("lang", "ar")
  await expect(notice).toHaveAttribute("dir", "rtl")
  await expect(notice.locator('[data-slot="tabs"]')).toHaveAttribute("dir", "rtl")
  await expect(delivery).toHaveAttribute("aria-selected", "true")
  expect((await geometry(clause))[0]).toBeGreaterThan((await geometry(deadline))[0])

  await page.keyboard.press("Tab")
  await expect(delivery).toBeFocused()
  await page.keyboard.press("ArrowLeft")
  await expect(deadline).toBeFocused()
  await expect(deadline).toHaveAttribute("aria-selected", "true")
  await expect(deadline).toHaveCSS("outline-style", "solid")
  await page.keyboard.press("ArrowRight")
  await expect(delivery).toBeFocused()
  await expect(notice.getByRole("tabpanel")).toHaveCount(1)
  await expect(notice.getByRole("tabpanel", { name: "التبليغ" }).locator('[lang="ar"] bdi'))
    .toHaveText("notices@cedar.example")
  await expect(notice.getByRole("tabpanel", { name: "التبليغ" }).locator('[lang="ar"] bdi'))
    .toHaveCSS("direction", "ltr")
})

for (const narrow of [false, true]) {
  test(`holds surrounding layout through wrapped notice states in ${narrow ? "narrow dark RTL with reduced motion" : "light LTR"}`, async ({ page, baseURL }) => {
    await page.setViewportSize(narrow ? { width: 320, height: 900 } : { width: 1440, height: 1000 })
    await page.emulateMedia({ reducedMotion: narrow ? "reduce" : "no-preference" })
    await page.context().addCookies([
      { name: "siui-mode", value: narrow ? "dark" : "light", url: baseURL! },
      { name: "siui-direction", value: narrow ? "rtl" : "ltr", url: baseURL! },
    ])
    await page.goto("/components/direction")
    await page.evaluate(() => document.fonts.ready)

    const preview = page.getByRole("region", { name: "Live preview" })
    const options = preview.getByRole("radiogroup", { name: "Preview language" })
    const english = options.getByRole("radio", { name: "English" })
    const arabic = options.getByRole("radio", { name: "العربية" })
    const notice = preview.getByRole("region", { name: /Renewal notice|إشعار التجديد/ })
    const tabs = notice.getByRole("tablist")
    const panel = notice.getByRole("tabpanel")
    const nav = page.getByRole("navigation", { name: "Adjacent components" })
    await expect(page.locator("html")).toHaveAttribute("dir", narrow ? "rtl" : "ltr")
    await expect(notice.locator('[data-slot="tabs"]')).toHaveAttribute("dir", "ltr")
    await expect(panel).toHaveAccessibleName("Clause")

    const landmarks = [options, notice, tabs, panel, nav]
    await options.scrollIntoViewIfNeeded()
    const scrollTop = await page.evaluate(() => window.scrollY)
    const baseline = await Promise.all(landmarks.map(geometry))
    async function expectStable() {
      expect(await page.evaluate(() => window.scrollY)).toBe(scrollTop)
      const current = await Promise.all(landmarks.map(geometry))
      current.forEach((bounds, index) => {
        bounds.forEach((value, coordinate) => expect(Math.abs(value - baseline[index][coordinate])).toBeLessThan(1))
      })
    }

    await tabs.getByRole("tab", { name: "Clause" }).press("ArrowRight")
    await expect(panel).toHaveAccessibleName("Delivery")
    await expectStable()

    await arabic.click()
    await expect(arabic).toBeChecked()
    await expect(panel).toHaveAccessibleName("التبليغ")
    await expectStable()

    const copy = panel.locator('[lang="ar"]')
    if (narrow) {
      await expect(panel).toHaveCSS("animation-name", "none")
      await expect(copy).toHaveCSS("transition-property", "none")
      await expect(copy).toHaveCSS("opacity", "1")
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    } else {
      await expect(copy).toHaveCSS("transition-duration", "0.22s")
      await expect(copy).toHaveCSS("transition-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)")
      await expect(copy).toHaveCSS("opacity", "1")
    }
    await expectStable()

    await tabs.getByRole("tab", { name: "التبليغ" }).press("ArrowLeft")
    await expect(panel).toHaveAccessibleName("المهلة")
    await expectStable()
    await english.click()
    await expect(panel).toHaveAccessibleName("Deadline")
    await expectStable()
  })
}
