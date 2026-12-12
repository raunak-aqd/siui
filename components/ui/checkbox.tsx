"use client"

import * as React from "react"
import { cn } from "cn"
import { Checkbox as CheckboxPrimitive } from "radix-ui"
import { CheckIcon, MinusIcon } from "@/lib/icons"
import styles from "./checkbox.module.css"

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  const checkMaskId = React.useId()

  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input transition-[background-color,color] duration-(--siui-duration-normal) ease-siui motion-reduce:transition-none outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:data-unchecked:border-input after:absolute after:inset-[min(0px,calc(50%-20px))] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-primary dark:data-checked:bg-primary",
        styles.root,
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        forceMount
        aria-hidden="true"
        data-slot="checkbox-indicator"
        className={cn(styles.indicator, "pointer-events-none grid place-items-center text-current *:col-start-1 *:row-start-1 *:size-3.5")}
      >
        <CheckIcon
          data-slot="checkbox-check-icon"
          className={styles.check}
          weight="regular"
          style={{ "--checkbox-check-mask": `url("#${checkMaskId}")` } as React.CSSProperties}
        >
          <defs>
            <mask id={checkMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="256" height="256">
              {/* The Phosphor Regular Check centerline, padded to reveal its antialiased edge. */}
              <path
                className={styles.draw}
                d="M40 144 96 200 224 72"
                pathLength="1"
                fill="none"
                stroke="white"
                strokeWidth="32"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </mask>
          </defs>
        </CheckIcon>
        <MinusIcon data-slot="checkbox-mixed-icon" className={styles.mixed} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
