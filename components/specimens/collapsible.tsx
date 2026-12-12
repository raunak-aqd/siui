"use client"

import { useId, useState } from "react"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronDownIcon, FileText } from "@/lib/icons"

import styles from "./collapsible.module.css"

const records = [
  {
    title: "Executed lease",
    reference: "§ 8.2 · Renewal notice",
    detail: "Requires written notice by 15 November 2026.",
  },
  {
    title: "Landlord acknowledgment",
    reference: "Email · 11 November 2026",
    detail: "The landlord confirmed receipt of the signed renewal notice.",
  },
]

export default function CollapsibleSpecimen() {
  const id = useId()
  const [open, setOpen] = useState(false)
  const triggerId = `${id}-trigger`
  const contentId = `${id}-evidence`

  return (
    <div className="mx-auto w-full max-w-xl rounded-xl border border-border bg-background p-3 text-foreground sm:p-5">
      <header className="px-2 pt-1 pb-4">
        <bdi dir="ltr" className="font-mono text-xs text-muted-foreground">RE-0248</bdi>
        <h3 className="mt-1 font-serif text-xl wrap-anywhere">Northbank lease renewal</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          <bdi>The landlord received the signed renewal notice four days before the contractual deadline.</bdi>
        </p>
      </header>

      <Collapsible open={open} onOpenChange={setOpen} className="rounded-lg border border-border">
        <CollapsibleTrigger
          id={triggerId}
          aria-controls={contentId}
          className={`${styles.trigger} flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2.5 text-start text-sm font-medium`}
        >
          <FileText aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 wrap-anywhere">Evidence details</span>
          <ChevronDownIcon aria-hidden="true" className={`${styles.caret} size-4 shrink-0`} />
        </CollapsibleTrigger>

        {/* Keep the wrapped content available to the grid while it closes. */}
        <CollapsibleContent
          forceMount
          id={contentId}
          aria-hidden={open ? undefined : true}
          inert={!open}
          className={styles.content}
        >
          <div className={styles.reveal}>
            <div className="min-h-0 min-w-0 overflow-clip">
              <ul
                role="list"
                aria-labelledby={triggerId}
                data-siui-stagger={open ? "" : undefined}
                className="divide-y divide-border px-3 pb-1"
              >
                {records.map(({ title, reference, detail }) => (
                  <li key={title} className="py-3 text-sm wrap-anywhere">
                    <div className="font-medium">{title}</div>
                    <bdi dir="ltr" className="font-mono text-xs text-muted-foreground">{reference}</bdi>
                    <p className="mt-1 leading-relaxed text-muted-foreground"><bdi>{detail}</bdi></p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}
