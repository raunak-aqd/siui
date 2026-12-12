"use client"

import * as React from "react"
import { cn } from "cn"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"

import "./radio-group.css"

function RadioGroup({
  className,
  onClickCapture,
  onFocus,
  onKeyDown,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  const pendingArrow = React.useRef<{ from: HTMLElement } | null>(null)

  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn("grid w-full gap-2", className)}
      {...props}
      onKeyDown={(event) => {
        const { currentTarget, target, key } = event
        const handledByRadix = event.defaultPrevented
        onKeyDown?.(event)
        if (
          !handledByRadix ||
          !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key) ||
          !(target instanceof HTMLElement) ||
          !target.matches('[role="radio"]') ||
          target.closest('[role="radiogroup"]') !== currentTarget
        ) return

        // Radix queues roving focus in a timer. A fast keyup can clear its
        // arrow flag before that focus event, so keep intent through the queued move.
        const pending = { from: target }
        pendingArrow.current = pending
        setTimeout(() => {
          if (pendingArrow.current === pending) pendingArrow.current = null
        })
      }}
      onClickCapture={(event) => {
        const radio = event.target instanceof Element && event.target.closest('[role="radio"]')
        // A held arrow already makes Radix click the newly focused item.
        if (radio && radio.closest('[role="radiogroup"]') === event.currentTarget) {
          pendingArrow.current = null
        }
        onClickCapture?.(event)
      }}
      onFocus={(event) => {
        onFocus?.(event)
        const { currentTarget, target, relatedTarget } = event
        if (
          relatedTarget !== pendingArrow.current?.from ||
          !target.matches('[role="radio"]:not(:disabled)') ||
          target.closest('[role="radiogroup"]') !== currentTarget
        ) return

        pendingArrow.current = null
        if (!event.defaultPrevented && target.getAttribute("aria-checked") !== "true") {
          target.click()
        }
      }}
    />
  )
}

function RadioGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        "group/radio-group-item peer relative flex aspect-square size-4 shrink-0 rounded-full border border-muted-foreground bg-background after:absolute after:inset-[min(0px,calc(50%-20px))] enabled:hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring group-has-[:focus-visible]/field-label:outline-none disabled:cursor-not-allowed disabled:opacity-50 data-checked:border-muted-foreground data-checked:bg-(--siui-action-background) aria-invalid:border-destructive motion-safe:transition-[border-color] motion-safe:duration-(--siui-duration-normal) motion-safe:ease-siui-out",
        className
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="flex size-4 items-center justify-center"
      >
        <span className="absolute inset-0 m-auto size-2 rounded-full bg-(--siui-action-foreground)" />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  )
}

export { RadioGroup, RadioGroupItem }
