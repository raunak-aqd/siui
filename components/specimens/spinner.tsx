"use client"

import { useEffect, useId, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { CircleCheck, Clock3, FileText, SearchIcon } from "@/lib/icons"

import styles from "./spinner.module.css"

const counterparty = "Northstar Freight Services"
const searchDuration = 1800
const feedback = {
  ready: {
    title: "Ready to search",
    description: "Check the counterparty before routing the intake to counsel.",
    Icon: Clock3,
  },
  pending: {
    title: "Searching for conflicts…",
    description: `Checking records for ${counterparty}.`,
    Icon: Spinner,
  },
  complete: {
    title: "Conflict search complete",
    description: "No potential matches in active or archived records.",
    Icon: CircleCheck,
  },
}

export default function SpinnerSpecimen() {
  const headingId = useId()
  const [phase, setPhase] = useState<keyof typeof feedback>("ready")
  const timer = useRef<number | null>(null)
  const pending = phase === "pending"
  const { title, description } = feedback[phase]

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    }
  }, [])

  function runSearch() {
    if (timer.current !== null) return

    setPhase("pending")
    timer.current = window.setTimeout(() => {
      timer.current = null
      setPhase("complete")
    }, searchDuration)
  }

  return (
    <section
      aria-labelledby={headingId}
      className="mx-auto max-w-lg rounded-xl border border-border bg-background text-foreground shadow-sm"
    >
      <header className="flex items-start gap-3 border-b border-border p-4 sm:p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-muted">
          <FileText aria-hidden="true" weight="duotone" className="size-5" />
        </span>
        <div className="min-w-0">
          <h3 id={headingId} className="font-semibold">Conflict screening</h3>
          <p className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-sm text-muted-foreground">
            <span className="min-w-0"><bdi>Warehouse lease renewal</bdi></span>
            <bdi className="font-mono text-xs">INT-26-043</bdi>
          </p>
        </div>
      </header>

      <div className="grid gap-4 p-4 sm:p-5">
        <dl className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <div className="min-w-0 flex-1 basis-40">
            <dt className="text-xs text-muted-foreground">Counterparty</dt>
            <dd className="mt-0.5 font-medium"><bdi>{counterparty}</bdi></dd>
          </div>
          <div className="min-w-0 flex-1 basis-40">
            <dt className="text-xs text-muted-foreground">Search scope</dt>
            <dd className="mt-0.5 font-medium">Clients and matters, including archives</dd>
          </div>
        </dl>

        <p role="status" aria-atomic="true" className="sr-only">
          {title.replace(/…$/, "")}. {description}
        </p>
        {/* The hidden grid items reserve the space their real copy needs when it wraps. */}
        <div aria-hidden="true" className="grid rounded-lg border border-border bg-muted p-3">
          {Object.entries(feedback).map(([state, { title, description, Icon }]) => {
            const current = phase === state

            return (
              <div
                key={state}
                data-phase={state}
                data-current={current}
                className={`${styles.feedback} col-start-1 row-start-1 flex min-w-0 items-start gap-2.5 ${current ? "" : "invisible"}`}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-md border border-border bg-background">
                  {current && <Icon aria-hidden="true" className="size-5" />}
                </span>
                <div className="min-w-0 wrap-anywhere">
                  <p className="text-sm font-medium"><bdi>{title}</bdi></p>
                  <p className="mt-0.5 text-sm text-muted-foreground"><bdi>{description}</bdi></p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <footer className="flex justify-end border-t border-border p-4 sm:p-5">
        <Button
          type="button"
          aria-disabled={pending || undefined}
          aria-busy={pending || undefined}
          onClick={runSearch}
          className="h-auto min-h-11 max-w-full px-3 py-2 text-start whitespace-normal wrap-anywhere"
        >
          <SearchIcon aria-hidden="true" data-icon="inline-start" />
          <span className="min-w-0">Run conflict search</span>
        </Button>
      </footer>
    </section>
  )
}
