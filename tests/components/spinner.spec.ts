import { expect, test, type Locator, type Page } from "@playwright/test"

const searchDuration = 1800

async function openSpecimen(page: Page) {
  await page.goto("/components/spinner")
  await page.evaluate(() => document.fonts.ready)

  const preview = page.getByRole("region", { name: "Live preview" })
  const screening = preview.getByRole("region", { name: "Conflict screening" })
  const run = screening.getByRole("button", { name: "Run conflict search" })
  const status = screening.getByRole("status")
  const feedback = screening.locator('[data-current="true"]')
  const spinner = feedback.locator('[data-slot="spinner"]')
  const adjacent = page.getByRole("navigation", { name: "Adjacent components" })
  await expect(run).toBeEnabled()
  await expect(status).toContainText("Ready to search")

  const now = new Date("2026-12-12T00:00:00Z")
  await page.clock.install({ time: now })
  await page.clock.pauseAt(now.getTime() + 1000)
  return { screening, run, status, feedback, spinner, adjacent }
}

async function geometry(...landmarks: Locator[]) {
  return Promise.all(landmarks.map((landmark) => landmark.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x + window.scrollX, y + window.scrollY, width, height]
  })))
}

test("names the search and result, keeps keyboard focus, and ignores repeat activation", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.emulateMedia({ reducedMotion: "no-preference", colorScheme: "light" })
  const { screening, run, status, feedback, spinner, adjacent } = await openSpecimen(page)
  await expect(screening).toHaveCSS("direction", "ltr")
  await expect(spinner).toHaveCount(0)

  await run.focus()
  const landmarks = [screening, run, feedback.locator(".."), adjacent]
  const before = await geometry(...landmarks)
  const scroll = await page.evaluate(() => window.scrollY)
  await run.press("Enter")
  await expect(status).toContainText("Searching for conflicts. Checking records for Northstar Freight Services.")
  await expect(status).toHaveCount(1)
  await expect(spinner).toBeVisible()
  await expect(spinner).toHaveAttribute("aria-hidden", "true")
  await expect(spinner).toHaveCSS("animation-iteration-count", "infinite")
  await expect(spinner).toHaveCSS("animation-timing-function", /^cubic-bezier/)
  await expect(run).toBeDisabled()
  await expect(run).toBeFocused()
  await expect(run).toHaveCSS("outline-style", "solid")
  expect(await geometry(...landmarks)).toEqual(before)

  // Repeat input near the end of the request. Completion should use the original deadline.
  await page.clock.runFor(searchDuration - 100)
  await run.press("Space")
  await run.dispatchEvent("click")
  await page.clock.runFor(100)
  await expect(status).toContainText("Conflict search complete. No potential matches in active or archived records.")
  await expect(spinner).toHaveCount(0)
  await expect(run).toBeEnabled()
  await expect(run).toBeFocused()

  const entrance = await feedback.evaluate((element) => {
    const [animation] = element.getAnimations()
    animation.pause()
    animation.currentTime = 90
    const { opacity, animationDuration, animationTimingFunction } = getComputedStyle(element)
    animation.play()
    return { opacity: Number(opacity), animationDuration, animationTimingFunction }
  })
  expect(entrance.animationDuration).toBe("0.22s")
  expect(entrance.animationTimingFunction).toMatch(/^cubic-bezier/)
  expect(entrance.opacity).toBeGreaterThan(0.75)
  expect(entrance.opacity).toBeLessThan(1)
  expect(await geometry(...landmarks)).toEqual(before)
  await expect(feedback).toHaveCSS("opacity", "1")
  expect(await geometry(...landmarks)).toEqual(before)
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll)
})

test("holds wrapped geometry and shows a static indicator in narrow dark RTL", async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 320, height: 900 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await context.addCookies([
    { name: "siui-direction", value: "rtl", url: baseURL! },
    { name: "siui-mode", value: "dark", url: baseURL! },
  ])
  const { screening, run, status, feedback, spinner, adjacent } = await openSpecimen(page)
  const root = page.locator("html")
  await expect(root).toHaveClass(/\bdark\b/)
  await expect(screening).toHaveCSS("direction", "rtl")
  const nextTab = adjacent.getByRole("link").first()
  const landmarks = [screening, run, feedback.locator(".."), adjacent]

  for (const fontSize of ["100%", "200%"]) {
    await root.evaluate((element, size) => { element.style.fontSize = size }, fontSize)
    await expect(root).toHaveCSS("font-size", fontSize === "100%" ? "16px" : "32px")
    await page.evaluate(() => document.fonts.ready)
    await run.focus()
    const before = await geometry(...landmarks)
    await run.press("Space")

    await expect(status).toContainText("Searching for conflicts")
    await expect(spinner).toBeVisible()
    await expect(spinner).toHaveCSS("animation-name", "none")
    await expect(spinner).toHaveCSS("transform", "none")
    await expect(feedback).toHaveCSS("animation-name", "none")
    const [icon, copy] = await geometry(spinner, feedback.getByText("Searching for conflicts…", { exact: true }))
    expect(icon[0]).toBeGreaterThanOrEqual(copy[0] + copy[2])
    expect(await geometry(...landmarks)).toEqual(before)

    await page.keyboard.press("Tab")
    await expect(nextTab).toBeFocused()
    await page.clock.runFor(searchDuration)
    await expect(status).toContainText("Conflict search complete")
    await expect(feedback).toHaveCSS("opacity", "1")
    await expect(spinner).toHaveCount(0)
    await expect(nextTab).toBeFocused()
    expect(await geometry(...landmarks)).toEqual(before)
    expect(await root.evaluate((element) => element.scrollWidth)).toBe(320)
  }
})
