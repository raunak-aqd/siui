"use client"

import { useEffect, useId, useState } from "react"

import "@/components/motion/shimmer-text.css"
import { Button } from "@/components/ui/button"
import { Skeleton, SkeletonReveal } from "@/components/ui/skeleton"
import { CircleCheck, Clock3, Download, FileText } from "@/lib/icons"

import styles from "./skeleton.module.css"

const exhibits = [
  { id: "A-01", title: "Executed supply agreement", detail: "Contract · 14 pages" },
  { id: "A-02", title: "Notice of missed delivery milestones", detail: "Correspondence · 3 pages" },
  { id: "A-03", title: "Warehouse inspection report", detail: "Expert evidence · 8 pages" },
]

const downloadHref = `data:text/plain;charset=utf-8,${encodeURIComponent(
  exhibits.map(({ id, title, detail }) => `${id}  ${title}  (${detail})`).join("\n"),
)}`

const loadingMessage = "Loading exhibit index…"
const readyMessage = `${exhibits.length} exhibits ready for review`
const actionClassName = "h-auto min-h-9 max-w-full whitespace-normal px-3 py-1.5"
const fileTileClassName = "size-[36px] rounded-lg"
const downloadLabel = <><Download aria-hidden="true" /><span>Download index</span></>

function ExhibitText({ pending, text, className }: { pending: boolean; text: string; className: string }) {
  return (
    <div className={`relative w-fit max-w-full leading-5 ${className}`}>
      <p className={pending ? "invisible" : undefined}><bdi>{text}</bdi></p>
      {pending && (
        <Skeleton className={`absolute inset-0 ${styles.textLines}`} />
      )}
    </div>
  )
}

function ExhibitIndex({ pending }: { pending: boolean }) {
  return (
    <>
      <ul aria-label="Exhibits" className="divide-y divide-border">
        {exhibits.map(({ id, title, detail }) => (
          <li key={id} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-[12px] py-3">
            {pending ? (
              <Skeleton className={fileTileClassName} />
            ) : (
              <span className={`grid place-items-center bg-muted text-muted-foreground ${fileTileClassName}`}>
                <FileText aria-hidden="true" className="size-[16px]" />
              </span>
            )}
            <div className="min-w-0 space-y-0.5">
              <ExhibitText pending={pending} text={title} className="text-sm font-medium" />
              <ExhibitText pending={pending} text={`${id} · ${detail}`} className="text-xs text-muted-foreground" />
            </div>
          </li>
        ))}
      </ul>
      <div className="border-t border-border py-3">
        <div className="relative inline-grid max-w-full grid-cols-[minmax(0,1fr)] align-top">
          <Button asChild variant="outline" className={`${actionClassName} ${pending ? "invisible" : ""}`}>
            {pending ? (
              <span>{downloadLabel}</span>
            ) : (
              <a href={downloadHref} download="ARB-2418-exhibit-index.txt">
                {downloadLabel}
              </a>
            )}
          </Button>
          {pending && <Skeleton className="absolute inset-0 rounded-lg" />}
        </div>
      </div>
    </>
  )
}

export default function SkeletonSpecimen() {
  const headingId = useId()
  const indexId = useId()
  const [phase, setPhase] = useState<"initial" | "loading" | "ready">("initial")
  const pending = phase === "loading"
  const StatusIcon = pending ? Clock3 : CircleCheck

  useEffect(() => {
    if (!pending) return

    // Simulate a request long enough to inspect the pending state in the guide.
    const timer = window.setTimeout(() => setPhase("ready"), 1200)
    return () => window.clearTimeout(timer)
  }, [pending])

  return (
    <div className="mx-auto max-w-3xl rounded-xl border border-border bg-background text-foreground">
      <header className="flex flex-wrap items-end justify-between gap-3 rounded-t-xl border-b border-border bg-muted/35 px-[16px] py-4 sm:p-5">
        <div className="min-w-0">
          <p className="mb-1 flex flex-wrap items-baseline gap-x-2 text-xs text-muted-foreground">
            <bdi className="font-mono font-medium">ARB-2418</bdi>
            <span>Marin Logistics arbitration</span>
          </p>
          <h3 id={headingId} className="text-lg font-semibold tracking-tight">Exhibit index</h3>
        </div>
        <Button
          type="button"
          className={`${actionClassName} focus-visible:border-transparent`}
          aria-controls={indexId}
          aria-disabled={pending || undefined}
          onClick={() => { if (!pending) setPhase("loading") }}
        >
          Reload index
        </Button>
      </header>

      <section id={indexId} aria-labelledby={headingId} aria-busy={pending} className="px-[16px] sm:px-5">
        <SkeletonReveal pending={pending} placeholder={<ExhibitIndex pending />}>
          <ExhibitIndex pending={false} />
        </SkeletonReveal>
      </section>

      <div className="grid rounded-b-xl border-t border-border bg-muted/35 px-[16px] py-3 text-sm text-muted-foreground sm:px-5">
        {/* Size the footer for both messages at the current text size and width. */}
        <span aria-hidden="true" className="invisible col-start-1 row-start-1 ps-6"><bdi>{loadingMessage}</bdi></span>
        <span aria-hidden="true" className="invisible col-start-1 row-start-1 ps-6"><bdi>{readyMessage}</bdi></span>
        <p role="status" className="col-start-1 row-start-1">
          <span key={phase} className={`flex items-start gap-2 ${phase === "initial" ? "" : styles.arrive}`}>
            <StatusIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span data-siui-shimmer-text={pending ? "" : undefined}><bdi>{pending ? loadingMessage : readyMessage}</bdi></span>
          </span>
        </p>
      </div>
    </div>
  )
}
