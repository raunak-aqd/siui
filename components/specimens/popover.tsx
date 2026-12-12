"use client"

import { useId, useState } from "react"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverDescription, PopoverTrigger } from "@/components/ui/popover"
import { CaretDown } from "@/lib/icons"

const matters = [
  { name: "Alder House lease", status: "Open" },
  { name: "Harbour renewal", status: "Closed" },
  { name: "Northline acquisition", status: "Open" },
]

export default function PopoverSpecimen() {
  const id = useId()
  const [openOnly, setOpenOnly] = useState(false)
  const visibleMatters = matters.filter((matter) => !openOnly || matter.status === "Open")

  return (
    <div className="mx-auto max-w-lg text-start">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-sm text-muted-foreground">
          {visibleMatters.length} matters · {openOnly ? "Open only" : "All statuses"}
        </p>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="data-[state=open]:bg-accent data-[state=open]:text-accent-foreground [&[data-state=open]>svg]:rotate-180">
              Matter filters
              <CaretDown aria-hidden="true" />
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
            <label className="flex min-h-11 items-center gap-2 rounded-md px-2 hover:bg-muted">
              <input
                type="checkbox"
                checked={openOnly}
                onChange={(event) => setOpenOnly(event.target.checked)}
                className="size-4 shrink-0 accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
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
      <ul aria-label="Matters" className="mt-3 min-h-[calc(9rem+2px)] rounded-md border">
        {visibleMatters.map((matter) => (
          <li key={matter.name} className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 border-b px-3 py-2 text-sm last:border-b-0">
            <span>{matter.name}</span>
            <span className="text-muted-foreground">{matter.status}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
