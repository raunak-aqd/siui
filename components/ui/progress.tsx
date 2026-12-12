"use client"

import * as React from "react"
import { cn } from "cn"
import { Progress as ProgressPrimitive } from "radix-ui"

// shadcn Radix Nova Progress with a max-aware fill that follows inline direction.
function Progress({
  className,
  value,
  max,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  const limit = max && max > 0 ? max : 100
  const fraction = value != null && value >= 0 && value <= limit ? value / limit : 0

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn(
        "relative flex h-1 w-full items-center overflow-x-hidden rounded-full bg-muted ring-1 ring-border ring-inset forced-colors:[forced-color-adjust:none] forced-colors:bg-[Canvas] forced-colors:ring-[CanvasText]",
        className
      )}
      max={max}
      value={value}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="h-full shrink-0 bg-[color:var(--siui-state-indicator,var(--primary))] motion-safe:transition-[inline-size] motion-safe:duration-(--siui-duration-normal) motion-safe:ease-siui-in-out motion-reduce:transition-none forced-colors:bg-[Highlight]"
        style={{ inlineSize: `${fraction * 100}%` }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress }
