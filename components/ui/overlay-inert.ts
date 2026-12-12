"use client"

import * as React from "react"

const inertBackgroundOwners = new WeakMap<HTMLElement, number>()

function keepOverlayInert(surface: HTMLDivElement, modal: boolean) {
  const { body, defaultView } = surface.ownerDocument
  const owned = new Set<HTMLElement>()
  let ownsSurfaceInert = false

  function releaseSurface() {
    if (!ownsSurfaceInert) return
    surface.inert = false
    ownsSurfaceInert = false
  }

  function release(element: HTMLElement) {
    const count = inertBackgroundOwners.get(element)!
    if (count === 1) {
      inertBackgroundOwners.delete(element)
      element.inert = false
    } else {
      inertBackgroundOwners.set(element, count - 1)
    }
    owned.delete(element)
  }

  function sync() {
    if (surface.dataset.state === "closed") {
      if (!surface.inert) {
        surface.inert = true
        ownsSurfaceInert = true
      }
    } else {
      releaseSurface()
    }
    if (!modal) return

    // Radix's hideOthers marks exactly the background it removed from the
    // accessibility tree. Match those boundaries for native focus and input.
    const hidden = surface.isConnected
      ? body.querySelectorAll<HTMLElement>('[data-aria-hidden="true"]')
      : []

    const background = new Set(Array.from(hidden).filter(
      (element) => (!defaultView || element instanceof defaultView.HTMLElement)
        && !element.contains(surface)
        && !element.hasAttribute("data-overlay-backdrop"),
    ))
    for (const element of owned) {
      if (!background.has(element)) release(element)
    }

    for (const element of background) {
      if (owned.has(element)) continue
      const count = inertBackgroundOwners.get(element) ?? 0
      if (element.inert && !count) continue
      inertBackgroundOwners.set(element, count + 1)
      element.inert = true
      owned.add(element)
    }
  }

  const observer = new (defaultView?.MutationObserver ?? MutationObserver)(sync)
  observer.observe(surface, { attributeFilter: ["data-state"] })
  if (modal) observer.observe(body, { subtree: true, attributeFilter: ["data-aria-hidden"] })
  sync()
  return () => {
    // Presence keeps hideOthers active through exit. Release our attributes
    // on unmount, before Radix restores focus to the trigger.
    observer.disconnect()
    releaseSurface()
    for (const element of owned) release(element)
  }
}

/**
 * Keep exiting content inert and match Radix's background isolation for modal content.
 * Mark a decorative outside-click surface with data-overlay-backdrop.
 */
export function useInertOverlayBackground(ref: React.Ref<HTMLDivElement> | undefined, modal = true) {
  return React.useCallback((surface: HTMLDivElement | null) => {
    if (!surface) return
    const releaseInert = keepOverlayInert(surface, modal)
    const releaseRef = typeof ref === "function" ? ref(surface) : undefined
    if (ref && typeof ref !== "function") ref.current = surface
    return () => {
      releaseInert()
      if (typeof releaseRef === "function") releaseRef()
      else if (typeof ref === "function") ref(null)
      else if (ref) ref.current = null
    }
  }, [modal, ref])
}
