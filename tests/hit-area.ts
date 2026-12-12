import type { Locator } from "@playwright/test"

/**
 * Hit-tests points at a distance from the control's visual center along each
 * axis and reports which ones activate the control. Small SIUI controls carry
 * an invisible centered hit area of at least 40 x 40, so probes just inside
 * that square should land on the control and probes just outside should not.
 */
export async function hitReach(control: Locator, distance: { x: number; y: number }) {
  await control.scrollIntoViewIfNeeded()
  return control.evaluate((element, { x: dx, y: dy }) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    const centerX = x + width / 2
    const centerY = y + height / 2
    const hits = (px: number, py: number) => {
      const target = document.elementFromPoint(px, py)
      return Boolean(target && (target === element || element.contains(target)))
    }
    return {
      left: hits(centerX - dx, centerY),
      right: hits(centerX + dx, centerY),
      top: hits(centerX, centerY - dy),
      bottom: hits(centerX, centerY + dy),
    }
  }, distance)
}

/** Distances just inside and just outside the 40 x 40 minimum, per axis. */
export async function hitAreaProbes(control: Locator, minimum = 40) {
  const { width, height } = await control.evaluate((element) => element.getBoundingClientRect())
  const halfX = Math.max(width, minimum) / 2
  const halfY = Math.max(height, minimum) / 2
  return {
    width,
    height,
    inside: await hitReach(control, { x: halfX - 1, y: halfY - 1 }),
    outside: await hitReach(control, { x: halfX + 1, y: halfY + 1 }),
  }
}

export const everySide = (value: boolean) => ({ left: value, right: value, top: value, bottom: value })
