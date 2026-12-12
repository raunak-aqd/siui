"use client"

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "@/components/ui/attachment"
import { NumberRoll } from "@/components/motion/number-roll"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"
import { CircleAlert, Download, FileText, MinusIcon, X } from "@/lib/icons"

type UploadState = "uploading" | "processing" | "error" | "done"
type ItemState = UploadState | "removed"

type Exhibit = {
  id: string
  label: string
  name: string
  type: string
  size: string
  added: string
  excerpt: string
  initial: UploadState
  failure?: string
}

const exhibits: Exhibit[] = [
  {
    id: "ex-12",
    label: "Exhibit 12",
    name: "Exhibit 12 – Master services agreement (executed).pdf",
    type: "PDF",
    size: "2.4 MB",
    added: "Added by Priya Shah, 9 Dec",
    excerpt: "Clause 14.2: Either party may terminate on 30 days’ written notice where the other party materially breaches the service levels in Schedule 3.",
    initial: "done",
  },
  {
    id: "ex-13",
    label: "Exhibit 13",
    name: "Exhibit 13 – Email, A. Okafor to R. Lindqvist, 3 Mar 2026.eml",
    type: "EML",
    size: "186 KB",
    added: "Added by Marcus Chen, 10 Dec",
    excerpt: "“We will not be able to meet the 72-hour dispatch window for the Bay 4 consignments until the new contract year.”",
    initial: "done",
  },
  {
    id: "ex-14",
    label: "Exhibit 14",
    name: "Exhibit 14 – Deposition transcript of Dana Whitlock (redacted).pdf",
    type: "PDF",
    size: "5.1 MB",
    added: "Added by Priya Shah, 11 Dec",
    excerpt: "Q. Were the dispatch delays reported to Meridian’s operations team? A. Every week, in the Monday logistics call.",
    initial: "error",
    failure: "Upload stopped at 41%. Connection to the matter vault was lost.",
  },
  {
    id: "ex-15",
    label: "Exhibit 15",
    name: "Exhibit 15 – Damages schedule, Q1–Q3 2026.xlsx",
    type: "XLSX",
    size: "412 KB",
    added: "Added by Marcus Chen, 12 Dec",
    excerpt: "Totals by quarter for late-dispatch credits and replacement carrier costs.",
    initial: "processing",
  },
]

const uploadSteps = [58, 73, 88, 100]
const stepMs = 260
const processingMs = 900

// Size the status region with the longest message the specimen can announce.
const longestAnnouncement = "Exhibit 14 removed from the filing bundle. Use Undo on its row to restore it."

function announcementFor(label: string, event: "removed" | "restored" | "retrying" | "attached") {
  switch (event) {
    case "removed":
      return `${label} removed from the filing bundle. Use Undo on its row to restore it.`
    case "restored":
      return `${label} restored to the filing bundle.`
    case "retrying":
      return `Retrying the ${label} upload.`
    case "attached":
      return `${label} uploaded, scanned, and attached.`
  }
}

/**
 * Overlays every expected variant in one grid cell so the largest one sizes the slot.
 * Inactive variants are hidden, inert, and out of the accessibility tree.
 * `transition-none` keeps `visibility` from inheriting the global reduced-motion
 * transition, so a newly active control is focusable in the same commit.
 */
function Reserved({
  active,
  variants,
  itemClassName = "items-center justify-end",
}: {
  active: string
  variants: Record<string, ReactNode>
  itemClassName?: string
}) {
  return (
    <span className="grid transition-none">
      {Object.entries(variants).map(([key, node]) => (
        <span
          key={key}
          data-variant={key}
          data-active={key === active}
          aria-hidden={key === active ? undefined : true}
          inert={key !== active}
          className={`col-start-1 row-start-1 flex min-w-0 gap-1 transition-none data-[active=false]:invisible ${itemClassName}`}
        >
          {node}
        </span>
      ))}
    </span>
  )
}

const entranceClassName =
  "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-(--siui-duration-normal) motion-safe:ease-siui"

// The mock exhibits have no original files, so Download saves a plain-text excerpt and says so.
function excerptHref(exhibit: Exhibit) {
  const text = `Text excerpt of ${exhibit.name}\nNot the original ${exhibit.type} file. SIUI specimen content.\n\n${exhibit.excerpt}\n`
  return `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`
}

export default function AttachmentSpecimen() {
  const [states, setStates] = useState<Record<string, ItemState>>(() =>
    Object.fromEntries(exhibits.map((exhibit) => [exhibit.id, exhibit.initial])),
  )
  const [progress, setProgress] = useState<Record<string, number>>({ "ex-14": 41 })
  // Entrances play only after a user-initiated change, never on first paint.
  const [changed, setChanged] = useState<Record<string, boolean>>({})
  const [announcement, setAnnouncement] = useState("")
  const statesRef = useRef(states)
  const previousState = useRef<Record<string, ItemState>>({})
  const timers = useRef<number[]>([])
  // Each retry gets a run number so timers from a cancelled run never touch a later one.
  const runs = useRef<Record<string, number>>({})
  const pendingFocus = useRef<string>(null)
  const controls = useRef(new Map<string, HTMLElement>())

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), [])

  useLayoutEffect(() => {
    statesRef.current = states
    const key = pendingFocus.current
    if (!key) return
    pendingFocus.current = null
    controls.current.get(key)?.focus()
  })

  function register(key: string) {
    return (node: HTMLElement | null) => {
      if (node) controls.current.set(key, node)
      else controls.current.delete(key)
    }
  }

  function transition(id: string, next: ItemState) {
    previousState.current[id] = statesRef.current[id]
    statesRef.current = { ...statesRef.current, [id]: next }
    setStates(statesRef.current)
    setChanged((current) => (current[id] ? current : { ...current, [id]: true }))
  }

  function remove(exhibit: Exhibit) {
    runs.current[exhibit.id] = (runs.current[exhibit.id] ?? 0) + 1
    transition(exhibit.id, "removed")
    pendingFocus.current = `${exhibit.id}:undo`
    setAnnouncement(announcementFor(exhibit.label, "removed"))
  }

  function undo(exhibit: Exhibit) {
    const previous = previousState.current[exhibit.id] ?? exhibit.initial
    // Removing a running retry cancels it, so the row returns to its failed upload.
    const interrupted = exhibit.initial === "error" && (previous === "uploading" || previous === "processing")
    transition(exhibit.id, interrupted ? "error" : previous)
    pendingFocus.current = `${exhibit.id}:remove`
    setAnnouncement(announcementFor(exhibit.label, "restored"))
  }

  function retry(exhibit: Exhibit) {
    const run = (runs.current[exhibit.id] ?? 0) + 1
    runs.current[exhibit.id] = run
    const at = (delay: number, expected: ItemState, step: () => void) => {
      timers.current.push(window.setTimeout(() => {
        if (runs.current[exhibit.id] === run && statesRef.current[exhibit.id] === expected) step()
      }, delay))
    }

    setProgress((current) => ({ ...current, [exhibit.id]: 41 }))
    transition(exhibit.id, "uploading")
    // Retry leaves the row while the upload runs; Remove stays in place as the next control.
    pendingFocus.current = `${exhibit.id}:remove`
    setAnnouncement(announcementFor(exhibit.label, "retrying"))

    uploadSteps.forEach((value, index) => {
      at(stepMs * (index + 1), "uploading", () => setProgress((current) => ({ ...current, [exhibit.id]: value })))
    })
    const uploaded = stepMs * (uploadSteps.length + 1)
    at(uploaded, "uploading", () => transition(exhibit.id, "processing"))
    at(uploaded + processingMs, "processing", () => {
      transition(exhibit.id, "done")
      setAnnouncement(announcementFor(exhibit.label, "attached"))
    })
  }

  const attached = exhibits.filter((exhibit) => states[exhibit.id] === "done").length
  const included = exhibits.filter((exhibit) => states[exhibit.id] !== "removed").length

  return (
    <div className="mx-auto w-full max-w-2xl text-start">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <h3 id="bundle-heading" className="font-semibold">Evidence for filing</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            <bdi>Hartwell v. Meridian Logistics · <bdi className="font-mono text-xs">MAT-2041</bdi> · Due 18 Dec</bdi>
          </p>
        </div>
        <p data-slot="bundle-count" className="text-sm text-muted-foreground tabular-nums">
          <bdi>
            <NumberRoll value={attached} maxValue={exhibits.length} /> of{" "}
            <NumberRoll value={included} maxValue={exhibits.length} /> attached
          </bdi>
        </p>
      </div>

      <ul aria-labelledby="bundle-heading" className="mt-4 grid gap-2">
        {exhibits.map((exhibit) => {
          const state = states[exhibit.id]
          const removed = state === "removed"
          const busy = state === "uploading" || state === "processing"
          const animate = Boolean(changed[exhibit.id])
          const percent = progress[exhibit.id] ?? 0
          const descriptions: Record<ItemState, string> = {
            done: `${exhibit.type} · ${exhibit.size} · ${exhibit.added}`,
            uploading: `Uploading · ${percent}% of ${exhibit.size}`,
            processing: "Processing · Checking privilege markers and OCR",
            error: `Upload failed. ${exhibit.failure ?? "Retry to attach it."}`,
            removed: "Removed from the bundle. Undo restores it in place.",
          }
          const possible: ItemState[] = exhibit.initial === "error"
            ? ["error", "uploading", "processing", "done", "removed"]
            : [exhibit.initial, "removed"]
          const MediaIcon = state === "error" ? CircleAlert : removed ? MinusIcon : FileText

          return (
            <li key={exhibit.id} data-exhibit={exhibit.id}>
              <Dialog>
                <Attachment
                  state={removed ? "idle" : state}
                  className="w-full min-w-0"
                  aria-busy={busy || undefined}
                >
                  <AttachmentMedia>
                    <span key={state} data-slot="attachment-glyph" className={`flex ${animate ? entranceClassName : ""}`}>
                      {busy ? (
                        <Spinner role="presentation" aria-label={undefined} aria-hidden="true" />
                      ) : (
                        <MediaIcon weight={state === "error" ? "duotone" : "regular"} aria-hidden="true" />
                      )}
                    </span>
                  </AttachmentMedia>
                  <AttachmentContent>
                    <AttachmentTitle
                      data-removed={removed || undefined}
                      className="whitespace-normal wrap-break-word data-removed:text-muted-foreground data-removed:line-through"
                    >
                      <bdi>{exhibit.name}</bdi>
                    </AttachmentTitle>
                    <AttachmentDescription className="whitespace-normal">
                      <Reserved
                        active={state}
                        itemClassName="items-start justify-start text-pretty"
                        variants={Object.fromEntries(possible.map((key) => [
                          key,
                          <span key={key} data-slot="attachment-status" className={animate && key === state ? entranceClassName : undefined}>
                            <bdi>{descriptions[key]}</bdi>
                          </span>,
                        ]))}
                      />
                    </AttachmentDescription>
                  </AttachmentContent>
                  {state === "done" && (
                    <DialogTrigger asChild>
                      <AttachmentTrigger aria-label={`Preview ${exhibit.name}`} />
                    </DialogTrigger>
                  )}
                  <AttachmentActions>
                    <Reserved
                      active={removed ? "removed" : "present"}
                      variants={{
                        present: (
                          <>
                            <Reserved
                              active={state === "error" ? "retry" : state === "done" ? "download" : "none"}
                              variants={{
                                ...(exhibit.initial === "error" ? {
                                  retry: (
                                    <Button variant="outline" size="xs" aria-label={`Retry upload of ${exhibit.name}`} onClick={() => retry(exhibit)}>
                                      Retry
                                    </Button>
                                  ),
                                } : {}),
                                download: (
                                  <AttachmentAction asChild>
                                    <a
                                      href={excerptHref(exhibit)}
                                      download={`${exhibit.label} excerpt.txt`}
                                      aria-label={`Download text excerpt of ${exhibit.name}`}
                                      title="Download text excerpt (.txt)"
                                    >
                                      <Download aria-hidden="true" />
                                    </a>
                                  </AttachmentAction>
                                ),
                                none: null,
                              }}
                            />
                            <AttachmentAction
                              ref={register(`${exhibit.id}:remove`)}
                              aria-label={`Remove ${exhibit.name}`}
                              onClick={() => remove(exhibit)}
                            >
                              <X aria-hidden="true" />
                            </AttachmentAction>
                          </>
                        ),
                        removed: (
                          <Button
                            ref={register(`${exhibit.id}:undo`)}
                            variant="outline"
                            size="xs"
                            aria-label={`Undo removal of ${exhibit.name}`}
                            onClick={() => undo(exhibit)}
                          >
                            Undo
                          </Button>
                        ),
                      }}
                    />
                  </AttachmentActions>
                </Attachment>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="pe-8 leading-snug">
                      <bdi>{exhibit.name}</bdi>
                    </DialogTitle>
                    <DialogDescription dir="auto">
                      {exhibit.type} · {exhibit.size} · {exhibit.added}
                    </DialogDescription>
                  </DialogHeader>
                  <figure className="grid gap-1.5">
                    <figcaption className="text-xs font-medium text-muted-foreground">Excerpt</figcaption>
                    <blockquote dir="auto" className="rounded-lg border bg-muted/50 p-3 text-sm leading-relaxed">
                      {exhibit.excerpt}
                    </blockquote>
                  </figure>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Close preview</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </li>
          )
        })}
      </ul>

      <div className="mt-3 grid text-sm text-muted-foreground">
        <span aria-hidden="true" className="invisible col-start-1 row-start-1 ps-5.5"><bdi>{longestAnnouncement}</bdi></span>
        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-slot="bundle-status"
          className="col-start-1 row-start-1"
        >
          {announcement && (
            <span key={announcement} className={`flex items-start gap-1.5 ${entranceClassName}`}>
              <FileText weight="duotone" aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <bdi>{announcement}</bdi>
            </span>
          )}
        </p>
      </div>
    </div>
  )
}
