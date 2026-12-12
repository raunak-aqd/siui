import * as React from "react"
import { cn } from "cn"

import { TextFieldHaloStyles, textFieldClassName } from "@/components/ui/input"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <>
      <TextFieldHaloStyles />
      <textarea
        data-slot="textarea"
        className={cn(
          textFieldClassName,
          "block field-sizing-content min-h-20 max-w-full resize-y overflow-auto py-2.5 [animation-duration:250ms]!",
          className
        )}
        {...props}
      />
    </>
  )
}

export { Textarea }
