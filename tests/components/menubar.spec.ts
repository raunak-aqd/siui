import { readFile } from "node:fs/promises"

import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

import { directionCookie, modeCookie } from "../../components/guide/navigation"

const preview = (page: Page) => page.getByRole("region", { name: "Live preview" })
const bar = (page: Page) => preview(page).getByRole("menubar", { name: "Agreement actions" })
const trigger = (page: Page, name: string) => bar(page).getByRole("menuitem", { name, exact: true })
const menu = (page: Page, name: string) => page.getByRole("menu", { name, exact: true })
const actionResult = (page: Page) => preview(page).getByRole("status").locator('[aria-hidden="false"]')

async function openSpecimen(page: Page) {
  await page.goto("/components/menubar")
  await expect(bar(page)).toBeVisible()
  await preview(page).scrollIntoViewIfNeeded()
  await page.evaluate(() => document.fonts.ready)
}

async function layout(page: Page) {
  return Promise.all([
    trigger(page, "Document"),
    trigger(page, "Review"),
    trigger(page, "View"),
    preview(page).getByRole("heading", { name: "Incident notification" }),
    preview(page).getByRole("status"),
    page.getByRole("navigation", { name: "Adjacent components" }),
  ].map((locator) => locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x, y, width, height, window.scrollY]
  })))
}

async function expectStable(page: Page, before: number[][]) {
  const after = await layout(page)
  for (const [index, bounds] of after.entries()) {
    bounds.forEach((value, axis) => expect(Math.abs(value - before[index][axis])).toBeLessThan(0.5))
  }
}

async function settledBox(locator: Locator) {
  await expect(locator).toBeVisible()
  // Wait for geometry-affecting transitions on this surface, including its entry.
  await locator.evaluate(async (element) => {
    getComputedStyle(element).translate
    await Promise.allSettled(element.getAnimations().map((animation) => animation.finished))
  })
  return (await locator.boundingBox())!
}

test("keyboard moves across menus, navigates the submenu, downloads an excerpt and restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await openSpecimen(page)
  const doc = trigger(page, "Document")
  const review = trigger(page, "Review")
  const documentMenu = menu(page, "Document")
  const download = documentMenu.getByRole("menuitem", { name: "Download", exact: true })
  const excerpt = menu(page, "Download").getByRole("menuitem", { name: "Clause excerpt" })

  await page.getByRole("link", { name: "All components" }).focus()
  await page.keyboard.press("Tab")
  await expect(doc).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(review).toBeFocused()
  await page.keyboard.press("Enter")
  const markReviewed = menu(page, "Review").getByRole("menuitem", { name: "Mark clause reviewed" })
  await expect(markReviewed).toBeFocused()
  await expect(markReviewed).toHaveCSS("outline-style", "solid")

  await page.keyboard.press("ArrowLeft")
  await expect(documentMenu).toBeFocused()
  await expect(documentMenu).toHaveCSS("outline-style", "solid")
  await page.keyboard.press("ArrowDown")
  await expect(download).toBeFocused()
  const release = documentMenu.getByRole("menuitem", { name: "Release for signature" })
  await expect(release).toBeDisabled()
  await expect(release).toHaveAccessibleDescription("Counterparty confirmation pending")
  const anchor = (await doc.boundingBox())!
  await expect(documentMenu).toHaveCSS("transition-duration", "0.24s")
  const popup = await settledBox(documentMenu)
  expect(Math.abs(popup.x - anchor.x)).toBeLessThan(1)
  expect(Math.abs(popup.y - anchor.y - anchor.height - 4)).toBeLessThan(1)

  await page.keyboard.press("ArrowRight")
  await expect(excerpt).toBeFocused()
  await expect(menu(page, "Download")).toHaveAttribute("data-side", "right")
  const submenu = await settledBox(menu(page, "Download"))
  const submenuAnchor = (await download.boundingBox())!
  expect(Math.abs(submenu.x - submenuAnchor.x - submenuAnchor.width - 4)).toBeLessThan(1)
  await page.keyboard.press("ArrowLeft")
  await expect(download).toBeFocused()

  // Reopen immediately after returning to the parent item.
  await page.keyboard.press("ArrowRight")
  await expect(excerpt).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(doc).toBeFocused()
  await expect(page.getByRole("menu")).toHaveCount(0)

  await page.keyboard.press("ArrowDown")
  await expect(download).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(excerpt).toBeFocused()
  const file = page.waitForEvent("download")
  await page.keyboard.press("Enter")
  const saved = await file
  expect(saved.suggestedFilename()).toBe("northstar-clause-8-2.txt")
  expect(await readFile(await saved.path(), "utf8")).toContain("The supplier must notify Northstar")
  await expect(actionResult(page)).toHaveText("The current clause excerpt is ready for download.")
  await expect(doc).toBeFocused()
})

test("view options respond inside an open menu and shared review actions keep the layout steady", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await openSpecimen(page)
  const before = await layout(page)
  const view = trigger(page, "View")
  const showNote = menu(page, "View").getByRole("menuitemcheckbox", { name: "Show reviewer note" })

  await view.press("ArrowDown")
  await expect(showNote).toBeFocused()
  await expect(showNote).toBeChecked()
  const hiddenResult = preview(page).getByRole("status").getByText("Reviewer note hidden from the document view.")
  await hiddenResult.evaluate((text) => {
    const copy = text.parentElement!
    function pauseFeedback(event: TransitionEvent) {
      if (event.propertyName !== "opacity") return
      copy.removeEventListener("transitionrun", pauseFeedback)
      for (const animation of copy.getAnimations()) {
        animation.pause()
        animation.currentTime = 90
      }
    }
    copy.addEventListener("transitionrun", pauseFeedback)
  })
  await page.keyboard.press("Space")
  await expect(showNote).not.toBeChecked()
  await expect(showNote).toBeFocused()
  await expect(actionResult(page)).toHaveText("Reviewer note hidden from the document view.")
  await expect.poll(() => actionResult(page).evaluate((element) => Number(getComputedStyle(element).opacity)))
    .toBeGreaterThan(0.15)
  expect(await actionResult(page).evaluate((element) => Number(getComputedStyle(element).opacity))).toBeLessThan(1)
  await expectStable(page, before)
  await actionResult(page).evaluate((element) => element.getAnimations().forEach((animation) => animation.play()))
  await page.keyboard.press("Space")
  await expect(showNote).toBeChecked()
  await expect(actionResult(page)).toHaveText("Reviewer note shown in the document view.")
  await page.keyboard.press("Escape")
  await expect(view).toBeFocused()

  const review = trigger(page, "Review")
  await review.click()
  await menu(page, "Review").getByRole("menuitem", { name: "Mark clause reviewed" }).click()
  await expect(actionResult(page)).toHaveText("Clause 8.2 was marked reviewed.")
  await expect(review).toBeFocused()
  await review.press("ArrowDown")
  await expect(menu(page, "Review").getByRole("menuitem", { name: "Reopen clause review" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(actionResult(page)).toHaveText("Clause 8.2 was reopened for review.")
  await expect(review).toBeFocused()
  await expect(actionResult(page)).toHaveCSS("opacity", "1")
  await expectStable(page, before)
})

test("320 px dark RTL mirrors the menus and shows wrapped results immediately with reduced motion", async ({
  baseURL, context, page,
}) => {
  await context.addCookies([
    { name: directionCookie, value: "rtl", url: baseURL! },
    { name: modeCookie, value: "dark", url: baseURL! },
  ])
  await page.setViewportSize({ width: 320, height: 780 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await openSpecimen(page)
  const before = await layout(page)
  const doc = trigger(page, "Document")
  const documentMenu = menu(page, "Document")
  const download = documentMenu.getByRole("menuitem", { name: "Download", exact: true })
  const view = trigger(page, "View")

  await doc.press("ArrowDown")
  await expect(download).toBeFocused()
  await expect(documentMenu).toHaveCSS("direction", "rtl")
  await expect(documentMenu).toHaveCSS("translate", "none")
  const anchor = (await doc.boundingBox())!
  await expect.poll(async () => {
    const popup = (await documentMenu.boundingBox())!
    return Math.abs(popup.x + popup.width - anchor.x - anchor.width)
  }).toBeLessThan(1)
  await page.keyboard.press("ArrowLeft")
  const submenu = menu(page, "Download")
  await expect(submenu.getByRole("menuitem", { name: "Clause excerpt" })).toBeFocused()
  await expect(submenu).toHaveCSS("direction", "rtl")
  await expect(submenu).toHaveCSS("translate", "none")
  await expect.poll(async () => {
    const flyout = (await submenu.boundingBox())!
    return Math.min(flyout.x, 320 - flyout.x - flyout.width)
  }).toBeGreaterThanOrEqual(7)
  await page.keyboard.press("ArrowRight")
  await expect(download).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(doc).toBeFocused()
  await expect(page.getByRole("menu")).toHaveCount(0)

  for (const name of ["Review", "View"]) {
    await page.keyboard.press("ArrowLeft")
    await expect(trigger(page, name)).toBeFocused()
  }
  await page.keyboard.press("ArrowDown")
  const showNote = menu(page, "View").getByRole("menuitemcheckbox", { name: "Show reviewer note" })
  await showNote.click()
  await expect(showNote).not.toBeChecked()
  await expect(actionResult(page)).toHaveText("Reviewer note hidden from the document view.")
  await expectStable(page, before)

  const proposed = menu(page, "View").getByRole("menuitemradio", { name: "Proposed wording" })
  await page.keyboard.press("End")
  await expect(proposed).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(actionResult(page)).toHaveText("Showing counsel’s proposed wording for Clause 8.2.")
  await expect(actionResult(page)).toHaveCSS("opacity", "1")
  await expect(actionResult(page)).toHaveCSS("translate", "none")
  await expect(view).toBeFocused()
  await expectStable(page, before)

  await page.keyboard.press("ArrowDown")
  await expect(proposed).toBeChecked()
  await page.keyboard.press("End")
  await expect(proposed).toHaveCSS("color", "rgb(252, 210, 24)")
  await expect(proposed).toHaveCSS("outline-color", "rgb(252, 210, 24)")
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([])
  await page.keyboard.press("Escape")
  await expect(view).toBeFocused()
  await expectStable(page, before)
})
