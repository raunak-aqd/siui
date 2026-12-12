"use client"

import * as React from "react"
import { cn } from "cn"
import { Tooltip as TooltipPrimitive } from "radix-ui"

// The first tooltip waits 400 ms and animates. Within the provider's skip
// window a follow-on tooltip opens as instant-open and appears without motion.
function TooltipProvider({
  delayDuration = 400,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delayDuration={delayDuration}
      {...props}
    />
  )
}

function Tooltip({
  open,
  defaultOpen = false,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  const [localOpen, setLocalOpen] = React.useState(defaultOpen)

  return (
    <TooltipPrimitive.Root
      data-slot="tooltip"
      {...props}
      open={open ?? localOpen}
      onOpenChange={(nextOpen) => {
        // Radix broadcasts the open to other tooltips before committing it.
        // A retained surface is still closed when it receives that broadcast.
        if (open === undefined) setLocalOpen(nextOpen)
        onOpenChange?.(nextOpen)
      }}
    />
  )
}

function TooltipTrigger({
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

// Radix announces each opening tooltip with this document event before the
// previous one closes.
const TOOLTIP_OPEN = "tooltip.open"

function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) ref.current = value
}

// Mark a tooltip that opened instantly, or that a follow-on tooltip replaced,
// so its exit is skipped. Radix reports "closed" without the open kind.
function watchTooltipHandoff(node: HTMLElement) {
  const sync = () => {
    if (node.dataset.state === "instant-open") node.setAttribute("data-siui-instant", "")
    else if (node.dataset.state === "delayed-open") node.removeAttribute("data-siui-instant")
  }
  const handoff = () => node.setAttribute("data-siui-instant", "")
  const observer = new MutationObserver(sync)

  sync()
  observer.observe(node, { attributes: true, attributeFilter: ["data-state"] })
  node.ownerDocument.addEventListener(TOOLTIP_OPEN, handoff)
  return () => {
    observer.disconnect()
    node.ownerDocument.removeEventListener(TOOLTIP_OPEN, handoff)
  }
}

function TooltipContent({
  className,
  sideOffset = 0,
  children,
  ref,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  const contentRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      setRef(ref, node)
      const stop = node ? watchTooltipHandoff(node) : undefined
      return () => {
        stop?.()
        setRef(ref, null)
      }
    },
    [ref]
  )

  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        ref={contentRef}
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          "z-50 inline-flex w-fit max-w-xs origin-(--radix-tooltip-content-transform-origin) items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs text-background has-data-[slot=kbd]:pe-1.5 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm",
          className
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-foreground fill-foreground" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger }
