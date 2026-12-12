"use client"

import { useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react"

import { Button } from "@/components/ui/button"
import { ArrowDown, ArrowUp, GripVertical } from "@/lib/icons"

import styles from "./list-reorder-example.module.css"

const exhibits = [
  { id: "agreement", title: "Executed services agreement" },
  { id: "notice", title: "Notice of termination" },
  { id: "correspondence", title: "Correspondence about delivery and receipt of the notice" },
  { id: "schedule", title: "Schedule of losses" },
]

type Slot = { top: number; height: number }
type Drag = {
  pointer: number
  from: number
  to: number
  top: number
  offset: number
  gap: number
  slots: Slot[]
}

function project(drag: Drag, pointerTop: number): Drag {
  const top = pointerTop - drag.offset
  const center = top + drag.slots[drag.from].height / 2
  const to = drag.slots.filter((slot, index) => index !== drag.from && center > slot.top + slot.height / 2).length
  return { ...drag, top, to }
}

function rowShift(index: number, drag: Drag | null) {
  if (!drag) return 0
  const { from, to, top, slots, gap } = drag
  if (index === from) return top - slots[from].top

  const space = slots[from].height + gap
  if (index > from && index <= to) return -space
  if (index < from && index >= to) return space
  return 0
}

export function ListReorderExample() {
  const [order, setOrder] = useState(exhibits)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [announcement, setAnnouncement] = useState("")
  const list = useRef<HTMLOListElement>(null)
  const activeDrag = useRef<Drag | null>(null)
  const settling = useRef<{
    before: Map<HTMLElement, number>
    lifted: HTMLElement | null
    focus: HTMLButtonElement
  } | null>(null)

  useLayoutEffect(() => {
    const settle = settling.current
    if (!settle) return
    settling.current = null
    settle.focus.focus({ preventScroll: true })

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    // The DOM is already in its final order. Only the painted row positions settle.
    // Centers are compared because the lifted row scales around its center.
    const tokens = getComputedStyle(list.current!)
    const token = (name: string, fallback: string) => tokens.getPropertyValue(name).trim() || fallback
    // Custom properties keep their authored (or minified) text, such as "280ms" or ".28s".
    const duration = (name: string, fallback: string) => {
      const value = token(name, fallback)
      return parseFloat(value) * (value.endsWith("ms") ? 1 : 1000)
    }
    for (const [row, previousCenter] of settle.before) {
      const { top, height } = row.getBoundingClientRect()
      const delta = previousCenter - (top + height / 2)
      if (row === settle.lifted) {
        // Releasing a drag continues the hand's motion: the row settles into its slot,
        // returns to scale 1, and drops the lift shadow together.
        row.animate([
          { transform: `translateY(${delta}px) scale(1.02)`, boxShadow: token("--siui-shadow-popover", "none"), zIndex: 2 },
          { transform: "none", boxShadow: "none", zIndex: 2 },
        ], {
          duration: duration("--siui-duration-slow", "280ms"),
          easing: token("--siui-ease-out", "cubic-bezier(0.23, 1, 0.32, 1)"),
        })
        continue
      }
      if (!delta) continue
      // Neighbours are already on screen, so they shift from A to B.
      row.animate([{ transform: `translateY(${delta}px)` }, { transform: "none" }], {
        duration: duration("--siui-duration-normal", "220ms"),
        easing: token("--siui-ease-in-out", "cubic-bezier(0.645, 0.045, 0.355, 1)"),
      })
    }
  }, [drag, order])

  function settleRows(focus: HTMLButtonElement, lifted: HTMLElement | null = null) {
    const rows = Array.from(list.current!.children) as HTMLElement[]
    const before = new Map(rows.map((row) => {
      const { top, height } = row.getBoundingClientRect()
      return [row, top + height / 2]
    }))
    rows.forEach((row) => row.getAnimations().forEach((animation) => animation.cancel()))
    settling.current = { before, lifted, focus }
  }

  function move(from: number, to: number) {
    const next = [...order]
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    setOrder(next)
    setAnnouncement(`${item.title} moved to position ${to + 1} of ${next.length}.`)
  }

  function moveBy(from: number, offset: number, focus: HTMLButtonElement) {
    const to = from + offset
    if (activeDrag.current || to < 0 || to >= order.length) return
    settleRows(focus)
    move(from, to)
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>, from: number) {
    if (event.button !== 0 || !event.isPrimary || activeDrag.current) return
    const rows = Array.from(list.current!.children) as HTMLElement[]
    rows.forEach((row) => row.getAnimations().forEach((animation) => animation.cancel()))
    const listTop = list.current!.getBoundingClientRect().top
    const slots = rows.map((row) => {
      const { top, height } = row.getBoundingClientRect()
      return { top: top - listTop, height }
    })
    const top = slots[from].top
    const gap = slots[1].top - slots[0].top - slots[0].height
    const offset = event.clientY - listTop - top
    const next = { pointer: event.pointerId, from, to: from, top, offset, gap, slots }
    event.currentTarget.focus({ preventScroll: true })
    event.currentTarget.setPointerCapture(event.pointerId)
    activeDrag.current = next
    setDrag(next)
  }

  function trackDrag(event: PointerEvent<HTMLButtonElement>) {
    const current = activeDrag.current
    if (!current || current.pointer !== event.pointerId) return
    const next = project(current, event.clientY - list.current!.getBoundingClientRect().top)
    activeDrag.current = next
    setDrag(next)
  }

  function finishDrag(handle: HTMLButtonElement, pointer: number, clientY?: number) {
    const current = activeDrag.current
    if (!current || current.pointer !== pointer) return
    const destination = clientY === undefined
      ? current.from
      : project(current, clientY - list.current!.getBoundingClientRect().top).to

    activeDrag.current = null
    settleRows(handle, list.current!.children[current.from] as HTMLElement)
    setDrag(null)
    if (destination !== current.from) move(current.from, destination)
    if (handle.hasPointerCapture(pointer)) handle.releasePointerCapture(pointer)
  }

  const dropHeight = drag ? drag.slots[drag.from].height : 0
  const dropTop = drag
    ? drag.slots[drag.to].top + (drag.to > drag.from ? drag.slots[drag.to].height - dropHeight : 0)
    : 0

  return (
    <section className="siui-doc-panel" aria-labelledby="motion-list-reorder">
      <h2 id="motion-list-reorder">Manual list reorder</h2>
      <p id="motion-list-reorder-help">Drag a handle to change the filing order, use the arrow buttons, or press Up or Down on a focused handle.</p>
      <ol
        ref={list}
        aria-label="Filing order"
        data-reordering={drag ? "" : undefined}
        className={`${styles.list} relative mt-4 grid gap-2`}
        style={{ "--drop-top": `${dropTop}px`, "--drop-height": `${dropHeight}px` } as CSSProperties}
      >
        {order.map((item, index) => (
          <li
            key={item.id}
            data-dragged={drag?.from === index ? "" : undefined}
            className="relative grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-lg border border-border bg-background p-1 text-sm"
            style={{ "--row-shift": `${rowShift(index, drag)}px` } as CSSProperties}
          >
            <Button
              type="button"
              variant="ghost"
              className="size-11 touch-none cursor-grab active:cursor-grabbing"
              aria-label={`Reorder ${item.title}`}
              aria-describedby="motion-list-reorder-help"
              onPointerDown={(event) => startDrag(event, index)}
              onPointerMove={trackDrag}
              onPointerUp={(event) => finishDrag(event.currentTarget, event.pointerId, event.clientY)}
              onPointerCancel={(event) => finishDrag(event.currentTarget, event.pointerId)}
              onLostPointerCapture={(event) => finishDrag(event.currentTarget, event.pointerId)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && activeDrag.current) {
                  event.preventDefault()
                  finishDrag(event.currentTarget, activeDrag.current.pointer)
                }
                if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                  event.preventDefault()
                  moveBy(index, event.key === "ArrowUp" ? -1 : 1, event.currentTarget)
                }
              }}
            >
              <GripVertical aria-hidden="true" />
            </Button>
            <span className="wrap-anywhere" data-order-title>{item.title}</span>
            <div className="flex">
              <Button type="button" variant="ghost" className="size-11 aria-disabled:text-muted-foreground" aria-label={`Move ${item.title} up`} aria-disabled={index === 0 || undefined} onClick={(event) => moveBy(index, -1, event.currentTarget)}>
                <ArrowUp aria-hidden="true" />
              </Button>
              <Button type="button" variant="ghost" className="size-11 aria-disabled:text-muted-foreground" aria-label={`Move ${item.title} down`} aria-disabled={index === order.length - 1 || undefined} onClick={(event) => moveBy(index, 1, event.currentTarget)}>
                <ArrowDown aria-hidden="true" />
              </Button>
            </div>
          </li>
        ))}
      </ol>
      <p role="status" aria-atomic="true" className="sr-only">{announcement}</p>
    </section>
  )
}
