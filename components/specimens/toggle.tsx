"use client"

import { useId, useState } from "react"

import { IconTransition } from "@/components/motion/icon-transition"
import { Toggle } from "@/components/ui/toggle"
import { Check, FileText, Layers3 } from "@/lib/icons"

export default function ToggleSpecimen() {
  const id = useId()
  const [showChanges, setShowChanges] = useState(false)
  const clauseStart = "Either party may decline renewal by giving written notice at least "
  const clauseEnd = " before the current term expires."
  const clauseCopy = "col-start-1 row-start-1 aria-hidden:invisible"

  return (
    <article aria-labelledby={`${id}-title`} className="mx-auto max-w-2xl rounded-xl border bg-background shadow-sm">
      <header className="flex items-start gap-3 p-4 sm:p-5">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg border bg-muted text-muted-foreground">
          <FileText aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0 space-y-1">
          <h3 id={`${id}-title`} className="font-semibold leading-snug tracking-tight">
            <bdi>Northstar services agreement</bdi>
          </h3>
          <p className="text-xs text-muted-foreground"><bdi>Counterparty draft 06 vs. legal draft 05</bdi></p>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-y bg-muted/40 px-4 py-2 sm:px-5">
        <Toggle
          variant="outline"
          pressed={showChanges}
          onPressedChange={setShowChanges}
          aria-controls={`${id}-clause`}
          className="h-auto min-h-11 max-w-full gap-2 px-3 py-2 text-start whitespace-normal focus-visible:border-transparent"
        >
          <IconTransition
            active={showChanges}
            inactiveIcon={<Layers3 focusable="false" />}
            activeIcon={<Check focusable="false" />}
          />
          <bdi>Show changes</bdi>
        </Toggle>
        <a href={`#${id}-note`} className="inline-flex min-h-11 items-center rounded-md px-2 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
          <bdi>Review note</bdi>
        </a>
      </div>

      <section aria-labelledby={`${id}-clause-title`} className="space-y-2 p-4 sm:p-5">
        <h4 id={`${id}-clause-title`} className="text-sm font-semibold"><bdi>§ 8.2 Renewal notice</bdi></h4>
        <div id={`${id}-clause`} className="grid text-sm leading-relaxed">
          <p className={clauseCopy} aria-hidden={showChanges} inert={showChanges}>
            <bdi>{clauseStart}60 days{clauseEnd}</bdi>
          </p>
          <p className={`group ${clauseCopy}`} aria-hidden={!showChanges} inert={!showChanges}>
            <bdi>
              {clauseStart}
              <del className="text-muted-foreground"><span className="sr-only">Removed: </span>30 days</del>{" "}
              <ins className="rounded-sm bg-accent text-accent-foreground underline underline-offset-2 group-aria-hidden:bg-transparent motion-safe:transition-[background-color] motion-safe:duration-(--siui-duration-normal) motion-safe:ease-siui-in-out">
                <span className="sr-only">Added: </span>60 days
              </ins>
              {clauseEnd}
            </bdi>
          </p>
        </div>
      </section>

      <aside aria-labelledby={`${id}-note`} className="space-y-1 rounded-b-xl border-t bg-muted/40 p-4 sm:px-5">
        <h4 id={`${id}-note`} tabIndex={-1} className="rounded-sm text-xs font-semibold"><bdi>Review note</bdi></h4>
        <p className="text-sm leading-relaxed text-muted-foreground"><bdi>Confirm the longer notice period with Procurement before circulating draft 06.</bdi></p>
      </aside>
    </article>
  )
}
