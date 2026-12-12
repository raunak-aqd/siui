"use client"

import { useState, type ReactNode } from "react"
import { cn } from "cn"

import styles from "./skeleton.module.css"

// Adapted from the public shadcn Radix Nova Skeleton. SIUI adds the shared
// viewport-aligned sweep and SkeletonReveal, a loaded crossfade informed by
// https://transitions.dev/transitions/skeleton-loader-and-reveal/.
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

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/**
 * Swaps a placeholder for loaded content in place. While `pending`, the
 * placeholder holds the content's footprint. On arrival the content renders
 * in flow immediately and fades in from a slight blur. The same placeholder
 * element stays in the same box and fades out, so its sweep keeps running. Pending
 * again mid-reveal restores the placeholder at once. Reduced motion swaps
 * without a crossfade.
 */
function SkeletonReveal({
  pending,
  placeholder,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "placeholder"> & {
  pending: boolean
  placeholder: ReactNode
}) {
  const [previous, setPrevious] = useState(pending)
  const [revealing, setRevealing] = useState(false)

  if (pending !== previous) {
    setPrevious(pending)
    setRevealing(!pending && !prefersReducedMotion())
  }

  return (
    <div
      data-slot="skeleton-reveal"
      data-state={pending ? "pending" : revealing ? "revealing" : "settled"}
      className={cn(styles.reveal, className)}
      {...props}
    >
      {(pending || revealing) && (
        <div
          key="placeholder"
          data-slot="skeleton-reveal-placeholder"
          aria-hidden="true"
          inert
          className={pending ? undefined : styles.exit}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) setRevealing(false)
          }}
        >
          {placeholder}
        </div>
      )}
      {!pending && (
        <div
          key="content"
          data-slot="skeleton-reveal-content"
          className={revealing ? styles.enter : undefined}
        >
          {children}
        </div>
      )}
    </div>
  )
}

export { Skeleton, SkeletonReveal }
