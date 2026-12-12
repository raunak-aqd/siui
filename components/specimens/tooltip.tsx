"use client"

import { useId, useState } from "react"
import { Bookmark } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export default function TooltipSpecimen() {
  const titleId = useId()
  const [bookmarked, setBookmarked] = useState(false)

  function toggleBookmark() {
    setBookmarked((saved) => !saved)
  }

  return (
    <article
      aria-labelledby={titleId}
      className="w-full max-w-sm rounded-lg border border-border bg-card text-card-foreground shadow-sm"
    >
      <div className="flex items-start justify-between gap-4 border-b border-border p-5">
        <div>
          <p className="text-xs font-medium text-primary">Reading room</p>
          <h3 id={titleId} className="mt-1 font-serif text-2xl leading-tight tracking-tight">
            Field notes
          </h3>
        </div>
        <TooltipProvider delayDuration={250}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-11 text-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground motion-reduce:transition-none motion-reduce:active:translate-y-0!"
                aria-label="Bookmark field notes"
                aria-pressed={bookmarked}
                aria-keyshortcuts="Shift+B"
                onClick={toggleBookmark}
                onKeyDown={(event) => {
                  if (
                    event.key.toLowerCase() === "b" &&
                    event.shiftKey &&
                    !event.altKey &&
                    !event.ctrlKey &&
                    !event.metaKey &&
                    !event.repeat &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault()
                    toggleBookmark()
                  }
                }}
              >
                <Bookmark
                  aria-hidden="true"
                  className={bookmarked ? "fill-current" : undefined}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent
              sideOffset={8}
              aria-label="Shortcut: Shift plus B"
              className="pe-1.5! ps-3! motion-reduce:animate-none!"
            >
              <span>Bookmark</span>
              <KbdGroup dir="ltr" className="gap-0.5">
                <Kbd>Shift</Kbd>
                <Kbd>B</Kbd>
              </KbdGroup>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <p role="status" className="px-5 py-3 text-sm text-muted-foreground">
        {bookmarked ? "Bookmark saved" : "No bookmark saved"}
      </p>
    </article>
  )
}
