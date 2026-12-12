"use client"

import { useId, useState } from "react"
import { CircleCheck, Clock3, Download, FileText, Pin, PinOff } from "@/lib/icons"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import styles from "./context-menu.module.css"

const reviewStates = ["Needs review", "Follow-up required", "Reviewed"] as const
type ReviewState = (typeof reviewStates)[number]

const evidence = [
  { id: "EX-014", title: "Site inspection report", pages: 8 },
  { id: "EX-015", title: "Repair correspondence", pages: 12 },
] as const

function EvidenceRow({
  record,
  hint,
  announce,
}: {
  record: (typeof evidence)[number]
  hint: string
  announce: (message: string) => void
}) {
  const titleId = useId()
  const statusId = useId()
  const [pinned, setPinned] = useState(false)
  const [review, setReview] = useState<ReviewState>("Needs review")

  return (
    <li>
      <ContextMenu modal={false}>
        <ContextMenuTrigger
          asChild
          tabIndex={0}
          aria-labelledby={titleId}
          aria-describedby={`${statusId} ${hint}`}
          aria-haspopup="menu"
          aria-keyshortcuts="Shift+F10 ContextMenu"
          className="grid cursor-context-menu grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-4 py-3 hover:bg-muted focus-visible:-outline-offset-2 data-open:bg-accent sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:px-5"
        >
          <div role="group">
            <span className="grid size-9 place-items-center rounded-md border border-border bg-card text-foreground">
              <FileText aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0">
              <p id={titleId} className="text-sm font-medium">{record.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                <bdi className="font-mono">{record.id}</bdi> · <bdi>PDF</bdi> · {record.pages} pages
              </p>
            </div>
            <div id={statusId} className="col-start-2 grid gap-1 text-xs leading-snug sm:col-start-3 sm:justify-items-end sm:text-end">
              <div className="grid w-fit rounded-sm bg-muted px-2 py-1 font-medium">
                {reviewStates.map((state) => {
                  const Icon = state === "Reviewed" ? CircleCheck : Clock3
                  return (
                    <span
                      key={state}
                      aria-hidden={state !== review}
                      className={`col-start-1 row-start-1 flex items-center gap-1.5 ${styles.status}`}
                    >
                      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
                      {state}
                    </span>
                  )
                })}
              </div>
              <div className="grid text-muted-foreground">
                {[false, true].map((inBundle) => {
                  const Icon = inBundle ? Pin : PinOff
                  return (
                    <span
                      key={String(inBundle)}
                      aria-hidden={inBundle !== pinned}
                      className={`col-start-1 row-start-1 flex items-center gap-1.5 sm:justify-end ${styles.status}`}
                    >
                      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
                      {inBundle ? "In hearing bundle" : "Outside hearing bundle"}
                    </span>
                  )
                })}
              </div>
            </div>
          </div>
        </ContextMenuTrigger>

        <ContextMenuContent
          aria-label={`Actions for ${record.title}`}
          collisionPadding={12}
          className="w-52 text-start"
        >
          <ContextMenuLabel className="px-2.5">{record.title}</ContextMenuLabel>
          <ContextMenuGroup>
            <ContextMenuCheckboxItem
              checked={pinned}
              className="ps-2.5"
              onSelect={(event) => event.preventDefault()}
              onCheckedChange={(checked) => {
                setPinned(checked)
                announce(checked ? `${record.title} added to hearing bundle.` : `${record.title} removed from hearing bundle.`)
              }}
            >
              <Pin aria-hidden="true" />
              Pin to bundle
            </ContextMenuCheckboxItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuRadioGroup
            aria-label="Review status"
            value={review}
            onValueChange={(value) => {
              const next = reviewStates.find((state) => state === value)
              if (!next || next === review) return
              setReview(next)
              announce(`${record.title}. ${next}.`)
            }}
          >
            <ContextMenuLabel className="px-2.5">Review status</ContextMenuLabel>
            {reviewStates.map((state) => (
              <ContextMenuRadioItem key={state} value={state} className="ps-2.5">
                {state}
              </ContextMenuRadioItem>
            ))}
          </ContextMenuRadioGroup>
          <ContextMenuSeparator />
          <ContextMenuItem disabled className="px-2.5 data-disabled:text-muted-foreground data-disabled:opacity-100">
            <Download aria-hidden="true" />
            <span>
              Download original
              <span className="block text-xs">Custodian access required</span>
            </span>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </li>
  )
}

export default function ContextMenuSpecimen() {
  const hintId = useId()
  const [announcement, setAnnouncement] = useState("")

  return (
    <div className="mx-auto max-w-xl rounded-xl border border-border bg-background text-start text-foreground">
      <header className="px-4 py-4 sm:px-5">
        <p className="flex flex-wrap items-baseline gap-x-2 text-xs text-muted-foreground">
          <bdi className="font-mono">MTR-0248</bdi>
          <span>Northbank lease dispute</span>
        </p>
        <h3 className="mt-1 font-display text-xl">Hearing evidence</h3>
      </header>
      <ul className="divide-y divide-border border-y border-border">
        {evidence.map((record) => (
          <EvidenceRow key={record.id} record={record} hint={hintId} announce={setAnnouncement} />
        ))}
      </ul>
      <p id={hintId} className="px-4 py-3 text-xs leading-relaxed text-muted-foreground sm:px-5">
        Right-click or long-press a row for actions. From a focused row, press{" "}
        <kbd className="rounded-sm border border-border bg-muted px-1 py-0.5 text-foreground"><bdi>Shift+F10</bdi></kbd>.
      </p>
      <p role="status" className="sr-only">{announcement}</p>
    </div>
  )
}
