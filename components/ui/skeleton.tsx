import { cn } from "cn"

import styles from "./skeleton.module.css"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("rounded-md", styles.skeleton, className)}
      {...props}
    />
  )
}

export { Skeleton }
