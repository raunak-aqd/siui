import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"
import { directionCookie, modeCookie } from "../../components/guide/navigation"

function specimen(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" })
  const workspace = preview.getByRole("region", { name: "North Quay distribution agreement" })
  const handle = workspace.getByRole("separator", { name: "Resize document and notes" })
  return {
    workspace,
    handle,
    group: handle.locator(".."),
    grip: handle.locator("[aria-hidden]"),
    document: workspace.getByRole("region", { name: "Agreement document" }),
    notes: workspace.getByRole("region", { name: "Review notes" }),
    anchors: [
      workspace,
      workspace.getByRole("heading", { level: 3 }),
      workspace.getByText("Drag the divider or focus it and use the arrow keys."),
      page.getByRole("navigation", { name: "Adjacent components" }),
    ],
  }
}

async function bounds(locator: Locator) {
  return locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return { x: x + scrollX, y: y + scrollY, width, height }
  })
}

async function dragStart(page: Page, handle: Locator) {
  await handle.scrollIntoViewIfNeeded()
  const { x, y, width, height } = (await handle.boundingBox())!
  await page.mouse.move(x + width / 2, y + height / 2)
  await page.mouse.down()
  return { x: x + width / 2, y: y + height / 2 }
}

async function visit(page: Page) {
  await page.goto("/components/resizable")
  await expect(specimen(page).handle).toHaveAttribute("aria-valuenow", /\d+/)
  await page.evaluate(() => document.fonts.ready)
}

test("drags to both limits and reverses in place with stable document and workspace bounds", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1050 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await visit(page)
  const { document, handle, grip, group, anchors } = specimen(page)
  await expect(handle).toHaveAttribute("aria-orientation", "vertical")
  await expect(handle).toHaveAccessibleDescription("Drag the divider or focus it and use the arrow keys.")
  await expect(handle).toHaveAttribute("aria-valuemin", "35")
  await expect(handle).toHaveAttribute("aria-valuemax", "70")
  await expect(grip).toHaveCSS("transition-duration", "0.22s, 0.22s")
  await expect(grip).toHaveCSS("transition-timing-function", "cubic-bezier(0.2, 0.7, 0.3, 1), cubic-bezier(0.2, 0.7, 0.3, 1)")

  await handle.scrollIntoViewIfNeeded()
  const before = await Promise.all(anchors.map(bounds))
  const { x, y, height, width } = await bounds(document)
  const initialScroll = await page.evaluate(() => scrollY)
  const groupBox = (await group.boundingBox())!
  const pointer = await dragStart(page, handle)

  await page.mouse.move(groupBox.x + 1, pointer.y, { steps: 5 })
  await expect(handle).toHaveAttribute("data-separator", "active")
  await expect(handle).toHaveAttribute("aria-valuenow", "35")
  expect(await bounds(document)).toMatchObject({ x, y, height })
  expect((await bounds(document)).width).toBeLessThan(width)
  expect(await Promise.all(anchors.map(bounds))).toEqual(before)

  await page.mouse.move(groupBox.x + groupBox.width - 1, pointer.y, { steps: 5 })
  await expect(handle).toHaveAttribute("aria-valuenow", "70")
  expect((await bounds(document)).width).toBeGreaterThan(width)
  await page.mouse.up()
  await expect(handle).not.toHaveAttribute("data-separator", "active")
  await expect(handle).toHaveAttribute("aria-valuenow", "70")
  expect(await Promise.all(anchors.map(bounds))).toEqual(before)
  expect(await page.evaluate(() => scrollY)).toBe(initialScroll)
})

test("keeps keyboard focus through the bounds and follows physical arrows after a live RTL switch", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1050 })
  await visit(page)
  const { handle, grip, document, notes } = specimen(page)
  await document.focus()
  await page.keyboard.press("Tab")
  await expect(handle).toBeFocused()
  await expect(grip).toHaveCSS("outline-style", "solid")
  await expect(grip).toHaveCSS("outline-width", "2px")

  await handle.press("End")
  await expect(handle).toHaveAttribute("aria-valuenow", "70")
  await handle.press("ArrowRight")
  await expect(handle).toHaveAttribute("aria-valuenow", "70")
  await handle.press("Home")
  await expect(handle).toHaveAttribute("aria-valuenow", "35")
  await handle.press("ArrowLeft")
  await expect(handle).toHaveAttribute("aria-valuenow", "35")
  await handle.press("ArrowRight")
  await expect(handle).toHaveAttribute("aria-valuenow", "40")
  await expect(handle).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(notes).toBeFocused()

  const documentWidth = (await bounds(document)).width
  await page.getByRole("button", { name: /Right-to-left layout/ }).press("Space")
  await expect(handle).toHaveCSS("direction", "rtl")
  await expect(handle).toHaveAttribute("aria-controls", /-notes$/)
  await expect(handle).toHaveAttribute("aria-valuenow", "60")
  expect((await bounds(document)).width).toBeCloseTo(documentWidth, 0)
  expect((await bounds(document)).x).toBeGreaterThan((await bounds(notes)).x)

  const dividerX = (await bounds(handle)).x
  await handle.press("ArrowRight")
  await expect(handle).toHaveAttribute("aria-valuenow", "65")
  await expect.poll(async () => (await bounds(handle)).x).toBeGreaterThan(dividerX)
  await handle.press("ArrowRight")
  await expect(handle).toHaveAttribute("aria-valuenow", "65")

  const groupBox = (await specimen(page).group.boundingBox())!
  const pointer = await dragStart(page, handle)
  await page.mouse.move(groupBox.x + 1, pointer.y, { steps: 5 })
  await expect(handle).toHaveAttribute("aria-valuenow", "30")
  await page.mouse.up()
})

test("stacks and scrolls at 320px in dark RTL with immediate reduced-motion feedback", async ({ baseURL, context, page }) => {
  await context.addCookies([
    { name: directionCookie, value: "rtl", url: baseURL },
    { name: modeCookie, value: "dark", url: baseURL },
  ])
  await page.setViewportSize({ width: 320, height: 1050 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await visit(page)
  const { workspace, handle, grip, document, notes, anchors } = specimen(page)
  await expect(workspace).toHaveCSS("direction", "rtl")
  await expect(page.locator("html")).toHaveClass(/\bdark\b/)
  await expect(handle).toHaveAttribute("aria-orientation", "horizontal")
  await expect(handle).toHaveAttribute("aria-valuenow", "55")
  const before = await Promise.all(anchors.map(bounds))
  const docBox = await bounds(document)

  await handle.press("ArrowUp")
  await expect(handle).toBeFocused()
  await expect(handle).toHaveAttribute("aria-valuenow", "50")
  await expect(grip).toHaveCSS("outline-style", "solid")
  await expect(grip).toHaveCSS("transition-property", "none")
  await handle.press("Home")
  await handle.press("ArrowUp")
  await expect(handle).toHaveAttribute("aria-valuenow", "35")
  expect(await bounds(document)).toMatchObject({ x: docBox.x, y: docBox.y, width: docBox.width })
  expect((await bounds(document)).height).toBeLessThan(docBox.height)

  await document.press("End")
  await expect.poll(() => document.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
  await handle.press("End")
  await handle.press("ArrowDown")
  await expect(handle).toHaveAttribute("aria-valuenow", "70")
  await page.keyboard.press("Tab")
  await expect(notes).toBeFocused()
  await notes.press("End")
  await expect.poll(() => notes.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
  expect(await Promise.all(anchors.map(bounds))).toEqual(before)

  const results = await new AxeBuilder({ page })
    .include('section[aria-labelledby="live-preview"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(results.violations).toEqual([])

  await page.addStyleTag({ content: "html { font-size: 200%; }" })
  expect(await page.locator("html").evaluate((element) => element.scrollWidth)).toBe(320)
  for (const pane of [document, notes]) {
    expect(await pane.evaluate((element) => element.scrollWidth)).toBe(await pane.evaluate((element) => element.clientWidth))
  }
})
