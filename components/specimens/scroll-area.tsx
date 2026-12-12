import { useId } from "react"

import { ScrollArea } from "@/components/ui/scroll-area"
import { Clock3, FileCheck2, InfoIcon } from "@/lib/icons"

const entries = [
  ["09:12", "Filing packet opened", "Priya Shah opened the hearing bundle for the registry deadline."],
  ["09:34", "Exhibit index reconciled", "Exhibits A–F now match the revised witness statements."],
  ["10:08", "Public copy checked", "Document review cleared the public copy for filing."],
  ["10:41", "Sealed exhibits separated", "Confidential pricing schedules were moved into the sealed appendix."],
  ["11:16", "Page references verified", "Counsel’s hearing note now cites the final bundle pagination."],
  ["11:52", "Filing packet approved", "Lead counsel approved version 4 for release to the registry."],
] as const

export default function ScrollAreaSpecimen() {
  const headingId = useId()
  const helpId = useId()

  return (
    <div className="mx-auto max-w-xl rounded-xl border border-border bg-card text-card-foreground">
      <header className="flex items-start gap-3 border-b border-border p-4 sm:p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-muted">
          <FileCheck2 aria-hidden="true" weight="duotone" className="size-5" />
        </span>
        <div className="min-w-0">
          <h3 className="font-semibold" id={headingId}>Filing packet activity</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            <bdi>Aster Marine v. Northline Freight</bdi>{" "}
            <bdi className="inline-block max-w-full font-mono text-xs sm:ms-1">ARB-26-041</bdi>
          </p>
        </div>
      </header>

      <ScrollArea
        type="auto"
        role="region"
        aria-labelledby={headingId}
        aria-describedby={helpId}
        className="h-72 [&>[data-slot=scroll-area-viewport]]:overscroll-y-contain"
      >
        <p className="sr-only" id={helpId}>Use the arrow keys or Page Up and Page Down to scroll.</p>
        <div className="wrap-anywhere py-3 ps-4 pe-6 sm:ps-5 sm:pe-7">
          <ol role="list" className="divide-y divide-border">
            {entries.map(([time, title, detail]) => (
              <li className="py-3 text-sm" key={time}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <p className="font-medium">{title}</p>
                  <time className="font-mono text-xs text-muted-foreground" dateTime={time} dir="ltr">{time}</time>
                </div>
                <p className="mt-0.5 leading-relaxed text-muted-foreground"><bdi>{detail}</bdi></p>
              </li>
            ))}
          </ol>
          <div className="mt-2 flex items-start gap-2.5 rounded-lg border border-border bg-muted p-3 text-sm">
            <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <div className="min-w-0">
              <h4 className="font-medium">Registry filing instruction</h4>
              <p className="mt-1 leading-relaxed text-muted-foreground">
                <bdi>Submit the public bundle first. Lodge the sealed appendix separately.</bdi>
              </p>
            </div>
          </div>
        </div>
      </ScrollArea>

      <div className="flex items-start gap-2.5 rounded-b-xl border-t border-border bg-muted px-4 py-3 text-sm sm:px-5">
        <Clock3 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <p className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <span className="font-medium">Registry cutoff</span>
          <time className="text-muted-foreground" dateTime="2026-03-18T16:00:00+04:00">
            <bdi>18 Mar 2026 · 16:00 GST</bdi>
          </time>
        </p>
      </div>
    </div>
  )
}
