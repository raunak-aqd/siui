"use client"

import { useId, useState } from "react"

import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker"
import { Check, FileText } from "@/lib/icons"

import styles from "./marker.module.css"

const clauses = [
  {
    reference: "§ 8.2",
    title: "Renewal deadline",
    lead: "This agreement renews for one year unless either party gives written notice ",
    excerpt: "at least 60 days before the end of the current term",
    end: ".",
  },
  {
    reference: "§ 11.4",
    title: "Notice delivery",
    lead: "Notices of non-renewal must be sent by tracked courier to the address in Schedule 1. Notice ",
    excerpt: "takes effect when received at that address",
    end: ". A copy must also be sent to the legal contact listed in Schedule 1.",
  },
] as const

export default function MarkerSpecimen() {
  const id = useId()
  const [activeClause, setActiveClause] = useState(0)
  const current = clauses[activeClause]

  return (
    <section aria-labelledby={`${id}-matter`} className="@container mx-auto max-w-3xl">
      <header className="space-y-1">
        <p className="font-mono text-xs text-muted-foreground"><bdi>MAT-2408</bdi></p>
        <h3 id={`${id}-matter`} className="text-lg font-semibold tracking-tight">
          Northstar services renewal
        </h3>
      </header>

      <Marker asChild variant="separator" className="my-5 before:min-w-4 after:min-w-4">
        <h4>
          <MarkerContent>
            <bdi>Counsel review · <time dateTime="2026-12-12" className="whitespace-nowrap">12 December 2026</time></bdi>
          </MarkerContent>
        </h4>
      </Marker>

      <div className="grid min-w-0 gap-5 @min-[36rem]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="min-w-0 space-y-3">
          <h5 className="font-semibold">Confirm the notice deadline</h5>
          <p className="text-sm leading-relaxed text-muted-foreground">
            <bdi>The term ends 15 March 2027. Operations plans to send notice on 15 January. Check whether that leaves enough time for delivery.</bdi>
          </p>
          <ul aria-label="Cited clauses" className="space-y-2">
            {clauses.map((clause, index) => (
              <li key={clause.reference}>
                <Marker asChild className={styles.citation}>
                  <button
                    type="button"
                    aria-pressed={index === activeClause}
                    aria-controls={`${id}-excerpt`}
                    onClick={() => setActiveClause(index)}
                  >
                    <MarkerContent className="grow">
                      <bdi dir="ltr" className="font-mono text-xs">{clause.reference}</bdi>{" "}
                      <bdi>{clause.title}</bdi>
                    </MarkerContent>
                    <MarkerIcon className={styles.check}><Check weight="bold" /></MarkerIcon>
                  </button>
                </Marker>
              </li>
            ))}
          </ul>
        </div>

        <section
          id={`${id}-excerpt`}
          aria-labelledby={`${id}-draft`}
          className="min-w-0 rounded-lg border bg-background p-3 @min-[36rem]:p-4"
        >
          <Marker variant="border" className="items-start">
            <MarkerIcon className="mt-0.5"><FileText /></MarkerIcon>
            <MarkerContent id={`${id}-draft`}>
              <bdi>Services agreement · <span className="whitespace-nowrap">Draft 04</span></bdi>
            </MarkerContent>
          </Marker>
          <div className={styles.passages}>
            {clauses.map((clause, index) => (
              <div
                key={clause.reference}
                className={styles.passage}
                aria-hidden={index !== activeClause}
                inert={index !== activeClause}
              >
                <h5 className="mb-2 text-sm font-semibold">
                  <bdi dir="ltr" className="font-mono">{clause.reference}</bdi>{" "}
                  <bdi>{clause.title}</bdi>
                </h5>
                <blockquote className="border-s-2 ps-3 text-sm leading-relaxed">
                  <bdi>
                    {clause.lead}
                    <mark className="bg-accent font-medium text-accent-foreground">{clause.excerpt}</mark>
                    {clause.end}
                  </bdi>
                </blockquote>
              </div>
            ))}
          </div>
        </section>
      </div>

      <Marker role="status" className="sr-only">
        <MarkerContent>Showing <bdi dir="ltr">{current.reference}</bdi> {current.title}.</MarkerContent>
      </Marker>
    </section>
  )
}
