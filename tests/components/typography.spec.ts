import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

import { directionCookie, modeCookie } from "../../components/guide/navigation"

function specimen(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" })
  return {
    article: preview.getByRole("article", { name: "Check the payment window" }),
    checklist: preview.getByRole("list"),
    citation: preview.getByRole("link", { name: "clause 7.2" }),
    clause: preview.getByRole("heading", { level: 4, name: "Clause 7.2 · Final payment" }),
    returnLink: preview.getByRole("link", { name: "Back to the citation" }),
    adjacent: page.getByRole("navigation", { name: "Adjacent components" }),
  }
}

function measure(...landmarks: Locator[]) {
  return Promise.all(landmarks.map((landmark) => landmark.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x + window.scrollX, y + window.scrollY, width, height].map(Math.round)
  })))
}

test("follows the clause and returns by keyboard while the highlight eases in place", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/typography")
  await page.evaluate(() => document.fonts.ready)
  const { article, checklist, citation, clause, returnLink, adjacent } = specimen(page)
  await expect(article.getByRole("heading", { level: 3 })).toHaveText("Check the payment window")
  await expect(checklist.getByRole("listitem")).toHaveCount(2)
  await expect(checklist).toHaveCSS("list-style-type", "decimal")
  await expect(citation).toHaveCSS("text-decoration-line", "underline")
  await expect(article.locator("blockquote")).toHaveCount(2)

  await page.getByRole("link", { name: "All components" }).focus()
  await page.keyboard.press("Tab")
  await expect(citation).toBeFocused()
  await expect(citation).toHaveCSS("outline-width", "2px")

  const landmarks = [checklist, citation, clause, returnLink, adjacent]
  const before = await measure(...landmarks)
  await expect(clause).toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
  await clause.evaluate((element) => {
    element.addEventListener("transitionrun", () => {
      const [animation] = element.getAnimations()
      animation.pause()
      animation.currentTime = 90
    }, { once: true })
  })
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/#typeset-payment-clause$/)
  await expect(clause).toBeFocused()
  await expect(clause).toHaveCSS("outline-width", "2px")
  await expect(clause).toHaveCSS("transition-duration", "0.22s")
  await expect(clause).toHaveCSS("transition-timing-function", "cubic-bezier(0.2, 0.7, 0.3, 1)")
  await expect.poll(() => clause.evaluate((element) => element.getAnimations()[0]?.playState)).toBe("paused")
  const intermediate = await clause.evaluate((element) => getComputedStyle(element).backgroundColor)
  expect(intermediate).not.toBe("rgba(0, 0, 0, 0)")
  expect(intermediate).not.toBe("rgb(255, 247, 211)")
  expect(await measure(...landmarks)).toEqual(before)
  await clause.evaluate((element) => element.getAnimations()[0].play())
  await expect(clause).toHaveCSS("background-color", "rgb(255, 247, 211)")
  expect(await measure(...landmarks)).toEqual(before)

  await page.keyboard.press("Tab")
  await expect(returnLink).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/#typeset-clause-citation$/)
  await expect(citation).toBeFocused()
  await expect(clause).toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
  expect(await measure(...landmarks)).toEqual(before)
})

test("wraps bilingual evidence in narrow dark RTL and applies the target immediately with reduced motion", async ({ baseURL, context, page }) => {
  await page.setViewportSize({ width: 320, height: 840 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await context.addCookies([
    { name: directionCookie, value: "rtl", url: baseURL! },
    { name: modeCookie, value: "dark", url: baseURL! },
  ])
  await page.goto("/components/typography")
  await page.evaluate(() => document.fonts.ready)
  const { article, checklist, citation, clause, returnLink, adjacent } = specimen(page)
  const original = article.locator('[lang="ar"] blockquote')
  const reference = article.getByText("SETTLEMENT-DRAFT-04/CLAUSE-7.2")
  await expect(page.locator("html")).toHaveClass(/\bdark\b/)
  await expect(article).toHaveCSS("direction", "rtl")
  await expect(checklist).toHaveCSS("direction", "ltr")
  await expect(original).toHaveCSS("direction", "rtl")
  await expect(original).toHaveCSS("border-right-width", "2px")
  await expect(reference).toHaveCSS("direction", "ltr")
  await expect(reference).toHaveCSS("unicode-bidi", "isolate")
  expect(await reference.evaluate((element) => element.getClientRects().length)).toBeGreaterThan(1)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  const landmarks = [checklist, citation, clause, returnLink, adjacent]
  const before = await measure(...landmarks)
  await page.getByRole("link", { name: "All components" }).focus()
  await page.keyboard.press("Tab")
  await expect(citation).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(clause).toBeFocused()
  await expect(clause).toHaveCSS("outline-color", "rgb(252, 210, 24)")
  await expect(clause).toHaveCSS("transition-property", "none")
  await expect(clause).toHaveCSS("background-color", "rgb(58, 50, 28)")
  expect(await measure(...landmarks)).toEqual(before)
  await page.keyboard.press("Tab")
  await expect(returnLink).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(citation).toBeFocused()
  expect(await measure(...landmarks)).toEqual(before)

  await page.addStyleTag({ content: "html { font-size: 200%; }" })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  const { violations } = await new AxeBuilder({ page }).include("#live-preview + div")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(violations).toEqual([])
})
