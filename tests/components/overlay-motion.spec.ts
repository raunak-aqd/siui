import { AxeBuilder } from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

const overlaySlots = [
  "dialog-content",
  "dialog-overlay",
  "select-content",
  "dropdown-menu-content",
  "dropdown-menu-sub-content",
  "tooltip-content",
  "context-menu-content",
  "context-menu-sub-content",
]
const sidebar = '[data-slot="sidebar-wrapper"]'
const easeOut = "cubic-bezier(0.23, 1, 0.32, 1)"
// Locked tiers: anchored overlays 180 ms in / 140 ms out, dialogs 240 ms in / 180 ms out.
const anchored = { enter: 180, exit: 140 }
const dialogTier = { enter: 240, exit: 180 }
const overlays = overlaySlots.map((slot) => `[data-slot="${slot}"]`).join(", ")

async function expectNoAxeViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([])
}

async function expectMatterTriggerIsolation(trigger: Locator, isolated: boolean) {
  await expect.poll(() => trigger.evaluate((element, hidden) => Boolean(element.closest(
    hidden ? '[inert][aria-hidden="true"]' : '[inert], [aria-hidden="true"]',
  )), isolated)).toBe(isolated)
}

function matterSaveStatus(page: Page) {
  return page.locator('[data-slot="matter-actions"]').getByRole("status")
}

async function freezeMotion(page: Page) {
  // Pause the CSS transitions as they start and the Presence keyframe from its first frame.
  const pause = await page.addStyleTag({ content: `@media (prefers-reduced-motion: no-preference) {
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
  }, `${overlays}, [data-slot="dialog-header"], [data-slot="dialog-footer"], [data-slot$="-menu-group"]`)
  return pause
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
      easing: css.transitionTimingFunction,
      exitEasing: css.animationTimingFunction,
      origin: css.transformOrigin.split(" ").map(Number.parseFloat),
      box: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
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

function expectPopupTravel({ translate, side }: Awaited<ReturnType<typeof frame>>, start = false, travel = 5) {
  const [x, y = 0] = translate.split(" ").map(Number.parseFloat)
  const vectors = { top: [0, 1], bottom: [0, -1], left: [1, 0], right: [-1, 0] }
  expect(side).toBeTruthy()
  const [signX, signY] = vectors[side as keyof typeof vectors]
  expect(x).toBeCloseTo(Math.abs(x) * signX)
  expect(y).toBeCloseTo(Math.abs(y) * signY)
  const distance = Math.abs(x) + Math.abs(y)
  if (start) {
    expect(distance).toBeCloseTo(travel)
  } else {
    expect(distance).toBeGreaterThan(0)
    expect(distance).toBeLessThan(travel)
  }
}

function popupPivot({ box, origin, scale, translate }: Awaited<ReturnType<typeof frame>>) {
  const [x, y = 0] = translate.split(" ").map(Number.parseFloat)
  return [box.x + origin[0] * Number(scale) - x, box.y + origin[1] * Number(scale) - y]
}

function expectMenuPivot(start: Awaited<ReturnType<typeof frame>>, sample: Awaited<ReturnType<typeof frame>>) {
  expect(Number(start.scale)).toBeCloseTo(0.96)
  expect(Number(sample.scale)).toBeGreaterThan(0.96)
  expect(Number(sample.scale)).toBeLessThan(1)
  const [x, y] = popupPivot(start)
  const [frameX, frameY] = popupPivot(sample)
  expect(frameX).toBeCloseTo(x, 0)
  expect(frameY).toBeCloseTo(y, 0)
}

async function expectEntry(surface: Locator, tier = anchored) {
  const start = await frame(surface, 0)
  const middle = await frame(surface, 0.5)
  expect(start.opacity).toBe(0)
  expect(middle.opacity).toBeGreaterThan(0.5)
  expect(middle.opacity).toBeLessThan(1)
  expect(middle.durations).not.toHaveLength(0)
  expect(middle.durations.every((value) => value === tier.enter)).toBe(true)
  expect(middle.easing).toBe(easeOut)
  return { start, middle }
}

// Ease-out front-loads the change, so sample early in the exit.
async function expectExit(surface: Locator, tier = anchored) {
  await expect(surface).toHaveAttribute("data-state", "closed")
  const middle = await frame(surface, 0.1, true)
  expect(middle.opacity).toBeGreaterThan(0.5)
  expect(middle.opacity).toBeLessThan(1)
  expect(middle.visibility).toBe("visible")
  expect(middle.pointerEvents).toBe("none")
  expect(middle.interactivity).toBe("inert")
  expect(middle.exitDuration).toBe(tier.exit)
  expect(middle.durations.every((value) => value === tier.exit)).toBe(true)
  expect(middle.easing).toBe(easeOut)
  expect(middle.exitEasing).toBe(easeOut)
  return middle
}

// Constantly used surfaces appear in place without an entrance.
async function expectInstantEntry(surface: Locator) {
  await expect(surface).toBeVisible()
  const state = await surface.evaluate((node) => {
    const css = getComputedStyle(node)
    const rect = node.getBoundingClientRect()
    return {
      transitions: node.getAnimations().filter((animation) => animation instanceof CSSTransition).length,
      opacity: css.opacity,
      scale: css.scale,
      translate: css.translate,
      side: node.getAttribute("data-side"),
      box: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
    }
  })
  expect(state).toMatchObject({ transitions: 0, opacity: "1" })
  expect(["none", "1"]).toContain(state.scale)
  expect(state.translate.split(" ").every((value) => value === "none" || Number.parseFloat(value) === 0)).toBe(true)
  return state
}

function expectFadeOnly(closing: Awaited<ReturnType<typeof frame>>) {
  expect(closing.scale).toBe("none")
  expect(closing.translate).toBe("none")
}

// The pointer-facing edge of a context menu, offset by its 2 px sideOffset.
function contextAnchor({ box, side }: { box: { x: number; y: number; width: number }; side: string | null }) {
  return [side === "right" ? box.x - 2 : box.x + box.width + 2, box.y]
}

test("dialog scales about its center and fades with its backdrop in narrow RTL", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 780 })
  await page.goto("/components/dialog")
  await page.getByRole("button", { name: "Dark mode", exact: true }).click()
  await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
  await freezeMotion(page)

  const trigger = page.locator('[data-slot="dialog-trigger"]')
  const panel = page.locator("[data-matter-editor]")
  const backdrop = page.locator('[data-slot="dialog-overlay"]')
  await trigger.press("Enter")
  const name = panel.getByRole("textbox", { name: "Matter name" })
  await expect(name).toBeFocused()
  await expect(panel).toHaveCSS("direction", "rtl")

  const entry = await expectEntry(panel, dialogTier)
  await expectEntry(backdrop, dialogTier)
  await expect(panel).toHaveCSS("will-change", "transform, opacity")
  await expect(backdrop).toHaveCSS("will-change", "auto")
  expect(Number(entry.middle.scale)).toBeGreaterThan(0.98)
  expect(Number(entry.middle.scale)).toBeLessThan(1)
  for (const { center } of [entry.start, entry.middle]) {
    expect(center[0]).toBeCloseTo(187.5, 0)
    expect(center[1]).toBeCloseTo(390, 0)
  }
  const header = panel.locator('[data-slot="dialog-header"]')
  const footer = panel.locator('[data-slot="dialog-footer"]')
  await expect(header).toHaveCSS("transition-delay", "0s")
  await expect(footer).toHaveCSS("transition-delay", "0.02s")
  await expect(footer).toHaveCSS("opacity", "0.75")
  await finish(panel)
  await finish(backdrop)
  await finish(header)
  await page.keyboard.press("Shift+Tab")
  await expect(footer.getByRole("button", { name: "Save changes" })).toBeFocused()
  await expect(footer).toHaveCSS("opacity", "1")
  await page.keyboard.press("Tab")
  await expect(name).toBeFocused()
  await page.keyboard.press("Escape")
  const closing = await expectExit(panel, dialogTier)
  const backdropClosing = await expectExit(backdrop, dialogTier)
  await expect(panel).toHaveAttribute("inert", "")
  await expectMatterTriggerIsolation(trigger, true)
  await expect(matterSaveStatus(page)).toHaveAttribute("aria-live", "polite")
  await expectNoAxeViolations(page)
  expect(await panel.evaluate((surface) => {
    const input = surface.querySelector("input")!
    input.focus()
    return surface.contains(document.activeElement)
  })).toBe(false)
  expect(closing.center[0]).toBeCloseTo(187.5, 0)
  expect(closing.center[1]).toBeCloseTo(390, 0)
  expect(Number(closing.scale)).toBeGreaterThan(0.98)
  expect(Number(closing.scale)).toBeLessThan(1)

  // The controlled specimen can reopen while background input remains inert.
  await trigger.dispatchEvent("click")
  await expect(panel).not.toHaveAttribute("inert")
  await expect(name).toBeFocused()
  expect((await frame(panel, 0)).opacity).toBeCloseTo(closing.opacity)
  expect((await frame(backdrop, 0)).opacity).toBeCloseTo(backdropClosing.opacity)
  await finish(panel)
  await finish(backdrop)

  await footer.getByRole("button", { name: "Save changes" }).press("Enter")
  await expectExit(panel, dialogTier)
  await expectMatterTriggerIsolation(trigger, true)
  const status = matterSaveStatus(page)
  await expect(status).toHaveText("Matter details saved.")
  expect(await status.evaluate((node) => node.closest("[inert]") === null)).toBe(true)
  await finish(panel)
  await finish(backdrop)
  await expect(panel).toHaveCount(0)
  await expect(backdrop).toHaveCount(0)
  await expectMatterTriggerIsolation(trigger, false)
  await expect(trigger).toBeFocused()
})

for (const direction of ["ltr", "rtl"] as const) {
  test(`Select, menu and submenu grow from their triggers along their resolved sides in ${direction}`, async ({ page }) => {
    for (const { route, slot, triggerSlot, key } of [
      { route: "select", slot: "select-content", triggerSlot: "select-trigger", key: "ArrowDown" },
      { route: "dropdown-menu", slot: "dropdown-menu-content", triggerSlot: "dropdown-menu-trigger", key: "ArrowDown" },
    ]) {
      await page.goto(`/components/${route}`)
      if (direction === "rtl" && await page.locator("html").getAttribute("dir") !== "rtl") {
        await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
      }
      await freezeMotion(page)
      const trigger = page.locator(`[data-slot="${triggerSlot}"]`).first()
      const surface = page.locator(`[data-slot="${slot}"]`).first()

      if (route === "select") {
        // Force a collision on Select's preferred bottom side.
        await trigger.evaluate((node) => {
          Object.assign(node.style, { position: "fixed", bottom: "24px", width: "240px" })
        })
      }
      await trigger.press(key)
      await expect(surface).toHaveCSS("direction", direction)
      const { start, middle } = await expectEntry(surface)
      await expect(surface).toHaveCSS("will-change", "transform, opacity")
      if (route === "select") {
        // Popper Select scales from the trigger-facing edge.
        expect(start.side).toBe("top")
        expectMenuPivot(start, middle)
        const anchor = (await trigger.boundingBox())!
        const [x, y] = popupPivot(start)
        expect(x).toBeGreaterThanOrEqual(anchor.x - 1)
        expect(x).toBeLessThanOrEqual(anchor.x + anchor.width + 1)
        expect(y).toBeCloseTo(anchor.y - 4, 0)
      }
      if (route === "dropdown-menu") {
        // The dropdown specimen deliberately uses modal=false.
        await expect(page.locator(sidebar)).not.toHaveAttribute("inert")
        expectMenuPivot(start, middle)
        const anchor = (await trigger.boundingBox())!
        const [x, y] = popupPivot(start)
        expect(start.side).toBe("bottom")
        expect(x).toBeCloseTo(direction === "rtl" ? anchor.x : anchor.x + anchor.width, 0)
        expect(y).toBeCloseTo(anchor.y + anchor.height + 6, 0)
      }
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
        const subEntry = await expectEntry(submenu)
        expectPopupTravel(subEntry.start, true)
        expectMenuPivot(subEntry.start, subEntry.middle)
        await finish(submenu)
        await page.keyboard.press(closeKey)
        await expect(more).toBeFocused()
        const closing = await expectExit(submenu)
        expectPopupTravel(closing)
        expectMenuPivot(subEntry.start, closing)
        await page.keyboard.press(openKey)
        await expect(review).toBeFocused()
        expect((await frame(submenu, 0)).opacity).toBeCloseTo(closing.opacity)
        await finish(submenu)
        await page.keyboard.press(closeKey)
        await expectExit(submenu)
        await finish(submenu)
        await expect(submenu).toHaveCount(0)
      }

      await page.keyboard.press("Escape")
      const closing = await expectExit(surface)
      if (route === "select") {
        await expect(surface).toHaveAccessibleName("Jurisdiction")
        await expectNoAxeViolations(page)
        await expect(page.locator(sidebar)).toHaveAttribute("inert", "")
        await trigger.evaluate((node) => node.focus())
        expect(await trigger.evaluate((node) => node === document.activeElement)).toBe(false)
      }
      expectPopupTravel(closing)
      expectMenuPivot(start, closing)
      const focusedItem = route === "select"
        ? page.getByRole("option", { name: "Abu Dhabi Global Market" })
        : page.getByRole("menuitem", { name: "More actions" })
      if (route === "select") {
        // Exercise a programmatic reopen while physical input stays outside the inert background.
        await trigger.dispatchEvent("keydown", { key })
        await expect(focusedItem).toBeFocused()
        await expect(page.locator(sidebar)).toHaveAttribute("inert", "")
      } else {
        await trigger.press(key)
        await expect(focusedItem).toBeFocused()
      }
      expect((await frame(surface, 0)).opacity).toBeCloseTo(closing.opacity)
      await finish(surface)
      await page.keyboard.press("Escape")
      await expectExit(surface)
      await finish(surface)
      await expect(surface).toHaveCount(0)
      await expect(trigger).toBeFocused()
      if (route === "select") {
        await expect(page.locator(sidebar)).not.toHaveAttribute("inert")
        await expect(page.locator("body")).not.toHaveAttribute("data-scroll-locked")
      }

      if (route === "dropdown-menu") {
        await trigger.click({ position: { x: 12, y: 12 } })
        const pointerEntry = await expectEntry(surface)
        const [keyboardX, keyboardY] = popupPivot(start)
        const [pointerX, pointerY] = popupPivot(pointerEntry.start)
        expect(pointerX).toBeCloseTo(keyboardX, 0)
        expect(pointerY).toBeCloseTo(keyboardY, 0)
        await finish(surface)
        const submenu = page.locator('[data-slot="dropdown-menu-sub-content"]')
        await page.keyboard.press("End")
        await page.keyboard.press(direction === "rtl" ? "ArrowLeft" : "ArrowRight")
        await expect(page.getByRole("menuitem", { name: "Mark as reviewed" })).toBeFocused()
        await expectEntry(submenu)
        await finish(submenu)
        await page.keyboard.press("Escape")
        await expectExit(submenu)
        await expectExit(surface)
        await finish(submenu)
        await finish(surface)
        await expect(submenu).toHaveCount(0)
        await expect(surface).toHaveCount(0)
        await expect(trigger).toBeFocused()
      }
    }
  })

  test(`Context Menu appears at right-click and Shift+F10 anchors without an entrance in ${direction}`, async ({ page }) => {
    await page.goto("/components/dropdown-menu")
    if (direction === "rtl") {
      await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
    }
    await freezeMotion(page)
    const trigger = page.locator('[data-slot="context-menu-trigger"]')
    const surface = page.locator('[data-slot="context-menu-content"]')
    const submenu = page.locator('[data-slot="context-menu-sub-content"]')
    const option = surface.getByRole("menuitem", { name: "Pin from context menu" })
    await trigger.scrollIntoViewIfNeeded()

    for (const position of [{ x: 24, y: 12 }, { x: 88, y: 24 }]) {
      await trigger.focus()
      const anchor = (await trigger.boundingBox())!
      await trigger.click({ button: "right", position })
      await expect(surface).toHaveCSS("direction", direction)
      const start = await expectInstantEntry(surface)
      await expect(surface).toHaveCSS("will-change", "opacity")
      const [x, y] = contextAnchor(start)
      expect(x).toBeCloseTo(anchor.x + position.x + 1, 0)
      expect(y).toBeCloseTo(anchor.y + position.y + 1, 0)
      await page.keyboard.press("Escape")
      expectFadeOnly(await expectExit(surface))
      await finish(surface)
      await expect(surface).toHaveCount(0)
      await expect(trigger).toBeFocused()
    }

    await trigger.press("Shift+F10")
    await expect(option).toBeFocused()
    const start = await expectInstantEntry(surface)
    const anchor = (await trigger.boundingBox())!
    const [x, y] = contextAnchor(start)
    expect(Math.abs(x - anchor.x - anchor.width / 2)).toBeLessThan(1)
    expect(Math.abs(y - anchor.y - anchor.height)).toBeLessThan(1)

    await page.keyboard.press("End")
    await expect(surface.getByRole("menuitem", { name: "Review options" })).toBeFocused()
    await page.keyboard.press(direction === "rtl" ? "ArrowLeft" : "ArrowRight")
    await expect(submenu.getByRole("menuitem", { name: "Mark reviewed" })).toBeFocused()
    await expectInstantEntry(submenu)
    await page.keyboard.press(direction === "rtl" ? "ArrowRight" : "ArrowLeft")
    expectFadeOnly(await expectExit(submenu))
    await finish(submenu)
    await expect(submenu).toHaveCount(0)

    await page.keyboard.press("Escape")
    await expectExit(surface)
    await finish(surface)
    await expect(surface).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })
}

test("modal Context Menu keeps a collision-flipped pointer anchor and passes axe with its submenu open", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 667 })
  await page.goto("/components/dropdown-menu")
  await page.getByRole("button", { name: "Dark mode", exact: true }).click()
  await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
  await freezeMotion(page)

  const trigger = page.locator('[data-slot="context-menu-trigger"]')
  const surface = page.locator('[data-slot="context-menu-content"]')
  const submenu = page.locator('[data-slot="context-menu-sub-content"]')
  await trigger.scrollIntoViewIfNeeded()
  const anchor = (await trigger.boundingBox())!
  await trigger.click({ button: "right", position: { x: anchor.width - 5, y: anchor.height - 3 } })
  const start = await expectInstantEntry(surface)
  expect(start.side).toBe("left")
  const [pivotX] = contextAnchor(start)
  expect(Math.abs(pivotX - (anchor.x + anchor.width - 5))).toBeLessThan(2)
  await expect(page.locator(sidebar)).toHaveAttribute("inert", "")
  await expectNoAxeViolations(page)

  await page.keyboard.press("End")
  await page.keyboard.press("ArrowLeft")
  await expect(submenu.getByRole("menuitem", { name: "Mark reviewed" })).toBeFocused()
  await expectInstantEntry(submenu)
  await expect(page.locator(sidebar)).toHaveAttribute("inert", "")
  await expectNoAxeViolations(page)

  await page.keyboard.press("Escape")
  await expectExit(surface)
  await finish(surface)
  await expect(surface).toHaveCount(0)
  await expect(submenu).toHaveCount(0)
  await expect(page.locator(sidebar)).not.toHaveAttribute("inert")
  await expect(trigger).toBeFocused()
})

test("clicking the modal Dialog backdrop still dismisses it and releases the background", async ({ page }) => {
  await page.goto("/components/dialog")
  const trigger = page.locator('[data-slot="dialog-trigger"]')
  const panel = page.locator("[data-matter-editor]")
  const backdrop = page.locator('[data-slot="dialog-overlay"]')
  await trigger.click()
  await expectMatterTriggerIsolation(trigger, true)
  await expect(matterSaveStatus(page)).toHaveAttribute("aria-live", "polite")
  await expect(backdrop).not.toHaveAttribute("inert")
  await backdrop.click({ position: { x: 20, y: 20 } })
  await expect(panel).toHaveCount(0)
  await expectMatterTriggerIsolation(trigger, false)
  await expect(trigger).toBeFocused()
})

test("reduced motion skips overlay transitions and Presence exits", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  for (const { route, slot, role, name } of [
    { route: "dialog", slot: "dialog-content", role: "button", name: "Edit matter details" },
    { route: "select", slot: "select-content", role: "combobox", name: "Jurisdiction" },
    { route: "dropdown-menu", slot: "dropdown-menu-content", role: "button", name: "Matter actions" },
    { route: "tooltip", slot: "tooltip-content", role: "button", name: "Bookmark field notes" },
    { route: "dropdown-menu", slot: "context-menu-content", role: null, name: null },
  ] as const) {
    await page.goto(`/components/${route}`)
    const trigger = role ? page.getByRole(role, { name, exact: true }) : page.locator('[data-slot="context-menu-trigger"]')
    const surface = page.locator(`[data-slot="${slot}"]`).first()
    const mounted = [surface]
    if (route === "select") await expect(trigger).toHaveCSS("transition-property", "none")
    if (route === "tooltip") await trigger.focus()
    else await trigger.press(role ? "Enter" : "Shift+F10")
    if (route === "dialog") {
      mounted.push(page.locator('[data-slot="dialog-overlay"]'))
    }
    if (slot === "dropdown-menu-content") {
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
  await expectEntry(panel, dialogTier)
  await expectEntry(backdrop, dialogTier)
  await finish(panel)
  await finish(backdrop)

  await page.keyboard.press("Escape")
  await expectExit(panel, dialogTier)
  await expectExit(backdrop, dialogTier)
  await page.evaluate(() => {
    document.addEventListener("animationend", (event) => {
      const target = event.target as HTMLElement
      if (event.animationName === "siui-overlay-reduced-exit" && target.dataset.slot) {
        document.documentElement.setAttribute(`data-ended-${target.dataset.slot}`, "")
      }
    }, true)
  })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(panel).toHaveCount(0, { timeout: 2000 })
  await expect(backdrop).toHaveCount(0)
  await expect(page.locator("html")).toHaveAttribute("data-ended-dialog-content", "")
  await expect(page.locator("html")).toHaveAttribute("data-ended-dialog-overlay", "")
  await expect(page.locator("body")).not.toHaveCSS("pointer-events", "none")
  await expect(page.locator("body")).not.toHaveAttribute("data-scroll-locked")
  await expect(page.locator(sidebar)).not.toHaveAttribute("inert")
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
  await expectEntry(panel, dialogTier)
  await finish(panel)

  await page.keyboard.press("Escape")
  await expectExit(panel, dialogTier)
  await name.evaluate((input) => input.remove())
  await trigger.dispatchEvent("click")
  await expect(reference).toBeFocused({ timeout: 2000 })
})

for (const direction of ["ltr", "rtl"] as const) {
  test(`delayed-open Tooltip grows from its trigger and keyboard focus opens it in place in ${direction}`, async ({ page }) => {
    await page.goto("/components/tooltip")
    if (direction === "rtl") {
      await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click()
    }
    await page.mouse.move(0, 0)
    // Let the toolbar click's skip window lapse so the next hover is a delayed open.
    await page.waitForTimeout(400)
    const pause = await freezeMotion(page)
    const trigger = page.getByRole("button", { name: "Bookmark field notes" })
    const surface = page.locator('[data-slot="tooltip-content"]').filter({ hasText: "Bookmark" })

    await trigger.hover()
    await expect(surface).toHaveAttribute("data-state", "delayed-open")
    await expect(surface).toHaveCSS("direction", direction)
    const { start, middle } = await expectEntry(surface)
    await expect(surface).toHaveCSS("will-change", "transform, opacity")
    expectPopupTravel(start, true)
    expectPopupTravel(middle)
    expectMenuPivot(start, middle)
    // The pivot sits at the arrow tip above the trigger.
    const anchor = (await trigger.boundingBox())!
    const [x, y] = popupPivot(start)
    expect(start.side).toBe("top")
    expect(Math.abs(x - anchor.x - anchor.width / 2)).toBeLessThan(1)
    // The specimen's 8 px sideOffset ends at the arrow tip.
    expect(Math.abs(y - (anchor.y - 8))).toBeLessThan(1)
    await finish(surface)

    await page.mouse.move(0, 0, { steps: 4 })
    await page.mouse.move(1, 1)
    const closing = await expectExit(surface)
    expectPopupTravel(closing)
    expectMenuPivot(start, closing)
    await finish(surface)
    await expect(surface).toHaveCount(0)

    // Radix opens a focused tooltip as instant-open: it appears and leaves without motion.
    await pause.evaluate((node) => node.parentNode?.removeChild(node))
    await page.waitForTimeout(400)
    await trigger.focus()
    await expect(surface).toHaveAttribute("data-state", "instant-open")
    await expect(surface).toHaveAttribute("data-siui-instant", "")
    await expectInstantEntry(surface)
    await page.keyboard.press("Escape")
    await expect(surface).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })
}

test("a follow-on Tooltip swaps in without motion and its predecessor leaves at once", async ({ page }) => {
  await page.goto("/components/tooltip")
  const mode = page.getByRole("button", { name: "Dark mode", exact: true })
  const direction = page.getByRole("button", { name: /^Right-to-left layout\b/ })
  const first = page.locator('[data-slot="tooltip-content"]').filter({ hasText: /dark mode/ })
  const next = page.locator('[data-slot="tooltip-content"]').filter({ hasText: /right-to-left/ })
  await page.evaluate(() => {
    const runs: string[] = []
    Object.assign(window, { tooltipTransitions: runs })
    document.addEventListener("transitionrun", (event) => {
      const target = event.target as HTMLElement
      if (target.dataset.slot === "tooltip-content") runs.push(`${target.textContent}:${event.propertyName}`)
    })
  })

  await mode.hover()
  await expect(first).toHaveAttribute("data-state", "delayed-open")
  await expect(first).toHaveCSS("opacity", "1")
  await expect(first).not.toHaveAttribute("data-siui-instant")

  // Move like a pointer so Radix's hover grace area resolves onto the next trigger.
  const target = (await direction.boundingBox())!
  await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 4 })
  await page.mouse.move(target.x + target.width / 2 + 1, target.y + target.height / 2)
  await expect(next).toBeVisible()
  // Sample right after the handoff: no frame of the old tooltip lingers.
  const handoff = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-slot="tooltip-content"]')]
    .map((node) => ({
      text: node.textContent,
      state: node.dataset.state,
      instant: node.hasAttribute("data-siui-instant"),
      opacity: getComputedStyle(node).opacity,
      transitions: node.getAnimations().filter((animation) => animation instanceof CSSTransition).length,
    })))
  for (const tooltip of handoff.filter(({ state }) => state === "closed")) {
    expect(tooltip).toMatchObject({ instant: true, opacity: "0", transitions: 0 })
  }
  await expect(first).toHaveCount(0)
  await expect(next).toHaveAttribute("data-state", "instant-open")
  await expect(next).toHaveCSS("opacity", "1")
  expect(await next.evaluate((node) => node.getAnimations().length)).toBe(0)
  const runs = await page.evaluate(() => (window as unknown as { tooltipTransitions: string[] }).tooltipTransitions)
  expect(runs.filter((run) => run.includes("right-to-left"))).toEqual([])

  // A follow-on tooltip also leaves without an exit.
  await page.mouse.move(0, 0, { steps: 4 })
  await page.mouse.move(1, 1)
  await expect(next).toHaveCount(0)
  expect((await page.evaluate(() => (window as unknown as { tooltipTransitions: string[] }).tooltipTransitions))
    .filter((run) => run.includes("right-to-left"))).toEqual([])
})
