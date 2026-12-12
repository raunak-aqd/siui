"use client"

import { useId, useState, type ComponentProps } from "react"

import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace"
import { CircleAlert, CircleCheck, Clock3, FileCheck2, Loader2Icon } from "@/lib/icons"

import styles from "./trace.module.css"

const states = {
  complete: { Icon: CircleCheck, label: "Complete", status: undefined },
  running: { Icon: Loader2Icon, label: "In progress", status: "running" },
  failed: { Icon: CircleAlert, label: "Failed", status: "error" },
  queued: { Icon: Clock3, label: "Queued", status: "pending" },
} as const satisfies Record<string, {
  Icon: typeof CircleCheck
  label: string
  status: ComponentProps<typeof TraceLine>["status"]
}>

const staticRow = "flex min-h-11 items-center py-2 ps-[8px] pe-[8px] @min-[18rem]:pe-7"

function Step({ state, title }: { state: keyof typeof states; title: string }) {
  const { Icon, label, status } = states[state]

  return (
    <TraceLine status={status} className={`${styles.step} grid w-full flex-1 grid-cols-[auto_minmax(0,1fr)] gap-x-[8px] gap-y-0.5 @min-[18rem]:grid-cols-[auto_minmax(0,1fr)_auto]`}>
      <TraceIcon className="mt-0.5 self-start"><Icon /></TraceIcon>
      <TraceTitle className={`${styles.title} font-medium text-foreground shimmer-once shimmer-color-muted-foreground`}>
        <bdi>{title}</bdi>
      </TraceTitle>
      <TraceDescription className="col-start-2 wrap-anywhere text-xs font-medium @min-[18rem]:col-start-3">
        <bdi>{label}</bdi>
      </TraceDescription>
    </TraceLine>
  )
}

export default function TraceSpecimen() {
  const id = useId()
  const [open, setOpen] = useState(false)
  const detailId = `${id}-delivery`

  return (
    <section aria-labelledby={id} className="mx-auto min-w-0 max-w-xl rounded-xl border border-border bg-background text-foreground">
      <header className="flex items-start gap-3 rounded-t-xl border-b border-border bg-muted/40 p-3 sm:p-5">
        <span className="hidden size-9 shrink-0 place-items-center rounded-lg border border-border bg-background sm:grid">
          <FileCheck2 aria-hidden="true" weight="duotone" className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground"><bdi>Sample run snapshot</bdi></p>
          <h3 id={id} className="mt-1 font-display text-xl leading-tight sm:text-2xl"><bdi>Lease renewal notice review</bdi></h3>
          <p className="mt-1.5 text-sm text-muted-foreground"><bdi>Check a draft renewal notice against the signed lease.</bdi></p>
        </div>
      </header>

      <Trace className="@container p-[12px] sm:p-5">
        <ol role="list" aria-label="Review steps" className="min-w-0 divide-y divide-border">
          <li className={staticRow}>
            <Step state="complete" title="Opened lease and notice draft" />
          </li>
          <li className={staticRow}>
            <Step state="running" title="Comparing notice dates" />
          </li>
          <li className="py-1">
            <TraceCollapsible open={open} onOpenChange={setOpen}>
              <TraceCollapsibleTrigger aria-controls={detailId} className={`${styles.trigger} min-h-11 w-full gap-[4px] bg-muted/50 px-[8px] py-2`}>
                <Step state="failed" title="Verify delivery method" />
              </TraceCollapsibleTrigger>
              <div className={`${styles.details} mx-2 my-2 border-s border-border ps-[12px] text-xs leading-relaxed text-muted-foreground`}>
                <p>
                  <bdi>The delivery clause is unreadable in the signed lease scan.</bdi>
                </p>
                <TraceCollapsibleContent
                  forceMount
                  id={detailId}
                  role="group"
                  aria-label="Delivery verification details"
                  aria-hidden={!open}
                  inert={!open}
                  className="m-0 border-0 p-0"
                >
                  <p><bdi>Request a readable copy before preparing the checklist.</bdi></p>
                </TraceCollapsibleContent>
              </div>
            </TraceCollapsible>
          </li>
          <li className={staticRow}>
            <Step state="queued" title="Prepare review checklist" />
          </li>
        </ol>
      </Trace>
    </section>
  )
}
