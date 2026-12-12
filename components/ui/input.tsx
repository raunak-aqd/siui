import * as React from "react"
import { cn } from "cn"

const textFieldClassName = cn(
  "w-full min-w-0 rounded-md border border-[color:var(--siui-field-border,color-mix(in_oklab,var(--input)_80%,transparent))] bg-background px-3 text-base text-foreground placeholder:text-muted-foreground md:text-sm",
  "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-[color:var(--siui-field-focus,var(--primary))] focus-visible:border-[color:var(--siui-field-focus,var(--primary))]",
  "aria-invalid:border-dashed aria-invalid:border-destructive disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground",
  "forced-colors:border-[ButtonText] forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:border-[Highlight] forced-colors:disabled:border-[GrayText]"
)

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        textFieldClassName,
        "h-10 py-2 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Input, textFieldClassName }
