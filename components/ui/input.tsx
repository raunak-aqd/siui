import * as React from "react"
import { cn } from "cn"

const textFieldClassName = cn(
  "w-full min-w-0 rounded-md border border-input/80 bg-background px-3 text-base text-foreground placeholder:text-muted-foreground md:text-sm",
  "transition-none focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-[color:var(--siui-field-focus,var(--primary))] focus-visible:border-[color:var(--siui-field-focus,var(--primary))]",
  "motion-safe:not-data-input-group-control:focus-visible:animate-[siui-field-halo_var(--siui-duration-normal)_var(--siui-ease)] forced-colors:animate-none!",
  "aria-invalid:border-dashed aria-invalid:border-destructive disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground",
  "forced-colors:border-[ButtonText] forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:border-[Highlight] forced-colors:disabled:border-[GrayText]"
)

function TextFieldHaloStyles() {
  return (
    <style href="siui-field-halo" precedence="default">{`
      @keyframes siui-field-halo {
        0% { box-shadow: 0 0 0 0 transparent; }
        25% {
          box-shadow: 0 0 6px 3px
            color-mix(in srgb, var(--siui-field-focus, var(--primary)) 22%, transparent);
        }
        100% { box-shadow: 0 0 9px 4px transparent; }
      }
    `}</style>
  )
}

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <>
      <TextFieldHaloStyles />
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
    </>
  )
}

export { Input, TextFieldHaloStyles, textFieldClassName }
