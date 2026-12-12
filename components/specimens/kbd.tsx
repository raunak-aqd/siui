"use client"

import { useId, useState, type FormEvent, type KeyboardEvent } from "react"

import { Button } from "@/components/ui/button"
import { useDirection } from "@/components/ui/direction"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"
import { Check, FileText } from "@/lib/icons"

const noteFeedback = "col-start-1 row-start-1 self-center transition-opacity duration-(--siui-duration-normal) ease-siui motion-reduce:transition-none"

function SaveKeys({ className }: { className?: string }) {
  return (
    <KbdGroup dir="ltr" aria-hidden="true" className="shrink-0">
      <Kbd className={className}>Ctrl</Kbd>
      <span>+</span>
      <Kbd className={className}>Enter</Kbd>
    </KbdGroup>
  )
}

export default function KbdSpecimen() {
  const id = useId()
  const direction = useDirection()
  const [open, setOpen] = useState(false)
  const [savedNote, setSavedNote] = useState("")
  const [draft, setDraft] = useState("")

  function changeOpen(next: boolean) {
    if (next) setDraft(savedNote)
    setOpen(next)
  }

  function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft.trim()) return
    setSavedNote(draft)
    setOpen(false)
  }

  function handleShortcut(event: KeyboardEvent<HTMLFormElement>) {
    if (
      event.key === "Enter" && event.ctrlKey !== event.metaKey &&
      !event.altKey && !event.shiftKey && !event.repeat && !event.nativeEvent.isComposing
    ) {
      event.preventDefault()
      if (draft.trim()) event.currentTarget.requestSubmit()
    }
  }

  return (
    <article aria-labelledby={`${id}-title`} className="mx-auto w-full max-w-xl rounded-xl border bg-card text-card-foreground">
      <header className="flex items-start gap-3 border-b p-4 sm:px-5">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
          <FileText aria-hidden="true" className="size-4" />
        </span>
        <div className="min-w-0">
          <h3 id={`${id}-title`} className="text-sm font-semibold">Northstar Services Agreement</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            <bdi className="font-mono">COM-241</bdi> <span aria-hidden="true">·</span> Draft 4
          </p>
        </div>
      </header>

      <div className="px-4 py-5 sm:px-5">
        <p className="text-xs font-medium text-muted-foreground"><bdi dir="ltr">§ 8.2</bdi></p>
        <h4 className="mt-1 font-display text-xl tracking-tight">Renewal notice</h4>
        <blockquote className="mt-3 border-s-2 ps-3 text-sm leading-relaxed text-muted-foreground">
          <bdi>This agreement renews for successive one-year terms unless either party gives written notice at least 90 days before the current term expires.</bdi>
        </blockquote>
      </div>

      <footer className="grid gap-3 border-t px-4 py-4 sm:px-5">
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
          <span>Save from the editor with<span className="sr-only"> Control plus Enter</span></span>
          <SaveKeys />
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p role="status" className="sr-only">{savedNote ? "Review note saved" : "No review note"}</p>
          <div aria-hidden="true" className="grid min-w-0 text-sm text-muted-foreground">
            <span className={`${noteFeedback} data-[saved=true]:opacity-0`} data-saved={!!savedNote}>
              No review note
            </span>
            <span className={`${noteFeedback} flex items-center gap-1.5 text-foreground data-[saved=false]:opacity-0`} data-saved={!!savedNote}>
              <Check aria-hidden="true" className="size-4 shrink-0" /> Review note saved
            </span>
          </div>
          <Popover open={open} onOpenChange={changeOpen}>
            <PopoverTrigger asChild>
              <Button type="button" variant="outline" className="h-auto min-h-9 max-w-full whitespace-normal">Edit review note</Button>
            </PopoverTrigger>
            <PopoverContent
              dir={direction}
              align="end"
              sideOffset={8}
              collisionPadding={12}
              aria-labelledby={`${id}-editor-title`}
              aria-describedby={`${id}-keys`}
              className="w-84 max-w-(--radix-popover-content-available-width) max-h-(--radix-popover-content-available-height) overflow-auto p-4"
            >
              <h4 id={`${id}-editor-title`} className="font-semibold"><bdi>Note on § 8.2</bdi></h4>
              <form onSubmit={saveNote} onKeyDown={handleShortcut} className="grid gap-3">
                <div className="grid gap-1.5">
                  <label htmlFor={`${id}-note`} className="text-sm font-medium">Review note</label>
                  <Textarea
                    id={`${id}-note`}
                    dir="auto"
                    className="h-24 resize-none [field-sizing:fixed]"
                    placeholder="Confirm the notice deadline with the contract owner."
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    required
                  />
                </div>
                <p id={`${id}-keys`} className="text-xs leading-relaxed text-muted-foreground">
                  <bdi>In this editor, Control or Command plus Enter saves the note. Escape discards unsaved edits.</bdi>
                </p>
                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-9"
                    aria-keyshortcuts="Escape"
                    onClick={() => setOpen(false)}
                  >
                    Close <Kbd aria-hidden="true">Esc</Kbd>
                  </Button>
                  <Button
                    type="submit"
                    className="min-h-9"
                    aria-keyshortcuts="Control+Enter Meta+Enter"
                    disabled={!draft.trim()}
                  >
                    Save <SaveKeys className="bg-primary-foreground/15 text-primary-foreground" />
                  </Button>
                </div>
              </form>
            </PopoverContent>
          </Popover>
        </div>
      </footer>
    </article>
  )
}
