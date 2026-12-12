import { expect, test, type Locator, type Page } from "@playwright/test"

const overlaySlots = [
  "dialog-content",
  "dialog-overlay",
  "select-content",
  "dropdown-menu-content",
  "dropdown-menu-sub-content",
  "tooltip-content",
]
const overlays = overlaySlots.map((slot) => `[data-slot="${slot}"]`).join(", ")

async function freezeMotion(page: Page) {
  // Pause the CSS transitions as they start and the Presence keyframe from its first frame.
  await page.addStyleTag({ content: `@media (prefers-reduced-motion: no-preference) {
    :is(${overlays})[data-state="closed"] { animation-play-state: paused; }
  }` })
  await page.evaluate((selector) => {
    const paused = new WeakSet<Animation>()
    document.addEventListener("transitionrun", (event) => {
      if (!(event.target instanceof HTMLElement) || !event.target.matches(selector)) return
      for (const animation of event.target.getAnimations()) {
        if (!(animation instanceof CSSTransition) || paused.has(animation)) continue
        paused.add(animation)
        animation.pause()
        animation.currentTime = 0
      }
    })
  }, overlays)
}

async function frame(surface: Locator, progress: number, exit = false) {
  await expect.poll(() => surface.evaluate((node) =>
    node.getAnimations().some((animation) =>
      animation instanceof CSSTransition &&
      animation.transitionProperty === "opacity" &&
      animation.playState === "paused"
    )
  )).toBe(true)

  return surface.evaluate((node, { progress, exit }) => {
    const animations = node.getAnimations()
    const transitions = animations.filter((animation) => animation instanceof CSSTransition)
    const presence = animations.find((animation) =>
      animation instanceof CSSAnimation && animation.animationName === "siui-overlay-exit"
    )
    if (exit && !presence) throw new Error("Expected a CSS exit keyframe on the surface")

    for (const animation of [...transitions, ...(presence ? [presence] : [])]) {
      animation.currentTime = Number(animation.effect!.getTiming().duration) * progress
    }

    const css = getComputedStyle(node)
    const rect = node.getBoundingClientRect()
    return {
      opacity: Number(css.opacity),
      scale: css.scale,
      translate: css.translate,
      visibility: css.visibility,
      pointerEvents: css.pointerEvents,
      interactivity: css.getPropertyValue("interactivity"),
      side: node.getAttribute("data-side"),
      durations: transitions.map((animation) => animation.effect!.getTiming().duration),
      exitDuration: presence?.effect!.getTiming().duration,
      center: [rect.x + rect.width / 2, rect.y + rect.height / 2],
    }
  }, { progress, exit })
}

async function finish(surface: Locator) {
  await surface.evaluate((node) => {
    for (const animation of node.getAnimations()) animation.finish()
  })
}

function expectPopupTravel({ translate, side }: Awaited<ReturnType<typeof frame>>, start = false) {
  const [x, y = 0] = translate.split(" ").map(Number.parseFloat)
  const vectors = { top: [0, 1], bottom: [0, -1], left: [1, 0], right: [-1, 0] }
  expect(side).toBeTruthy()
  const [signX, signY] = vectors[side as keyof typeof vectors]
  expect(x).toBeCloseTo(Math.abs(x) * signX)
  expect(y).toBeCloseTo(Math.abs(y) * signY)
  const distance = Math.abs(x) + Math.abs(y)
  if (start) {
    expect(distance).toBeCloseTo(5)
  } else {
    expect(distance).toBeGreaterThan(0)
    expect(distance).toBeLessThan(5)
  }
}

async function expectEntry(surface: Locator, duration: number) {
  const start = await frame(surface, 0)
  const middle = await frame(surface, 0.5)
  expect(start.opacity).toBe(0)
  expect(middle.opacity).toBeGreaterThan(0)
  expect(middle.opacity).toBeLessThan(1)
  expect(middle.durations).not.toHaveLength(0)
  expect(middle.durations.every((value) => value === duration)).toBe(true)
  return { start, middle }
}

async function expectExit(surface: Locator, duration: number) {
  await expect(surface).toHaveAttribute("data-state", "closed")
  const middle = await frame(surface, 0.5, true)
  expect(middle.opacity).toBeGreaterThan(0)
  expect(middle.opacity).toBeLessThan(1)
  expect(middle.visibility).toBe("visible")
  expect(middle.pointerEvents).toBe("none")
  expect(middle.interactivity).toBe("inert")
  expect(middle.exitDuration).toBe(duration)
  expect(middle.durations.every((value) => value === duration)).toBe(true)
  return middle
}

test("dialog scales about its center and fades with its backdrop in narrow RTL", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 780 })
  await page.goto("/components/dialog")
  await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
  await freezeMotion(page)

  const trigger = page.locator('[data-slot="dialog-trigger"]')
  const panel = page.locator("[data-matter-editor]")
  const backdrop = page.locator('[data-slot="dialog-overlay"]')
  await trigger.press("Enter")
  const name = panel.getByRole("textbox", { name: "Matter name" })
  await expect(name).toBeFocused()
  await expect(panel).toHaveCSS("direction", "rtl")

  const entry = await expectEntry(panel, 180)
  await expectEntry(backdrop, 180)
  expect(Number(entry.middle.scale)).toBeGreaterThan(0.98)
  expect(Number(entry.middle.scale)).toBeLessThan(1)
  for (const { center } of [entry.start, entry.middle]) {
    expect(center[0]).toBeCloseTo(187.5, 0)
    expect(center[1]).toBeCloseTo(390, 0)
  }
  await finish(panel)
  await finish(backdrop)
  await page.keyboard.press("Escape")
  const closing = await expectExit(panel, 130)
  const backdropClosing = await expectExit(backdrop, 130)
  expect(await panel.evaluate((surface) => {
    const input = surface.querySelector("input")!
    input.focus()
    return surface.contains(document.activeElement)
  })).toBe(false)
  expect(closing.center[0]).toBeCloseTo(187.5, 0)
  expect(closing.center[1]).toBeCloseTo(390, 0)
  expect(Number(closing.scale)).toBeGreaterThan(0.98)
  expect(Number(closing.scale)).toBeLessThan(1)

  await trigger.press("Enter")
  await expect(name).toBeFocused()
  expect((await frame(panel, 0)).opacity).toBeCloseTo(closing.opacity)
  expect((await frame(backdrop, 0)).opacity).toBeCloseTo(backdropClosing.opacity)
  await finish(panel)
  await finish(backdrop)

  await page.keyboard.press("Escape")
  await expectExit(panel, 130)
  await finish(panel)
  await finish(backdrop)
  await expect(panel).toHaveCount(0)
  await expect(backdrop).toHaveCount(0)
  await expect(trigger).toBeFocused()
})

for (const direction of ["ltr", "rtl"] as const) {
  test(`Select, menu, submenu and tooltip travel from their resolved sides in ${direction}`, async ({ page }) => {
    for (const { route, slot, triggerSlot, key, duration, exitDuration } of [
      { route: "select", slot: "select-content", triggerSlot: "select-trigger", key: "ArrowDown", duration: 150, exitDuration: 110 },
      { route: "dropdown-menu", slot: "dropdown-menu-content", triggerSlot: "dropdown-menu-trigger", key: "ArrowDown", duration: 150, exitDuration: 110 },
      { route: "tooltip", slot: "tooltip-content", triggerSlot: "tooltip-trigger", key: null, duration: 120, exitDuration: 90 },
    ]) {
      await page.goto(`/components/${route}`)
      if (direction === "rtl" && await page.locator("html").getAttribute("dir") !== "rtl") {
        await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
      }
      await freezeMotion(page)
      const trigger = route === "tooltip"
        ? page.getByRole("button", { name: "Bookmark field notes" })
        : page.locator(`[data-slot="${triggerSlot}"]`).first()
      const surface = page.locator(`[data-slot="${slot}"]`).first()

      if (route === "select") {
        // Force a collision on Select's preferred bottom side.
        await trigger.evaluate((node) => {
          Object.assign(node.style, { position: "fixed", bottom: "24px", width: "240px" })
        })
      }
      if (key) await trigger.press(key)
      else await trigger.focus()
      await expect(surface).toHaveCSS("direction", direction)
      const { start, middle } = await expectEntry(surface, duration)
      if (route === "select") expect(start.side).toBe("top")
      expectPopupTravel(start, true)
      expectPopupTravel(middle)
      await finish(surface)

      if (route === "dropdown-menu") {
        const openKey = direction === "rtl" ? "ArrowLeft" : "ArrowRight"
        const closeKey = direction === "rtl" ? "ArrowRight" : "ArrowLeft"
        const submenu = page.locator('[data-slot="dropdown-menu-sub-content"]')
        const more = page.getByRole("menuitem", { name: "More actions" })
        const review = page.getByRole("menuitem", { name: "Mark as reviewed" })
        await page.keyboard.press("End")
        await expect(more).toBeFocused()
        await page.keyboard.press(openKey)
        await expect(review).toBeFocused()
        expectPopupTravel((await expectEntry(submenu, 150)).start, true)
        await finish(submenu)
        await page.keyboard.press(closeKey)
        await expect(more).toBeFocused()
        const closing = await expectExit(submenu, 110)
        expectPopupTravel(closing)
        await page.keyboard.press(openKey)
        await expect(review).toBeFocused()
        expect((await frame(submenu, 0)).opacity).toBeCloseTo(closing.opacity)
        await finish(submenu)
        await page.keyboard.press(closeKey)
        await expectExit(submenu, 110)
        await finish(submenu)
        await expect(submenu).toHaveCount(0)
      }

      await page.keyboard.press("Escape")
      const closing = await expectExit(surface, exitDuration)
      expectPopupTravel(closing)
      const focusedItem = route === "select"
        ? page.getByRole("option", { name: "Abu Dhabi Global Market" })
        : page.getByRole("menuitem", { name: "More actions" })
      if (key) {
        await trigger.press(key)
        await expect(focusedItem).toBeFocused()
      } else {
        await trigger.blur()
        await trigger.focus()
      }
      expect((await frame(surface, 0)).opacity).toBeCloseTo(closing.opacity)
      await finish(surface)
      await page.keyboard.press("Escape")
      await expectExit(surface, exitDuration)
      await finish(surface)
      await expect(surface).toHaveCount(0)
      await expect(trigger).toBeFocused()
    }
  })
}

test("reduced motion skips overlay transitions and Presence exits", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  for (const { route, slot, role, name } of [
    { route: "dialog", slot: "dialog-content", role: "button", name: "Edit matter details" },
    { route: "select", slot: "select-content", role: "combobox", name: "Jurisdiction" },
    { route: "dropdown-menu", slot: "dropdown-menu-content", role: "button", name: "Matter actions" },
    { route: "tooltip", slot: "tooltip-content", role: "button", name: "Bookmark field notes" },
  ] as const) {
    await page.goto(`/components/${route}`)
    const trigger = page.getByRole(role, { name, exact: true })
    const surface = page.locator(`[data-slot="${slot}"]`).first()
    const mounted = [surface]
    if (route === "select") await expect(trigger).toHaveCSS("transition-property", "none")
    if (route === "tooltip") await trigger.focus()
    else await trigger.press("Enter")
    if (route === "dialog") {
      mounted.push(page.locator('[data-slot="dialog-overlay"]'))
    }
    if (route === "dropdown-menu") {
      await expect(page.getByRole("menuitem", { name: "Pin matter", exact: true })).toBeFocused()
      await page.keyboard.press("End")
      await expect(page.getByRole("menuitem", { name: "More actions" })).toBeFocused()
      await page.keyboard.press("ArrowRight")
      await expect(page.getByRole("menuitem", { name: "Mark as reviewed" })).toBeFocused()
      mounted.push(page.locator('[data-slot="dropdown-menu-sub-content"]'))
    }
    for (const node of mounted) {
      await expect(node).toBeVisible()
      expect(await node.evaluate((element) => element.getAnimations().length)).toBe(0)
      await expect(node).toHaveCSS("animation-name", "none")
    }
    await page.keyboard.press("Escape")
    for (const node of mounted) await expect(node).toHaveCount(0)
    await expect(trigger).toBeFocused()
  }
})

test("switching to reduced motion during an exit releases the dialog and restores focus", async ({ page }) => {
  await page.goto("/components/dialog")
  await freezeMotion(page)
  const trigger = page.locator('[data-slot="dialog-trigger"]')
  const panel = page.locator("[data-matter-editor]")
  const backdrop = page.locator('[data-slot="dialog-overlay"]')
  await trigger.press("Enter")
  await expectEntry(panel, 180)
  await expectEntry(backdrop, 180)
  await finish(panel)
  await finish(backdrop)

  await page.keyboard.press("Escape")
  await expectExit(panel, 130)
  await expectExit(backdrop, 130)
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(panel).toHaveCount(0, { timeout: 2000 })
  await expect(backdrop).toHaveCount(0)
  await expect(page.locator("body")).not.toHaveCSS("pointer-events", "none")
  await expect(page.locator("body")).not.toHaveAttribute("data-scroll-locked")
  await expect(trigger).toBeFocused()
  await trigger.click()
  await expect(panel.getByRole("textbox", { name: "Matter name" })).toBeFocused()
})

test("reopening a retained dialog focuses the first available field when the old field was removed", async ({ page }) => {
  await page.goto("/components/dialog")
  await freezeMotion(page)
  const trigger = page.locator('[data-slot="dialog-trigger"]')
  const panel = page.locator("[data-matter-editor]")
  const name = panel.getByRole("textbox", { name: "Matter name" })
  const reference = panel.getByRole("textbox", { name: "Reference" })
  await trigger.press("Enter")
  await expect(name).toBeFocused()
  await expectEntry(panel, 180)
  await finish(panel)

  await page.keyboard.press("Escape")
  await expectExit(panel, 130)
  await name.evaluate((input) => input.remove())
  await trigger.press("Enter")
  await expect(reference).toBeFocused({ timeout: 2000 })
})
