import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

import { directionCookie, modeCookie } from "../../components/guide/navigation"

function review(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" })
  const source = preview.getByRole("region", { name: "Services agreement · Draft 04" })
  return {
    preview,
    source,
    renewal: preview.getByRole("button", { name: "§ 8.2 Renewal deadline" }),
    delivery: preview.getByRole("button", { name: "§ 11.4 Notice delivery" }),
    status: preview.getByRole("status"),
    nav: page.getByRole("navigation", { name: "Adjacent components" }),
  }
}

function geometry(...landmarks: Locator[]) {
  return Promise.all(landmarks.map((locator) => locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x + scrollX, y + scrollY, width, height]
  })))
}

test("opens the cited clause on keyboard activation and keeps review landmarks steady", async ({ page, context, baseURL }) => {
  await context.addCookies([
    { name: modeCookie, value: "light", url: baseURL },
    { name: directionCookie, value: "ltr", url: baseURL },
  ])
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/marker")
  await page.evaluate(() => document.fonts.ready.then(() => undefined))

  const { preview, source, renewal, delivery, status, nav } = review(page)
  const renewalExcerpt = source.getByRole("heading", { name: "§ 8.2 Renewal deadline" })
  const deliveryExcerpt = source.getByRole("heading", { name: "§ 11.4 Notice delivery" })
  const nextPassage = source.locator("div[aria-hidden]").filter({ hasText: "takes effect when received at that address" })
  await expect(preview.getByRole("heading", { name: /Counsel review/ })).toBeVisible()
  await expect(preview.getByRole("separator")).toHaveCount(0)
  await expect(renewal).toHaveAttribute("aria-pressed", "true")
  await expect(renewalExcerpt).toBeVisible()
  await expect(source.locator("mark:visible")).toHaveText("at least 60 days before the end of the current term")
  await expect(deliveryExcerpt).toHaveCount(0)

  await renewal.focus()
  await page.keyboard.press("Tab")
  await expect(delivery).toBeFocused()
  await expect(delivery).toHaveCSS("outline-style", "solid")
  await expect(delivery).toHaveCSS("outline-width", "2px")
  const landmarks = [renewal, delivery, source, nav]
  const before = await geometry(...landmarks)

  await nextPassage.evaluate((element) => {
    element.addEventListener("transitionrun", (event) => {
      if (!(event instanceof TransitionEvent) || event.propertyName !== "opacity") return
      const fade = element.getAnimations().find((animation) =>
        animation instanceof CSSTransition && animation.transitionProperty === "opacity"
      )
      if (!fade?.effect) return
      fade.pause()
      fade.currentTime = Number(fade.effect.getTiming().duration) / 2
    })
  })

  await page.keyboard.press("Enter")
  await expect(delivery).toHaveAttribute("aria-pressed", "true")
  await expect(renewal).toHaveAttribute("aria-pressed", "false")
  await expect(status).toHaveText("Showing § 11.4 Notice delivery.")
  await expect(deliveryExcerpt).toBeVisible()
  await expect(renewalExcerpt).toHaveCount(0)
  await expect(delivery).toBeFocused()
  await expect(nextPassage).toHaveCSS("transition-duration", "0.22s, 0.22s")
  await expect.poll(() => nextPassage.evaluate((element) =>
    element.getAnimations().some((animation) => animation.playState === "paused")
  )).toBe(true)
  const midpoint = await nextPassage.evaluate((element) => Number(getComputedStyle(element).opacity))
  expect(midpoint).toBeGreaterThan(0.72)
  expect(midpoint).toBeLessThan(1)
  expect(await geometry(...landmarks)).toEqual(before)

  await page.keyboard.press("Shift+Tab")
  await expect(renewal).toBeFocused()
  await page.keyboard.press("Space")
  await expect(renewalExcerpt).toBeVisible()
  await expect(deliveryExcerpt).toHaveCount(0)
  await expect(renewal).toBeFocused()
  await expect(renewalExcerpt.locator("..")).toHaveCSS("opacity", "1")
  expect(await geometry(...landmarks)).toEqual(before)
  expect((await new AxeBuilder({ page }).include('section[aria-labelledby="live-preview"]').analyze()).violations).toEqual([])
})

test("fits narrow dark RTL and changes excerpts immediately with reduced motion", async ({ page, context, baseURL }) => {
  await context.addCookies([
    { name: modeCookie, value: "dark", url: baseURL },
    { name: directionCookie, value: "rtl", url: baseURL },
  ])
  await page.setViewportSize({ width: 320, height: 900 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/components/marker")
  await page.evaluate(() => document.fonts.ready.then(() => undefined))

  const { preview, source, renewal, delivery, status, nav } = review(page)
  await expect(page.locator("html")).toHaveClass(/\bdark\b/)
  await expect(preview).toHaveCSS("direction", "rtl")
  await expect(delivery.locator("bdi").first()).toHaveCSS("direction", "ltr")
  const separator = preview.getByRole("heading", { name: /Counsel review/ })
  expect(await separator.evaluate((element) => {
    const lineHeight = parseFloat(getComputedStyle(element).lineHeight)
    return element.clientHeight > lineHeight && element.scrollWidth === element.clientWidth
  })).toBe(true)
  const file = source.getByText("Services agreement · Draft 04")
  const [icon, label] = await geometry(source.locator('[data-slot="marker-icon"]'), file)
  expect(icon[0]).toBeGreaterThan(label[0] + label[2])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  const landmarks = [renewal, delivery, source, nav]
  const before = await geometry(...landmarks)

  await delivery.click()
  await expect(status).toHaveText("Showing § 11.4 Notice delivery.")
  await expect(delivery).toHaveAttribute("aria-pressed", "true")
  await expect(delivery).toBeFocused()
  const passage = source.getByRole("heading", { name: "§ 11.4 Notice delivery" }).locator("..")
  expect(await passage.evaluate((element) => ({
    animations: element.getAnimations().length,
    opacity: getComputedStyle(element).opacity,
    translate: getComputedStyle(element).translate,
  }))).toEqual({ animations: 0, opacity: "1", translate: "none" })
  await expect(source.locator("mark:visible")).toHaveText("takes effect when received at that address")
  expect(await geometry(...landmarks)).toEqual(before)
  expect((await new AxeBuilder({ page }).include('section[aria-labelledby="live-preview"]').analyze()).violations).toEqual([])
})
