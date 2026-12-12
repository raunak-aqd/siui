"use client"

import { useId, useRef, useState } from "react"
import { useCommandState } from "cmdk"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Kbd } from "@/components/ui/kbd"
import { CircleCheckIcon, FileCheck2, FileText, FolderOpen, ShieldCheck } from "@/lib/icons"

import styles from "./command.module.css"

const tasks = [
  {
    title: "Review lease notice",
    keywords: ["deadline", "clause", "lease"],
    detail: "Compare the notice with the lease clause and confirm the response deadline.",
    icon: FileText,
  },
  {
    title: "Check proof of delivery",
    keywords: ["courier", "receipt", "service"],
    detail: "Verify the courier receipt against the date in the service log.",
    icon: FileCheck2,
  },
  {
    title: "Prepare exhibit index",
    keywords: ["evidence", "documents", "bundle"],
    detail: "List the signed lease, notice, and courier receipt in filing order.",
    icon: FolderOpen,
  },
]

const emptyTask = {
  title: "No task selected",
  detail: "Choose a matter action to set the next task.",
}

function SearchStatus() {
  const noMatches = useCommandState(({ search, filtered }) =>
    Boolean(search.trim()) && filtered.count === 0,
  )

  return <p role="status" className="sr-only">{noMatches ? "No matching actions." : ""}</p>
}

function MatterActions({ onSelect }: { onSelect: (task: (typeof tasks)[number]) => void }) {
  const [query, setQuery] = useState("")
  const [hasSearched, setHasSearched] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const instructions = useId()
  const exportReason = useId()

  return (
    <>
      <Command
        label="Search matter actions"
        className="h-auto rounded-none!"
        data-searched={hasSearched ? "" : undefined}
      >
        <CommandInput
          ref={input}
          aria-describedby={instructions}
          placeholder="Search actions"
          value={query}
          onValueChange={(value) => {
            setHasSearched(true)
            setQuery(value)
          }}
        />
        <CommandList label="Matter actions" className="mt-1 h-52 max-h-none">
          {query.trim() && (
            <CommandEmpty className={styles.empty}>
              {/* The inline listbox stays expanded. Cmdk skips this informational row. */}
              <div role="option" aria-disabled="true" aria-selected="false">
                <p className="font-medium">No matching actions</p>
                <p className="mt-1 text-muted-foreground"><bdi>Try another term or clear the search.</bdi></p>
              </div>
            </CommandEmpty>
          )}
          <CommandGroup>
            {tasks.map((task) => {
              const { title, keywords, icon: Icon } = task
              return (
                <CommandItem
                  key={title}
                  value={title}
                  keywords={keywords}
                  className={`min-h-11 active:bg-primary active:text-primary-foreground ${styles.option}`}
                  onSelect={() => {
                    onSelect(task)
                    input.current?.focus({ preventScroll: true })
                  }}
                >
                  <Icon aria-hidden="true" />
                  <span className="min-w-0 wrap-break-word">{title}</span>
                </CommandItem>
              )
            })}
            <CommandItem
              value="Export filing bundle"
              keywords={["download", "package", "filing"]}
              disabled
              aria-label="Export filing bundle"
              aria-describedby={exportReason}
              className={`min-h-11 ${styles.option}`}
            >
              <ShieldCheck aria-hidden="true" />
              <div className="min-w-0 wrap-break-word">
                <span>Export filing bundle</span>
                <p id={exportReason} className="text-xs">Counsel sign-off required</p>
              </div>
            </CommandItem>
          </CommandGroup>
        </CommandList>
        <SearchStatus />
      </Command>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-border px-2 py-1.5">
        <div aria-hidden="true" className="flex flex-wrap items-center gap-x-2 gap-y-1 ps-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> Move</span>
          <span className="inline-flex items-center gap-1"><Kbd>Enter</Kbd> Set task</span>
        </div>
        <p id={instructions} className="sr-only">Use Up and Down to move through actions. Press Enter to set the next task.</p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="ms-auto h-7 px-2 text-xs"
          onClick={() => {
            setQuery("")
            input.current?.focus({ preventScroll: true })
          }}
        >
          Clear search
        </Button>
      </div>
    </>
  )
}

function NextTask({ selected }: { selected: typeof emptyTask }) {
  const nextTask = useId()

  return (
    <section aria-labelledby={nextTask} className="min-w-0 rounded-xl border border-border bg-muted/50 px-3 py-3.5">
      <h4 id={nextTask} className="mb-3 text-sm font-semibold">Next task</h4>
      <div className="grid">
        {/* Inactive copies reserve the largest wrapped task in this grid cell. */}
        {[emptyTask, ...tasks].map(({ title, detail }) => (
          <div
            key={title}
            data-current={title === selected.title ? "" : undefined}
            aria-hidden={title !== selected.title}
            className={`col-start-1 row-start-1 flex min-w-0 items-start gap-2.5 ${styles.task}`}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-background">
              {title === emptyTask.title ? (
                <FileCheck2 aria-hidden="true" weight="duotone" className="size-4" />
              ) : (
                <CircleCheckIcon aria-hidden="true" weight="duotone" className="size-4" />
              )}
            </span>
            <div className="min-w-0 wrap-break-word">
              <p className="text-sm leading-snug font-medium">{title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground"><bdi>{detail}</bdi></p>
            </div>
          </div>
        ))}
      </div>
      <p role="status" className="sr-only">{selected !== emptyTask && `Next task set to ${selected.title}.`}</p>
    </section>
  )
}

export default function CommandSpecimen() {
  const [selected, setSelected] = useState(emptyTask)
  const [open, setOpen] = useState(false)

  return (
    <div className="@container mx-auto w-full max-w-3xl">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <p className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <bdi className="font-mono">MAT-0247</bdi>
            <span aria-hidden="true" className="size-1 rounded-full bg-current" />
            Lease dispute
          </p>
          <h3 className="text-lg leading-snug font-semibold tracking-tight sm:text-xl">Harbor Point retail lease</h3>
        </div>
        <Button type="button" variant="outline" size="sm" aria-haspopup="dialog" onClick={() => setOpen(true)}>
          Open palette
        </Button>
      </header>
      <div className="grid min-w-0 items-start gap-3 @2xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0 rounded-xl border border-border bg-popover text-popover-foreground">
          <h4 className="px-3 pt-3 pb-1 text-sm font-semibold">Matter actions</h4>
          <MatterActions onSelect={setSelected} />
        </div>

        <NextTask selected={selected} />
      </div>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Harbor Point matter actions"
        description="Search available actions and set the next task for this matter."
        className="top-1/2 max-h-[calc(100dvh-2rem)] -translate-y-1/2 gap-0 overflow-y-auto"
        showCloseButton
      >
        <h3 className="mx-3 me-11 pt-3 pb-1 text-sm font-semibold">Matter actions</h3>
        <MatterActions onSelect={setSelected} />
        <div className="p-2 pt-0">
          <NextTask selected={selected} />
        </div>
      </CommandDialog>
    </div>
  )
}
