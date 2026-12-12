import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

// A pointer press scales the Button to 0.97 over the press tier. Keyboard
// activation (:focus-visible) keeps the fill without scaling, and reduced
// motion drops the scale. Link Buttons keep the fill only.
const pressScale =
  "motion-safe:active:not-focus-visible:not-disabled:not-aria-disabled:not-aria-busy:scale-97"

// Every Button size is under 40px tall, so a centered ::after extends the hit
// area to at least 40 x 40 without changing layout. Controls that touch their
// neighbours (groups, toolbars, input groups, calendar days) turn it off.
// Attachment action clusters keep the block-axis extension only, so Retry and
// Remove never overlap.
const hitArea =
  "after:absolute after:inset-[min(0px,calc(50%-20px))] in-data-[slot=button-group]:after:hidden in-data-[slot=input-group]:after:hidden in-data-[slot=calendar]:after:hidden in-data-[slot=toggle-group]:after:hidden in-[[role=toolbar]]:after:hidden in-data-[slot=attachment-actions]:after:inset-x-0"

const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap outline-none select-none",
    // Fill and color follow the control tier; scale follows the press tier.
    "transition-[background-color,color,scale] duration-[var(--siui-duration-normal),var(--siui-duration-normal),var(--siui-duration-press)] ease-siui-out motion-reduce:transition-none",
    "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    hitArea,
  ],
  {
    variants: {
      variant: {
        default: [
          "bg-[color:var(--button-action-fill,var(--siui-action-background,var(--primary)))] text-[color:var(--siui-action-foreground,var(--primary-foreground))] border-[color:var(--siui-action-border,transparent)]",
          "hover:not-disabled:not-aria-disabled:not-aria-busy:[--button-action-fill:var(--siui-action-hover,color-mix(in_oklab,var(--primary)_80%,transparent))]",
          "active:not-disabled:not-aria-disabled:not-aria-busy:[--button-action-fill:var(--siui-action-pressed,var(--primary))]",
          "disabled:opacity-[var(--siui-action-disabled-opacity,0.5)] disabled:text-[color:var(--siui-action-disabled-foreground,var(--siui-action-foreground,var(--primary-foreground)))]",
          "aria-disabled:not-aria-busy:cursor-default aria-busy:cursor-progress",
          pressScale,
        ],
        outline: [
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50 active:not-aria-disabled:not-aria-busy:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_12%)]",
          pressScale,
        ],
        secondary: [
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground active:not-aria-disabled:not-aria-busy:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_12%)]",
          pressScale,
        ],
        ghost: [
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50 active:not-aria-disabled:not-aria-busy:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_12%)]",
          pressScale,
        ],
        destructive: [
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40 active:not-aria-disabled:not-aria-busy:bg-destructive/30",
          pressScale,
        ],
        link: "text-primary underline-offset-4 hover:underline active:not-aria-disabled:not-aria-busy:text-primary/75",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
