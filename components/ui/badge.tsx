import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

// Adapted from shadcn Radix Nova Badge. Affect UI inspired the compact shape and tonal statuses.
const statusLinkClassName = "[a]:underline [a]:underline-offset-2"

const badgeVariants = cva(
  "group/badge inline-flex min-h-5 min-w-0 w-fit max-w-full items-start gap-1 border border-transparent py-px text-start text-xs font-medium whitespace-normal wrap-anywhere focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:[a]:transition-colors motion-safe:[a]:duration-(--siui-duration-normal) motion-safe:[a]:ease-siui-out motion-reduce:transition-none has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 aria-invalid:border-destructive [&>svg]:pointer-events-none [&>svg]:mt-0.5 [&>svg]:size-3! [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-accent text-accent-foreground [a]:hover:bg-muted",
        gold: "border-(--siui-action-border) bg-(--siui-action-background) text-(--siui-action-foreground) [a]:hover:bg-(--siui-action-hover)",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 text-destructive dark:bg-destructive/20 [a]:hover:bg-destructive/20",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-foreground underline-offset-4 hover:underline",
        neutral: ["bg-(--siui-badge-neutral-background) text-(--siui-badge-neutral-foreground)", statusLinkClassName],
        info: ["bg-(--siui-badge-info-background) text-(--siui-badge-info-foreground)", statusLinkClassName],
        success: ["bg-(--siui-badge-success-background) text-(--siui-badge-success-foreground)", statusLinkClassName],
        warning: ["bg-(--siui-badge-warning-background) text-(--siui-badge-warning-foreground)", statusLinkClassName],
        danger: ["bg-(--siui-badge-danger-background) text-(--siui-badge-danger-foreground)", statusLinkClassName],
      },
      shape: {
        clean: "rounded-sm px-1.5",
        classic: "rounded-4xl px-2",
      },
    },
    defaultVariants: {
      variant: "default",
      shape: "classic",
    },
  }
)

function Badge({
  className,
  variant = "default",
  shape,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant, shape }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
