"use client"

import * as React from "react"
import { cn } from "cn"
import { Checkbox as CheckboxPrimitive } from "radix-ui"
import { CheckIcon, MinusIcon } from "@/lib/icons"

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input transition-[background-color,color] duration-(--siui-duration-normal) ease-siui motion-reduce:transition-none outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:data-unchecked:border-input after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-primary dark:data-checked:bg-primary",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        forceMount
        aria-hidden="true"
        data-slot="checkbox-indicator"
        className="group/indicator pointer-events-none grid place-items-center text-current *:col-start-1 *:row-start-1 *:size-3.5 *:transition-[opacity,scale] *:duration-(--siui-duration-normal) *:ease-siui motion-reduce:*:transition-none"
      >
        <CheckIcon data-slot="checkbox-check-icon" className="scale-75 opacity-0 group-data-checked/indicator:scale-100 group-data-checked/indicator:opacity-100" />
        <MinusIcon data-slot="checkbox-mixed-icon" className="scale-75 opacity-0 group-data-[state=indeterminate]/indicator:scale-100 group-data-[state=indeterminate]/indicator:opacity-100" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
