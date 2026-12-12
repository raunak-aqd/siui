import { expect, test, type Locator } from "@playwright/test"
import { directionCookie, modeCookie } from "../../components/guide/navigation"
import { buttonVariants } from "../../components/ui/button"
import { everySide, hitAreaProbes } from "../hit-area"

test("saves from the keyboard and keeps feedback readable in narrow dark RTL", async ({ baseURL, context, page }) => {
  await page.setViewportSize({ width: 320, height: 900 })
  await context.addCookies([
    { name: directionCookie, value: "rtl", url: baseURL },
    { name: modeCookie, value: "dark", url: baseURL },
  ])
  await page.clock.install()
  await page.goto("/components/button")

  const specimen = page.getByRole("region", { name: "Saving a review" })
  const notes = specimen.getByRole("textbox", { name: "Review notes" })
  const button = specimen.getByRole("button")
  const status = specimen.getByRole("status")
  const englishStatus = status.locator('bdi[lang="en"][dir="ltr"]')

  await expect(page.locator("html")).toContainClass("dark")
  await expect(status).toHaveCSS("direction", "rtl")
  await expect(button).toHaveAccessibleName("Save review")
  await notes.focus()
  const editorBounds = await notes.boundingBox()
  const idleBounds = await button.boundingBox()

  await notes.press("ControlOrMeta+a")
  await notes.pressSequentially("Short review.")
  await expect(notes).toHaveValue("Short review.")
  expect(await notes.boundingBox()).toEqual(editorBounds)
  expect(await button.boundingBox()).toEqual(idleBounds)

  const extraNotes = "\nAdd a source for the closing recommendation.".repeat(8)
  await page.keyboard.insertText(extraNotes)
  await expect(notes).toHaveValue("Short review." + extraNotes)
  expect(await notes.boundingBox()).toEqual(editorBounds)
  expect(await button.boundingBox()).toEqual(idleBounds)
  const scrollAtEnd = await notes.evaluate((element) => element.scrollTop)
  expect(scrollAtEnd).toBeGreaterThan(0)
  for (let line = 0; line < 4; line++) await notes.press("ArrowUp")
  await expect.poll(() => notes.evaluate((element) => element.scrollTop)).toBeLessThan(scrollAtEnd)

  await page.keyboard.press("Tab")
  await expect(button).toBeFocused()
  await page.keyboard.press("Enter")

  await expect(notes).toHaveJSProperty("readOnly", true)
  expect(await notes.boundingBox()).toEqual(editorBounds)
  await expect(button).toHaveAccessibleName("Save review")
  await expect(button).toBeFocused()
  await expect(button).toBeDisabled()
  await expect(button).toHaveAttribute("aria-busy", "true")
  await expect(englishStatus).toHaveText("Saving review.")
  expect(await button.boundingBox()).toEqual(idleBounds)
  await page.keyboard.press("Space")
  await page.clock.runFor(900)

  await expect(button).toHaveAccessibleName("Save review")
  await expect(button).toBeFocused()
  await expect(button).not.toHaveAttribute("aria-busy", "true")
  await expect(englishStatus).toHaveText("Review saved.")
  await expect(notes).toHaveJSProperty("readOnly", false)
  expect(await notes.boundingBox()).toEqual(editorBounds)
  expect(await button.boundingBox()).toEqual(idleBounds)
  await notes.fill("A revised review.")
  expect(await notes.boundingBox()).toEqual(editorBounds)
  expect(await button.boundingBox()).toEqual(idleBounds)
  await expect(button).toHaveAccessibleName("Save review")
  await expect(button).toBeEnabled()
  await expect(status).toBeEmpty()
})

test("a blank review disables the button and removes it from the tab order", async ({ page }) => {
  await page.goto("/components/button")
  const specimen = page.getByRole("region", { name: "Saving a review" })
  const notes = specimen.getByRole("textbox", { name: "Review notes" })
  const button = specimen.getByRole("button", { name: "Save review" })

  await notes.fill("   ")
  await expect(button).toHaveAttribute("disabled", "")
  await page.keyboard.press("Tab")
  await expect(button).not.toBeFocused()
  await expect(specimen.getByRole("status")).toBeEmpty()
})

test("the icon and padding follow the inline direction", async ({ page }) => {
  await page.goto("/components/button")
  const specimen = page.getByRole("region", { name: "Saving a review" })
  const button = specimen.getByRole("button", { name: "Save review" })
  const icon = button.locator('[data-icon="inline-start"]')
  await expect(icon).toHaveAttribute("aria-hidden", "true")
  const directionToggle = page.getByRole("button", { name: "Right-to-left layout" })

  for (const direction of ["ltr", "rtl"]) {
    if (direction === "rtl") await directionToggle.click()
    await expect(directionToggle).toHaveAttribute("aria-pressed", String(direction === "rtl"))
    await expect.poll(() => icon.evaluate((element) => {
      const button = element.closest("button")!
      const iconRect = element.getBoundingClientRect()
      const buttonRect = button.getBoundingClientRect()
      const style = getComputedStyle(button)
      return {
        iconOnLeft: iconRect.left + iconRect.width / 2 < buttonRect.left + buttonRect.width / 2,
        tighterLeftPadding: parseFloat(style.paddingLeft) < parseFloat(style.paddingRight),
      }
    })).toEqual({
      iconOnLeft: direction === "ltr",
      tighterLeftPadding: direction === "ltr",
    })
  }
})

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`swaps the pending icon for a check with reduced motion set to ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.clock.install()
    await page.goto("/components/button")
    const specimen = page.getByRole("region", { name: "Saving a review" })
    const button = specimen.getByRole("button", { name: "Save review" })
    const icon = button.locator('[data-slot="icon-transition"]')
    const outgoing = icon.locator(":scope > span").first()
    const incoming = icon.locator(":scope > span").last()
    const spinner = outgoing.locator('[data-slot="spinner"]')
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const bounds = () => icon.evaluate((element) => [element.closest("button")!, element].map((node) => {
      const { x, y, width, height } = node.getBoundingClientRect()
      return { x: x + scrollX, y: y + scrollY, width, height }
    }))
    const initialBounds = await bounds()
    await button.focus()
    await page.keyboard.press("Space")

    await expect(outgoing).toHaveAttribute("data-visible", "true")
    await expect(incoming).toHaveCSS("opacity", "0")
    if (reducedMotion === "reduce") {
      await expect(spinner).toHaveCSS("animation-name", "none")
      await expect(button).toHaveCSS("transition-property", "none")
    } else {
      await expect(spinner).toHaveCSS("animation-name", "spin")
      await expect(spinner).toHaveCSS("animation-timing-function", "cubic-bezier(0.35, 0.3, 0.65, 0.7)")
      await expect(spinner).toHaveCSS("animation-duration", "1s")
      await expect(spinner).toHaveCSS("animation-iteration-count", "infinite")
    }
    for (const layer of [outgoing, incoming]) {
      if (reducedMotion === "reduce") {
        await expect(layer).toHaveCSS("transition-property", "none")
      } else {
        await expect(layer).toHaveCSS("transition-timing-function", "cubic-bezier(0.645, 0.045, 0.355, 1)")
      }
    }
    const swap = await icon.evaluateHandle((frame) => {
      const layers = [...frame.children]
      const motions: { property: string; duration: number | null }[][] = []
      new MutationObserver((_, observer) => {
        observer.disconnect()
        motions.push(...layers.map((layer) => layer.getAnimations()
          .filter((animation) => animation instanceof CSSTransition)
          .map((animation) => {
            const duration = animation.effect?.getComputedTiming().activeDuration
            return { property: animation.transitionProperty, duration: typeof duration === "number" ? duration : null }
          })
          .sort((a, b) => a.property.localeCompare(b.property))))
      }).observe(frame, { subtree: true, attributeFilter: ["data-visible"] })
      return motions
    })
    await page.clock.runFor(900)
    await expect(specimen.getByRole("status")).toHaveText("Review saved.")
    await expect(button).toBeFocused()
    await expect(button).not.toHaveAttribute("aria-busy")
    await expect(incoming).toHaveAttribute("data-visible", "true")
    expect(await bounds()).toEqual(initialBounds)

    const expectedMotion = reducedMotion === "reduce" ? [] : ["filter", "opacity", "scale"].map(
      (property) => ({ property, duration: 220 })
    )
    expect(await swap.jsonValue()).toEqual([expectedMotion, expectedMotion])
    await expect(incoming).toHaveCSS("opacity", "1")
    await expect(outgoing).toHaveCSS("opacity", "0")
    await expect(incoming).toHaveCSS("scale", reducedMotion === "reduce" ? "none" : "1")
    await expect(spinner).toHaveCSS("animation-play-state", "paused")
    expect(await bounds()).toEqual(initialBounds)
  })
}

test("interpolates the primary press color without moving the button", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/button")
  const button = page.getByRole("region", { name: "Saving a review" }).getByRole("button")
  await button.hover()
  await expect(button).toHaveCSS("background-color", "rgb(41, 41, 41)")
  const bounds = await layoutBox(button)
  await page.mouse.down()
  const press = await button.evaluate((element) => {
    const animation = element.getAnimations().find((item) =>
      item instanceof CSSTransition && item.transitionProperty === "background-color"
    )
    const duration = animation?.effect?.getComputedTiming().activeDuration
    if (!animation || typeof duration !== "number") return null
    animation.pause()
    animation.currentTime = duration / 2
    const halfway = getComputedStyle(element).backgroundColor
    animation.finish()
    const style = getComputedStyle(element)
    return { halfway, end: style.backgroundColor, duration, easing: style.transitionTimingFunction }
  })
  expect(press?.duration).toBe(220)
  expect(press?.easing).toBe("cubic-bezier(0.23, 1, 0.32, 1)")
  expect(press?.end).toBe("rgb(16, 16, 16)")
  expect(press?.halfway).not.toBe(press?.end)
  expect(press?.halfway).not.toBe("rgb(41, 41, 41)")
  expect(await layoutBox(button)).toEqual(bounds)
  await page.mouse.move(0, 0)
  await page.mouse.up()
})

// Offset metrics ignore the visual press scale.
function layoutBox(button: Locator) {
  return button.evaluate((element: HTMLElement) => ({
    left: element.offsetLeft,
    top: element.offsetTop,
    width: element.offsetWidth,
    height: element.offsetHeight,
  }))
}

test("scales to 0.97 under a pointer press but not under keyboard activation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/components/button")
  const specimen = page.getByRole("region", { name: "Saving a review" })
  const notes = specimen.getByRole("textbox", { name: "Review notes" })
  const button = specimen.getByRole("button", { name: "Save review" })
  const scaleTransitions = () => button.evaluate((element) =>
    element.getAnimations().filter((animation) => animation instanceof CSSTransition && animation.transitionProperty === "scale").length
  )
  const resting = await layoutBox(button)
  await expect(button).toHaveCSS("scale", "none")
  await expect(button).toHaveCSS("transition-property", "background-color, color, scale")
  await expect(button).toHaveCSS("transition-duration", "0.22s, 0.22s, 0.14s")
  await expect(button).toHaveCSS("transition-timing-function", "cubic-bezier(0.23, 1, 0.32, 1)")
  await expect(button).toHaveCSS("will-change", "auto")

  // Pointer: the fill and the 0.97 scale both apply, and the layout box stays put.
  await button.hover()
  await page.mouse.down()
  await expect(button).toHaveCSS("background-color", "rgb(16, 16, 16)")
  await expect(button).toHaveCSS("scale", "0.97")
  expect(await layoutBox(button)).toEqual(resting)
  // Release away from the button so the press does not save.
  await page.mouse.move(0, 0)
  await page.mouse.up()
  await expect(button).toHaveCSS("scale", "none")
  expect(await layoutBox(button)).toEqual(resting)

  // Keyboard: Space applies the pressed fill without scaling.
  await notes.focus()
  await page.keyboard.press("Tab")
  await expect(button).toBeFocused()
  await page.keyboard.down("Space")
  expect(await button.evaluate((element) => element.matches(":active:focus-visible"))).toBe(true)
  await expect(button).toHaveCSS("background-color", "rgb(16, 16, 16)")
  await page.waitForTimeout(200)
  await expect(button).toHaveCSS("scale", "none")
  expect(await scaleTransitions()).toBe(0)
  // Blur before releasing so the keyboard press does not save.
  await button.evaluate((element) => element.blur())
  await page.keyboard.up("Space")
})

test("keeps the pressed fill without scaling when motion is reduced", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/components/button")
  const button = page.getByRole("region", { name: "Saving a review" }).getByRole("button", { name: "Save review" })
  await button.hover()
  await page.mouse.down()
  await expect(button).toHaveCSS("background-color", "rgb(16, 16, 16)")
  await page.waitForTimeout(200)
  await expect(button).toHaveCSS("scale", "none")
  await page.mouse.move(0, 0)
  await page.mouse.up()
})

test("link Buttons keep the fill only, while other variants carry the pointer press scale", () => {
  for (const variant of ["default", "outline", "secondary", "ghost", "destructive"] as const) {
    expect(buttonVariants({ variant })).toContain("motion-safe:active:not-focus-visible:not-disabled:not-aria-disabled:not-aria-busy:scale-97")
  }
  expect(buttonVariants({ variant: "link" })).not.toContain("scale-97")
})

test("extends small Buttons to a centered 40px hit area and turns it off in groups", async ({ page }) => {
  await page.goto("/components/table")
  const follow = page.getByRole("button", { name: /^Follow Alder House lease/ })
  const icon = await hitAreaProbes(follow)
  expect([icon.width, icon.height]).toEqual([32, 32])
  expect(icon.inside).toEqual(everySide(true))
  expect(icon.outside).toEqual(everySide(false))

  await page.goto("/components/attachment")
  const retry = page.getByRole("button", { name: /^Retry upload/ })
  const extraSmall = await hitAreaProbes(retry)
  expect(extraSmall.height).toBe(24)
  // The neighbouring attachment action owns the space beside Retry, so probe the block axis.
  expect([extraSmall.inside.top, extraSmall.inside.bottom]).toEqual([true, true])
  expect([extraSmall.outside.top, extraSmall.outside.bottom]).toEqual([false, false])

  // Grouped Buttons touch, so taps stay on each visible box.
  await page.goto("/components/button-group")
  const grouped = page.getByRole("region", { name: "Live preview" }).getByRole("button", { name: "Previous document" })
  await expect(grouped).toHaveCSS("position", "relative")
  expect(await grouped.evaluate((element) => getComputedStyle(element, "::after").display)).toBe("none")
})
