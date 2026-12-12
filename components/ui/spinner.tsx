import { cn } from "cn"
import { Loader2Icon } from "@/lib/icons"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <Loader2Icon
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn(
        "size-4 motion-safe:animate-spin motion-safe:[animation-timing-function:cubic-bezier(0.35,0.3,0.65,0.7)]",
        className
      )}
      {...props}
    />
  )
}

export { Spinner }
