"use client"

import { useId, useState } from "react"

import { NumberRoll } from "@/components/motion/number-roll"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Popover, PopoverContent, PopoverDescription, PopoverTrigger } from "@/components/ui/popover"
import { CaretDown } from "@/lib/icons"

import styles from "./popover.module.css"

const matters = [
  { name: "Alder House lease", status: "Open" },
  { name: "Harbour renewal", status: "Closed" },
  { name: "Northline acquisition", status: "Open" },
]

const filterOptions = [
  { label: "All statuses", matters },
  { label: "Open only", matters: matters.filter((matter) => matter.status === "Open") },
].map((option) => ({ ...option, summary: `${option.matters.length} matters · ${option.label}` }))

export default function PopoverSpecimen() {
  const id = useId()
  const [openOnly, setOpenOnly] = useState(false)
  const activeFilter = filterOptions[openOnly ? 1 : 0]

  return (
    <div className="mx-auto max-w-lg text-start">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" aria-atomic="true" className="sr-only">{activeFilter.summary}</p>
        {/* The count rolls its digits; the filter name swaps in its own reserved slot. */}
        <p aria-hidden="true" data-slot="filter-summary" className="min-w-0 text-sm text-muted-foreground wrap-anywhere">
          <bdi>
            <NumberRoll value={activeFilter.matters.length} maxValue={matters.length} /> matters ·{" "}
            <span className="inline-grid align-top">
              {filterOptions.map((option) => (
                <span
                  key={option.label}
                  data-current={option === activeFilter}
                  className={`${styles.count} col-start-1 row-start-1 justify-self-start rounded-sm`}
                >
                  {option.label}
                </span>
              ))}
            </span>
          </bdi>
        </p>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="h-auto min-h-8 max-w-full py-1 whitespace-normal data-[state=open]:bg-accent data-[state=open]:text-accent-foreground [&[data-state=open]>svg]:rotate-180">
              Matter filters
              <CaretDown aria-hidden="true" className="transition-[rotate] duration-(--siui-duration-normal) ease-siui-in-out motion-reduce:transition-none" />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            sideOffset={8}
            collisionPadding={12}
            aria-labelledby={`${id}-title`}
            aria-describedby={`${id}-description`}
            className="max-w-(--radix-popover-content-available-width) max-h-(--radix-popover-content-available-height) overflow-auto p-4 text-start"
          >
            <div>
              <h3 id={`${id}-title`} className="font-semibold">Matter filters</h3>
              <PopoverDescription id={`${id}-description`}>
                Filter the matter list by status.
              </PopoverDescription>
            </div>
            <label htmlFor={`${id}-open-only`} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-2 py-1 hover:bg-muted">
              <Checkbox
                id={`${id}-open-only`}
                checked={openOnly}
                onCheckedChange={(checked) => setOpenOnly(checked === true)}
              />
              Open matters only
            </label>
            <Button
              variant="ghost"
              className="self-start aria-disabled:text-muted-foreground"
              aria-disabled={!openOnly}
              onClick={() => setOpenOnly(false)}
            >
              Clear filters
            </Button>
          </PopoverContent>
        </Popover>
      </div>
      <div className="mt-3 grid overflow-clip rounded-md border">
        {/* Both layouts size the frame, including rows that wrap at this width. */}
        {filterOptions.map((option) => (
          <ul
            key={option.label}
            aria-label="Matters"
            aria-hidden={option !== activeFilter || undefined}
            className={`${styles.results} col-start-1 row-start-1 min-w-0`}
          >
            {option.matters.map((matter) => (
              <li key={matter.name} className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 border-b px-3 py-2 text-sm wrap-anywhere last:border-b-0">
                <span>{matter.name}</span>
                <span className="text-muted-foreground">{matter.status}</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}
