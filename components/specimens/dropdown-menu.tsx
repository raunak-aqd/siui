"use client"

import { useId, useState } from "react"
import { Check, CircleCheck, Clock3, Download, Ellipsis, Pin, PinOff } from "@/lib/icons"

import { IconTransition } from "@/components/motion/icon-transition"
import { Button } from "@/components/ui/button"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const itemClass = "min-h-9 gap-2.5 px-2.5"

export default function DropdownMenuSpecimen() {
  const contextLabel = useId()
  const [pinned, setPinned] = useState(false)
  const [reviewed, setReviewed] = useState(false)
  const [feedback, setFeedback] = useState("")
  const PinIcon = pinned ? PinOff : Pin

  return (
    <div className="mx-auto max-w-xl rounded-xl border border-border bg-background text-start text-foreground">
      <div className="flex flex-wrap items-start justify-between gap-4 p-4 sm:p-6">
        <div className="min-w-0">
          <p className="font-mono text-xs text-muted-foreground">
            <bdi>MTR-0248</bdi>
          </p>
          <h3 className="mt-2 text-balance font-display text-2xl font-medium leading-tight">
            Northbank lease renewal
          </h3>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-foreground">
              <IconTransition
                active={reviewed}
                inactiveIcon={<Clock3 weight="duotone" />}
                activeIcon={<CircleCheck weight="duotone" />}
              />
              {reviewed ? "Reviewed" : "In review"}
            </span>
            {pinned && (
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <Pin aria-hidden="true" className="size-3" />
                Pinned
              </span>
            )}
          </div>
        </div>

        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="ms-auto h-auto min-h-9 max-w-full gap-2 whitespace-normal">
              <Ellipsis aria-hidden="true" />
              Matter actions
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={6}
            collisionPadding={12}
            className="w-56 max-w-[calc(100vw-1.5rem)] p-1.5 text-start shadow-popover"
          >
            <DropdownMenuLabel className="px-2.5">Northbank lease renewal</DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem
                className={itemClass}
                onSelect={() => {
                  setPinned(!pinned)
                  setFeedback(pinned ? "Matter unpinned." : "Matter pinned.")
                }}
              >
                <PinIcon aria-hidden="true" />
                {pinned ? "Unpin matter" : "Pin matter"}
              </DropdownMenuItem>
              <DropdownMenuItem className={itemClass} disabled>
                <Download aria-hidden="true" />
                Export matter
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className={itemClass}>
                More actions
              </DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent
                  collisionPadding={12}
                  className="min-w-40 p-1.5 text-start shadow-popover"
                >
                  <DropdownMenuItem
                    className={itemClass}
                    onSelect={() => {
                      setReviewed(!reviewed)
                      setFeedback(reviewed ? "Matter returned to review." : "Matter marked as reviewed.")
                    }}
                  >
                    <Check aria-hidden="true" />
                    {reviewed ? "Return to review" : "Mark as reviewed"}
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <section aria-labelledby={contextLabel} className="grid gap-2 border-t border-border px-4 py-3 sm:px-6">
        <h3 id={contextLabel} className="text-sm font-medium">Context menu example</h3>
        <ContextMenu>
          <ContextMenuTrigger
            tabIndex={0}
            aria-label="Matter context actions"
            className="block rounded-md border border-dashed border-input px-3 py-2 text-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            onKeyDown={(event) => {
              if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return
              event.preventDefault()
              const trigger = event.currentTarget
              const { left, width, bottom } = trigger.getBoundingClientRect()
              trigger.dispatchEvent(new MouseEvent("contextmenu", {
                bubbles: true,
                cancelable: true,
                clientX: left + width / 2,
                clientY: bottom,
                button: 2,
              }))
            }}
          >
            Right-click here or press <kbd>Shift+F10</kbd>.
          </ContextMenuTrigger>
          <ContextMenuContent aria-label="Matter context actions" collisionPadding={12}>
            <ContextMenuGroup>
              <ContextMenuItem
                className={itemClass}
                onSelect={() => {
                  setPinned(!pinned)
                  setFeedback(pinned ? "Matter unpinned." : "Matter pinned.")
                }}
              >
                {pinned ? "Unpin from context menu" : "Pin from context menu"}
              </ContextMenuItem>
            </ContextMenuGroup>
            <ContextMenuSub>
              <ContextMenuSubTrigger className={itemClass}>Review options</ContextMenuSubTrigger>
              <ContextMenuPortal>
                <ContextMenuSubContent collisionPadding={12}>
                  <ContextMenuItem
                    className={itemClass}
                    onSelect={() => {
                      setReviewed(!reviewed)
                      setFeedback(reviewed ? "Matter returned to review." : "Matter marked as reviewed.")
                    }}
                  >
                    {reviewed ? "Return to pending review" : "Mark reviewed"}
                  </ContextMenuItem>
                </ContextMenuSubContent>
              </ContextMenuPortal>
            </ContextMenuSub>
          </ContextMenuContent>
        </ContextMenu>
      </section>

      <p role="status" className="min-h-10 border-t border-border px-4 py-2.5 text-sm text-muted-foreground sm:px-6">
        {feedback}
      </p>
    </div>
  )
}
