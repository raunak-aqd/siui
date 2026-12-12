"use client"

import { cn } from "cn"
import * as ResizablePrimitive from "react-resizable-panels"

import styles from "./resizable.module.css"

// shadcn Radix Nova Resizable with SIUI separator feedback.
function ResizablePanelGroup({
  className,
  ...props
}: ResizablePrimitive.GroupProps) {
  return (
    <ResizablePrimitive.Group
      data-slot="resizable-panel-group"
      className={cn(
        "flex h-full w-full aria-[orientation=vertical]:flex-col",
        className
      )}
      {...props}
    />
  )
}

function ResizablePanel({ ...props }: ResizablePrimitive.PanelProps) {
  return <ResizablePrimitive.Panel data-slot="resizable-panel" {...props} />
}

function ResizableHandle({
  withHandle,
  className,
  ...props
}: ResizablePrimitive.SeparatorProps & {
  withHandle?: boolean
}) {
  return (
    <ResizablePrimitive.Separator
      data-slot="resizable-handle"
      className={cn(
        "relative flex w-px items-center justify-center aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full",
        styles.handle,
        className
      )}
      {...props}
    >
      {withHandle && <div aria-hidden="true" className={styles.grip} />}
    </ResizablePrimitive.Separator>
  )
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup }
