"use client"

import { useLayoutEffect, useRef, type CSSProperties } from "react"

import styles from "./number-roll.module.css"

type NumberRollProps = {
  /** The current count. Rendered in place on the server and on first paint. */
  value: number
  /**
   * The largest value this slot is expected to show. Its formatted width is reserved,
   * so adding or removing a digit column never moves neighbouring content.
   */
  maxValue?: number
  locales?: Intl.LocalesArgument
  format?: Intl.NumberFormatOptions
  className?: string
}

type Glyph = { key: string; char: string; digit: number | null }

// Strings that rely on bidi reordering or use non-ASCII digits swap in place instead of rolling.
const NEEDS_PLAIN_SWAP = /[؜‎‏‪-‮⁦-⁩\p{Script=Arabic}\p{Script=Hebrew}]|(?![0-9])\p{Nd}/u

/** Splits a formatted number into glyphs keyed by their position from the end. */
function toGlyphs(text: string): Glyph[] | null {
  if (NEEDS_PLAIN_SWAP.test(text)) return null
  const chars = Array.from(text)
  return chars.map((char, index) => {
    const digit = char >= "0" && char <= "9" ? Number(char) : null
    return { key: `${digit === null ? "s" : "d"}${chars.length - index}`, char, digit }
  })
}

function milliseconds(value: string) {
  const amount = Number.parseFloat(value)
  if (!Number.isFinite(amount)) return 0
  return value.trim().endsWith("ms") ? amount : amount * 1000
}

const CELLS = 21
const position = (cells: number) => `translateY(calc(${cells} * -100% / ${CELLS}))`

/**
 * Rolls each ASCII digit like an odometer when a user action changes a count.
 * Separators, signs and symbols stay still. Screen readers get only the final value.
 * A new leading digit fades in as it rolls; a dropped one leaves at once inside the reserved width.
 * Values formatted with non-ASCII digits or bidi marks swap in place without rolling.
 */
export function NumberRoll({ value, maxValue, locales, format, className }: NumberRollProps) {
  const formatter = new Intl.NumberFormat(locales, format)
  const text = formatter.format(value)
  const reserve = maxValue === undefined ? undefined : formatter.format(maxValue)
  const glyphs = toGlyphs(text)

  const root = useRef<HTMLSpanElement>(null)
  const strips = useRef(new Map<string, HTMLSpanElement>())
  const rolls = useRef(new Map<string, { animation: Animation; digit: number }>())
  const previous = useRef<{ value: number; digits: Map<string, number> } | null>(null)

  useLayoutEffect(() => {
    const before = previous.current
    const digits = new Map<string, number>()
    for (const glyph of glyphs ?? []) if (glyph.digit !== null) digits.set(glyph.key, glyph.digit)
    previous.current = { value, digits }

    for (const [key, roll] of rolls.current) {
      if (!digits.has(key)) roll.animation.cancel()
    }
    if (!before || before.value === value || !root.current) return

    const tokens = getComputedStyle(root.current)
    const duration = milliseconds(tokens.getPropertyValue("--number-roll-duration"))
    const easing = tokens.getPropertyValue("--number-roll-easing").trim() || "ease-in-out"
    const fadeEasing = tokens.getPropertyValue("--number-roll-fade-easing").trim() || "ease-out"
    const up = value > before.value

    for (const [key, digit] of digits) {
      const strip = strips.current.get(key)
      const column = strip?.parentElement
      if (!strip || !column) continue
      const running = rolls.current.get(key)
      const was = before.digits.get(key)
      const entering = was === undefined
      if (running?.digit === digit || (!running && was === digit)) continue
      if (duration <= 0) {
        running?.animation.cancel()
        continue
      }

      // Retarget from the frame on screen, then travel in the direction of the change.
      let from: number
      if (running) {
        const style = getComputedStyle(strip)
        const cell = Number.parseFloat(style.height) / CELLS || 1
        from = -new DOMMatrixReadOnly(style.transform).m42 / cell
        running.animation.cancel()
      } else {
        from = entering ? digit + (up ? -1 : 1) : was
      }
      from = ((from % 10) + 10) % 10
      let to = digit
      if (up && to < from) to += 10
      if (!up && to > from) from += 10
      if (from === to) continue

      strip.dataset.rolling = ""
      const animation = strip.animate([{ transform: position(from) }, { transform: position(to) }], { duration, easing })
      const settle = () => {
        if (rolls.current.get(key)?.animation !== animation) return
        rolls.current.delete(key)
        delete strip.dataset.rolling
      }
      animation.addEventListener("finish", settle)
      animation.addEventListener("cancel", settle)
      rolls.current.set(key, { animation, digit })
      if (entering) column.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: fadeEasing })
    }
  })

  useLayoutEffect(() => {
    const active = rolls.current
    return () => active.forEach(({ animation }) => animation.cancel())
  }, [])

  return (
    <span ref={root} className={className ? `${styles.root} ${className}` : styles.root} data-slot="number-roll">
      <span className={styles.value}>{text}</span>
      <span aria-hidden="true" className={styles.visual} data-reserve={reserve} dir={glyphs ? "ltr" : undefined}>
        <span className={styles.digits}>
          {glyphs ? (
            glyphs.map(({ key, char, digit }) =>
              digit === null ? (
                <span key={key} className={styles.static} data-char={char} />
              ) : (
                <span key={key} className={styles.column}>
                  <span
                    ref={(node) => {
                      if (!node) return
                      strips.current.set(key, node)
                      return () => {
                        if (strips.current.get(key) === node) strips.current.delete(key)
                      }
                    }}
                    className={styles.strip}
                    data-digit={digit}
                    style={{ "--number-roll-digit": digit } as CSSProperties}
                  />
                </span>
              ),
            )
          ) : (
            <span className={styles.static} data-char={text} />
          )}
        </span>
      </span>
    </span>
  )
}
