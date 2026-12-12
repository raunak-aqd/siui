"use client"

import { useEffect, useState, type ComponentProps, type ReactNode } from "react"
import { cn } from "cn"

import { Skeleton } from "@/components/ui/skeleton"
import { TabsContent } from "@/components/ui/tabs"

export function usePendingTabsDemo(defaultValue: string) {
  const [selection, setSelection] = useState({ value: defaultValue, pending: false })

  useEffect(() => {
    if (!selection.pending) return

    // Simulate a short request in the guide. Production hosts use their own pending state.
    const timer = window.setTimeout(() => {
      setSelection((current) => current === selection ? { ...current, pending: false } : current)
    }, 420)

    return () => window.clearTimeout(timer)
  }, [selection])

  function onValueChange(value: string) {
    setSelection((current) => current.value === value ? current : { value, pending: true })
  }

  return { tabs: { value: selection.value, onValueChange }, pendingValue: selection.pending ? selection.value : null }
}

export function TabLoadingStatus({ label }: { label?: string }) {
  return <p role="status" className="sr-only">{label && `Loading ${label}…`}</p>
}

export function TabPanelSkeleton({ className }: { className?: string }) {
  return <Skeleton className={cn("animate-none! bg-muted-foreground/15!", className)} />
}

export function PendingTabPanel({
  pendingValue, placeholder, value, className, children,
}: Pick<ComponentProps<typeof TabsContent>, "value" | "className" | "children"> & {
  pendingValue: string | null
  placeholder: ReactNode
}) {
  const pending = value === pendingValue

  return (
    <TabsContent
      value={value}
      aria-busy={pending}
      className={cn("motion-safe:data-active:animate-none!", className)}
    >
      {pending ? (
        <div aria-hidden="true">{placeholder}</div>
      ) : (
        <div className="motion-safe:animate-in fade-in-75 duration-(--siui-duration-normal) ease-siui focus-within:animate-none!">
          {children}
        </div>
      )}
    </TabsContent>
  )
}
