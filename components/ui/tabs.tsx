"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Tabs as TabsPrimitive } from "radix-ui"

import styles from "./tabs.module.css"

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-horizontal:flex-col",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "group/tabs-list inline-flex w-fit items-center justify-center rounded-lg p-[3px] text-muted-foreground group-data-horizontal/tabs:h-8 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default: "bg-muted",
        line: "gap-1 bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function TabsList({
  asChild,
  children,
  className,
  indicator,
  variant = "default",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants> & { indicator?: "slide" }) {
  const sliding = variant === "line" && indicator === "slide" && !asChild

  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      asChild={asChild}
      className={cn(tabsListVariants({ variant }), sliding && styles.slidingList, className)}
      {...props}
    >
      {sliding ? (
        <>
          {children}
          <TabsLineIndicator />
        </>
      ) : children}
    </TabsPrimitive.List>
  )
}

function TabsLineIndicator() {
  const indicatorRef = React.useRef<HTMLSpanElement>(null)

  React.useLayoutEffect(() => {
    const node = indicatorRef.current
    if (!node?.parentElement || typeof ResizeObserver === "undefined") return
    const indicator = node
    const list = node.parentElement

    let triggers = new Set<HTMLElement>()
    let position: { trigger: HTMLElement; direction: string; x: number; y: number; width: number } | undefined

    function place(snap = false) {
      const trigger = Array.from(triggers).find((tab) => tab.getAttribute("aria-selected") === "true")
      const rect = trigger?.getBoundingClientRect()
      if (!trigger || !rect?.width || !rect.height || list.getAttribute("aria-orientation") !== "horizontal") {
        indicator.removeAttribute("data-positioned")
        indicator.removeAttribute("data-sliding")
        position = undefined
        return
      }

      const listRect = list.getBoundingClientRect()
      const direction = getComputedStyle(list).direction
      const border = getComputedStyle(trigger)
      const left = parseFloat(border.borderLeftWidth)
      const x = rect.left + left - listRect.left - list.clientLeft + list.scrollLeft
      const y = rect.bottom - parseFloat(border.borderBottomWidth) - listRect.top - list.clientTop + list.scrollTop
      const width = rect.width - left - parseFloat(border.borderRightWidth)
      const previous = position
      if (!snap && previous?.trigger === trigger && previous.direction === direction &&
        previous.x === x && previous.y === y && previous.width === width) return

      // Animate only between committed selections in the same physical direction.
      indicator.toggleAttribute("data-sliding", !snap && !!previous &&
        previous.trigger !== trigger && previous.direction === direction)
      indicator.style.setProperty("--siui-tabs-indicator-x", `${x}px`)
      indicator.style.top = `${y}px`
      indicator.style.width = `${width}px`
      indicator.setAttribute("data-positioned", "")
      position = { trigger, direction, x, y, width }
    }

    const snap = () => place(true)
    const resize = new ResizeObserver(snap)
    resize.observe(list, { box: "border-box" })

    function observeTriggers() {
      const next = new Set(
        Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]'))
          .filter((trigger) => trigger.closest('[role="tablist"]') === list)
      )
      for (const trigger of triggers) {
        if (!next.has(trigger)) resize.unobserve(trigger)
      }
      for (const trigger of next) {
        if (!triggers.has(trigger)) resize.observe(trigger, { box: "border-box" })
      }
      triggers = next
    }

    // Radix owns selection, including controlled changes and manual activation.
    const mutations = new MutationObserver((records) => {
      if (records.every((record) => record.target === indicator)) return
      if (records.some((record) => record.type === "childList")) observeTriggers()
      place()
    })
    mutations.observe(list, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-selected", "aria-orientation", "dir", "class", "style"],
    })
    for (let ancestor = list.parentElement; ancestor; ancestor = ancestor.parentElement) {
      mutations.observe(ancestor, { attributeFilter: ["dir", "class", "style"] })
    }

    const fonts = list.ownerDocument.fonts
    window.addEventListener("resize", snap)
    fonts?.addEventListener("loadingdone", snap)
    observeTriggers()
    snap()

    return () => {
      mutations.disconnect()
      resize.disconnect()
      window.removeEventListener("resize", snap)
      fonts?.removeEventListener("loadingdone", snap)
    }
  }, [])

  return <span ref={indicatorRef} data-slot="tabs-indicator" className={styles.indicator} aria-hidden="true" />
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-sm font-medium whitespace-nowrap text-foreground/60 transition-[background-color,color] duration-(--siui-duration-normal) ease-siui motion-reduce:transition-none group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pe-1 has-data-[icon=inline-start]:ps-1 dark:text-muted-foreground dark:hover:text-foreground group-data-[variant=default]/tabs-list:data-active:shadow-sm group-data-[variant=line]/tabs-list:data-active:shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
        "data-active:bg-background data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity after:duration-(--siui-duration-normal) after:ease-siui motion-reduce:after:transition-none group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-end-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "flex-1 text-sm motion-safe:data-active:animate-in fade-in-75 duration-(--siui-duration-normal) ease-siui outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className
      )}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
