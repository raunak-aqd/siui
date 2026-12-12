"use client"

import { useId, useState } from "react"

import { IconTransition } from "@/components/motion/icon-transition"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { FileText, Pin } from "@/lib/icons"

import styles from "./separator.module.css"

const queueStatus = {
  unpinned: "This matter is in the standard review queue.",
  pinned: "Pinned to the top of your review queue.",
}

export default function SeparatorSpecimen() {
  const titleId = useId()
  const [pinned, setPinned] = useState<boolean | null>(null)

  return (
    <section
      aria-labelledby={titleId}
      className="@container mx-auto min-w-0 max-w-xl rounded-xl border border-border bg-background text-start text-foreground"
    >
      <header className="p-4 @sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
            <FileText aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-xs text-muted-foreground"><bdi dir="ltr">MAT-2026-041</bdi></p>
            <h3 id={titleId} className="mt-1 font-display text-xl leading-tight @sm:text-2xl">
              <bdi>Northline distribution agreement</bdi>
            </h3>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-3 rounded-lg bg-muted p-3 @sm:gap-5 @sm:p-4">
          <dl>
            <dt className="text-xs text-muted-foreground">Review owner</dt>
            <dd className="mt-1 text-sm font-medium"><bdi>Rana Al-Mansoori</bdi></dd>
          </dl>
          <Separator orientation="vertical" />
          <dl>
            <dt className="text-xs text-muted-foreground">Signature deadline</dt>
            <dd className="mt-1 text-sm font-medium">
              <time dateTime="2026-12-18"><bdi>18 Dec 2026</bdi></time>
            </dd>
          </dl>
        </div>
      </header>

      <Separator decorative={false} />

      <div className="grid items-center gap-3 p-4 @sm:grid-cols-[minmax(0,1fr)_auto] @sm:gap-5 @sm:px-6">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold">Review queue</h4>
          <p role="status" className="mt-1 grid grid-cols-[minmax(0,1fr)] text-sm leading-snug text-muted-foreground">
            {/* Let both messages size the shared slot, including when either wraps. */}
            {Object.values(queueStatus).map((message) => (
              <span key={message} aria-hidden="true" className="invisible col-start-1 row-start-1"><bdi>{message}</bdi></span>
            ))}
            <span
              key={String(pinned)}
              className={`col-start-1 row-start-1 ${pinned === null ? "" : styles.feedback}`}
            >
              <bdi>{pinned ? queueStatus.pinned : queueStatus.unpinned}</bdi>
            </span>
          </p>
        </div>
        <Button
          type="button"
          aria-pressed={pinned === true}
          onClick={() => setPinned((current) => !current)}
          className="h-auto min-h-11 justify-self-start whitespace-normal px-3 py-2.5 text-start focus-visible:border-transparent"
        >
          <IconTransition active={pinned === true} inactiveIcon={<Pin />} activeIcon={<Pin weight="fill" />} />
          <span>Pin matter</span>
        </Button>
      </div>
    </section>
  )
}
