"use client"

import * as React from "react"
import { cn } from "cn"
import { Dialog as DialogPrimitive } from "radix-ui"

import { Button } from "@/components/ui/button"
import { useInertOverlayBackground } from "@/components/ui/overlay-inert"
import { XIcon } from "@/lib/icons"

/** Restore focus when Presence keeps the same surface mounted across a reopen. */
function useRetainedOverlayFocus(
  onFocus: React.FocusEventHandler<HTMLDivElement> | undefined,
  onAnimationStart: React.AnimationEventHandler<HTMLDivElement> | undefined,
  restoreFocus?: (surface: HTMLDivElement) => void,
  onInteractOutside?: React.ComponentProps<typeof DialogPrimitive.Content>["onInteractOutside"],
) {
  const opener = React.useRef<Element>(null)
  const lastFocused = React.useRef<{ surface: HTMLDivElement; target: HTMLElement }>(null)

  return {
    onFocus(event: React.FocusEvent<HTMLDivElement>) {
      const { currentTarget: surface, relatedTarget, target } = event
      if (surface.contains(target)) {
        if (lastFocused.current?.surface !== surface) opener.current = null
        if (relatedTarget?.getAttribute("aria-controls") === surface.id) opener.current = relatedTarget
        lastFocused.current = { surface, target }
      }
      onFocus?.(event)
    },
    onInteractOutside(event: Parameters<NonNullable<typeof onInteractOutside>>[0]) {
      onInteractOutside?.(event)
      const surface = lastFocused.current?.surface
      if (surface?.dataset.state !== "closed" || !(event.target instanceof Node)) return

      // A trigger that reopens this retained surface is still its focus-return target.
      const label = surface.getAttribute("aria-labelledby")
      const trigger = opener.current ?? (label ? surface.ownerDocument.getElementById(label) : null)
      if (trigger?.contains(event.target)) event.preventDefault()
    },
    onAnimationStart(event: React.AnimationEvent<HTMLDivElement>) {
      onAnimationStart?.(event)
      const surface = event.currentTarget
      if (
        event.defaultPrevented ||
        event.target !== surface ||
        event.animationName !== "siui-overlay-enter" ||
        surface.dataset.state !== "open" ||
        lastFocused.current?.surface !== surface
      ) return

      const { ownerDocument } = surface
      const active = ownerDocument.activeElement
      if (active !== ownerDocument.body && active?.getAttribute("aria-controls") !== surface.id) return

      const { target } = lastFocused.current
      if (surface.contains(target)) target.focus({ preventScroll: true })
      if (!surface.contains(ownerDocument.activeElement)) {
        if (restoreFocus) restoreFocus(surface)
        else surface.focus({ preventScroll: true })
      }
    },
  }
}

const DialogModalContext = React.createContext(true)

function Dialog({
  modal = true,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return (
    <DialogModalContext value={modal}>
      <DialogPrimitive.Root data-slot="dialog" modal={modal} {...props} />
    </DialogModalContext>
  )
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-foreground/10 dark:bg-background/40 supports-backdrop-filter:backdrop-blur-xs",
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  onFocus,
  onAnimationStart,
  onInteractOutside,
  onOpenAutoFocus,
  ref,
  children,
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean
}) {
  const modal = React.useContext(DialogModalContext)
  const contentRef = useInertOverlayBackground(ref, modal)
  const autoFocusEventType = React.useRef<string>(null)
  const focusHandlers = useRetainedOverlayFocus(onFocus, onAnimationStart, (surface) => {
    // Reuse Radix's autofocus listener on this retained surface so a consumer
    // can still direct focus or cancel the default.
    const type = autoFocusEventType.current
    if (type && !surface.dispatchEvent(new CustomEvent(type, { cancelable: true }))) return
    if (surface.contains(surface.ownerDocument.activeElement)) return

    const candidates = surface.querySelectorAll<HTMLElement>(
      'button, input, select, textarea, summary, [contenteditable], [tabindex]:not(a)',
    )
    for (const candidate of candidates) {
      if (candidate.tabIndex < 0 || candidate.matches(":disabled")) continue
      candidate.focus({ preventScroll: true })
      if (surface.ownerDocument.activeElement === candidate) return
    }
    surface.focus({ preventScroll: true })
  }, onInteractOutside)

  return (
    <DialogPortal>
      <DialogOverlay data-overlay-backdrop="" />
      <DialogPrimitive.Content
        ref={contentRef}
        data-slot="dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-popover p-4 text-sm text-popover-foreground ring-1 ring-foreground/10 outline-none sm:max-w-sm",
          className
        )}
        {...focusHandlers}
        onOpenAutoFocus={(event) => {
          autoFocusEventType.current = event.type
          onOpenAutoFocus?.(event)
        }}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close data-slot="dialog-close" asChild>
            <Button
              variant="ghost"
              className="absolute top-2 end-2"
              size="icon-sm"
            >
              <XIcon
              />
              <span className="sr-only">Close</span>
            </Button>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 p-4 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close asChild>
          <Button variant="outline">Close</Button>
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "text-base leading-none font-medium",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  useRetainedOverlayFocus,
}
