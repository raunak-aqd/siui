"use client"

import { useEffect, useId, useRef, useState } from "react"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Check, FileText, InfoIcon } from "@/lib/icons"

import styles from "./toggle-group.module.css"

const views = [
  { value: "draft", label: "Draft", disabled: false },
  { value: "redline", label: "Redline", disabled: false },
  { value: "signed", label: "Signed", disabled: true },
] as const

export default function ToggleGroupSpecimen() {
  const id = useId()
  const groupRef = useRef<HTMLDivElement>(null)
  const [orientation, setOrientation] = useState<"horizontal" | "vertical">("horizontal")
  const [selection, setSelection] = useState<"draft" | "redline" | null>(null)
  const view = selection ?? "draft"

  useEffect(() => {
    const group = groupRef.current
    if (!group) return

    const observer = new ResizeObserver(() => {
      setOrientation(getComputedStyle(group).flexDirection === "column" ? "vertical" : "horizontal")
    })
    observer.observe(group)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="mx-auto max-w-2xl rounded-xl border border-border bg-muted @container">
      <header className={`${styles.matter} flex items-start gap-3 border-b border-border px-3 py-4 sm:p-5`}>
        <span className="grid size-[40px] shrink-0 place-items-center rounded-lg border border-border bg-card">
          <FileText aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground"><bdi>Northstar hosting agreement</bdi></p>
          <h3 className="mt-0.5 text-base font-semibold"><bdi>Data processing addendum</bdi></h3>
          <p className="mt-1 flex flex-wrap gap-x-2 text-xs text-muted-foreground">
            <bdi className="font-mono">MAT-0248</bdi>
            <bdi>Counterparty draft 03</bdi>
          </p>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-3 sm:px-5">
        <p className="text-sm font-medium" id={`${id}-view`}>Document view</p>
        <ToggleGroup
          aria-labelledby={`${id}-view`}
          className={`${styles.viewGroup} w-full items-stretch sm:w-fit`}
          onValueChange={(value) => {
            if (value === "draft" || value === "redline") setSelection(value)
          }}
          orientation={orientation}
          ref={groupRef}
          spacing={1}
          type="single"
          value={view}
          variant="outline"
        >
          {views.map((option) => (
            <ToggleGroupItem
              aria-controls={`${id}-excerpt`}
              aria-describedby={option.disabled ? `${id}-signed` : undefined}
              className="group/view h-auto min-h-11 min-w-0 flex-1 px-[6px] py-2 whitespace-normal @min-[26rem]:min-w-24"
              disabled={option.disabled}
              key={option.value}
              value={option.value}
            >
              <Check aria-hidden="true" className="size-[12px] opacity-0 group-data-[state=on]/view:opacity-100" />
              <span className="min-w-0 wrap-anywhere"><bdi>{option.label}</bdi></span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <section
        aria-labelledby={`${id}-clause`}
        className="mx-[12px] rounded-lg border border-border bg-card px-[12px] pt-4 pb-5 sm:mx-5 sm:px-5"
        id={`${id}-excerpt`}
      >
        <p className="font-mono text-xs text-muted-foreground"><bdi>§ 8.2</bdi></p>
        <h4 className="mt-1 text-sm font-semibold" id={`${id}-clause`}><bdi>Security incident notice</bdi></h4>
        <div className="mt-2 grid" data-interacted={Boolean(selection)}>
          {views.filter(({ disabled }) => !disabled).map(({ value }) => (
            <p
              aria-hidden={view !== value}
              className={`${styles.excerpt} col-start-1 row-start-1 min-w-0 text-sm leading-relaxed`}
              key={value}
            >
              <bdi>
                The processor must notify the customer without undue delay and no later than{" "}
                {value === "redline" ? (
                  <>
                    <del className="rounded-sm bg-muted px-0.5 whitespace-nowrap"><span className="sr-only">Removed </span>24 hours</del>{" "}
                    <ins className="rounded-sm bg-accent px-0.5 whitespace-nowrap decoration-2 underline-offset-2"><span className="sr-only">Added </span>48 hours</ins>
                  </>
                ) : "48 hours"}
                {" "}after confirming a security incident affecting customer data.
              </bdi>
            </p>
          ))}
        </div>
      </section>

      <p className="flex items-start gap-2 px-3 py-3 text-xs text-muted-foreground sm:px-5" id={`${id}-signed`}>
        <InfoIcon aria-hidden="true" className="size-4 shrink-0" />
        <bdi>The signed copy appears after both parties sign.</bdi>
      </p>
    </div>
  )
}
