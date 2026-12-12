"use client"

import * as React from "react"
import { cn } from "cn"
import { Slider as SliderPrimitive } from "radix-ui"

// Adapted from the shadcn Radix Nova Slider.
function Slider({
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-valuetext": ariaValueText,
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root>) {
  const thumbCount = value?.length ?? defaultValue?.length ?? 1
  const accessibleProps = {
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    "aria-valuetext": ariaValueText,
  }

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "relative flex w-full touch-none items-center select-none data-horizontal:min-h-11 data-vertical:h-full data-vertical:min-h-40 data-vertical:min-w-11 data-vertical:w-auto data-vertical:flex-col",
        "cursor-pointer data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...(thumbCount === 1 ? undefined : accessibleProps)}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative grow overflow-hidden rounded-full bg-[color:var(--input)] dark:bg-[color:color-mix(in_srgb,var(--input)_84%,var(--card))] data-horizontal:h-1.5 data-horizontal:w-full data-vertical:h-full data-vertical:w-1.5 forced-colors:outline forced-colors:-outline-offset-1 forced-colors:outline-[CanvasText]"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute bg-(--siui-state-indicator) select-none data-horizontal:h-full data-vertical:w-full forced-colors:bg-[Highlight]! forced-colors:[forced-color-adjust:none]"
        />
      </SliderPrimitive.Track>
      {Array.from({ length: thumbCount }, (_, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          className={cn(
            "relative block size-4 shrink-0 rounded-full border-2 border-primary bg-primary-foreground after:absolute after:-inset-1",
            "hover:shadow-[0_0_0_4px_var(--siui-focus-halo)] focus-visible:shadow-[0_0_8px_1px_var(--siui-focus-halo)] active:shadow-[0_0_0_6px_var(--siui-focus-halo)] data-disabled:pointer-events-none",
            "transition-shadow duration-(--siui-duration-normal) ease-siui motion-reduce:transition-none forced-colors:border-[CanvasText]"
          )}
          {...(thumbCount === 1 ? accessibleProps : undefined)}
        />
      ))}
    </SliderPrimitive.Root>
  )
}

export { Slider }
