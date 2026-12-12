"use client"

import * as React from "react"
import { cn } from "cn"
import { Switch as SwitchPrimitive } from "radix-ui"

function Switch({
  className,
  size = "default",
  tone = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "sm" | "default"
  tone?: "default" | "blue" | "ink" | "gold"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      data-tone={tone}
      className={cn(
        "peer group/switch relative inline-flex h-[calc(var(--switch-thumb-size)+4px)] w-(--switch-track-width) shrink-0 cursor-pointer rounded-[9px] data-[size=sm]:rounded-[7px]",
        "[--switch-track-width:34px] [--switch-thumb-size:16px] data-[size=sm]:[--switch-track-width:26px] data-[size=sm]:[--switch-thumb-size:12px]",
        "bg-[var(--siui-switch-off,var(--muted))] inset-ring-1 inset-ring-input/60 data-checked:bg-(--switch-on)",
        "data-[tone=default]:[--switch-on:var(--siui-action-background,#171717)] dark:data-[tone=default]:data-checked:not-aria-invalid:inset-ring-[color:var(--input,#808080)]",
        "data-[tone=blue]:[--switch-on:var(--siui-switch-blue,var(--foreground))] data-[tone=ink]:[--switch-on:var(--siui-switch-ink,var(--primary-foreground))] data-[tone=gold]:[--switch-on:var(--siui-switch-gold,var(--primary))]",
        "data-[tone=gold]:data-checked:inset-ring-[color:var(--siui-switch-gold-border,var(--input))]",
        "after:absolute after:left-1/2 after:top-1/2 after:size-11 after:-translate-x-1/2 after:-translate-y-1/2",
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-3 focus-visible:ring-ring/50 group-has-[:focus-visible]/field-label:ring-0 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        "transition-[background-color] duration-(--siui-duration-normal) ease-siui motion-reduce:transition-none",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none absolute start-[2px] top-[2px] size-(--switch-thumb-size) rounded-full bg-[var(--siui-switch-thumb,var(--background))] data-checked:start-[calc(100%-var(--switch-thumb-size)-2px)]",
          "group-data-[tone=default]/switch:data-checked:bg-[color:var(--siui-action-foreground,#FCD218)] group-data-[tone=gold]/switch:data-checked:bg-[color:var(--siui-switch-gold-thumb,var(--primary-foreground))]",
          "transition-[inset-inline-start,background-color] duration-(--siui-duration-normal) ease-siui motion-reduce:transition-none"
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
