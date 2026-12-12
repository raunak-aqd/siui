import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import "./alert.css"

// Adapted from shadcn Radix Nova Alert. SIUI keeps the exports, props, and
// default role="alert", and places AlertAction in the grid instead of
// absolutely so long labels and wrapped copy never overlap. The action sits
// at inline end on a wide alert and moves below the copy on a narrow one.
// Below 18rem the glyph shares the first row with the title, and the
// description and action span the full width so words keep their shape at
// 320 px with enlarged text. Action Buttons wrap rather than overflow.
// Destructive keeps its semantic role with a neutral treatment: a stronger
// border and an inline-start rule. Pass role="status" for a polite update, or
// role="note" (or another non-live role) for content present on first paint
// so it is not announced as a fresh alert. Add data-siui-reveal to an alert
// revealed after load for a short full-opacity entrance that is skipped with
// reduced motion.
const alertVariants = cva(
  "group/alert @container/alert relative grid w-full grid-cols-[minmax(0,1fr)] items-start gap-x-2.5 gap-y-0.5 rounded-lg border px-3 py-2.5 text-start text-sm has-[>svg]:grid-cols-[auto_minmax(0,1fr)] @2xs/alert:*:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg]:shrink-0 *:[svg]:text-current *:[svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "border-border bg-card text-card-foreground",
        destructive:
          "border-destructive/45 border-s-4 border-s-destructive bg-card ps-2.5 text-destructive *:data-[slot=alert-description]:text-destructive/90 *:[svg]:text-current",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      data-variant={variant ?? "default"}
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "min-w-0 font-medium wrap-break-word group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "col-span-full min-w-0 text-sm wrap-break-word text-balance text-muted-foreground @2xs/alert:col-span-1 @2xs/alert:group-has-[>svg]/alert:col-start-2 md:text-pretty [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
        className
      )}
      {...props}
    />
  )
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn(
        "col-span-full row-start-3 mt-2 flex min-w-0 max-w-full flex-wrap gap-2 justify-self-start *:data-[slot=button]:h-auto *:data-[slot=button]:min-h-7 *:data-[slot=button]:max-w-full *:data-[slot=button]:py-1 *:data-[slot=button]:text-start *:data-[slot=button]:whitespace-normal *:data-[slot=button]:wrap-anywhere @2xs/alert:col-span-1 @2xs/alert:group-has-[>svg]/alert:col-start-2 @lg/alert:row-span-2 @lg/alert:row-start-1 @lg/alert:mt-0 @lg/alert:justify-self-end @lg/alert:col-start-2 @lg/alert:group-has-[>svg]/alert:col-start-3",
        className
      )}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertAction }
