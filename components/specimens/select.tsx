"use client"

import { useId, useState } from "react"

import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const jurisdictions = [
  { value: "adgm", label: "Abu Dhabi Global Market" },
  { value: "difc", label: "Dubai International Financial Centre" },
  { value: "england-wales", label: "England and Wales" },
  { value: "singapore", label: "Singapore", disabled: true },
  { value: "united-states", label: "United States" },
]

function JurisdictionConfirmation({ label }: { label: string }) {
  return <>Intake jurisdiction set to <bdi className="font-semibold text-foreground">{label}</bdi>.</>
}

export default function SelectSpecimen() {
  const id = useId()
  const [value, setValue] = useState("")
  const selection = jurisdictions.find((jurisdiction) => jurisdiction.value === value)

  return (
    <section
      aria-labelledby={id}
      className="w-full max-w-xl overflow-hidden rounded-xl border border-border bg-card text-start text-card-foreground shadow-sm"
    >
      <div className="border-border px-5 pb-6 pt-7 [border-block-start-width:4px] sm:px-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-foreground">
          Matter intake
        </p>
        <h2 id={id} className="font-serif text-3xl leading-tight font-medium sm:text-4xl">
          Choose matter jurisdiction
        </h2>
        <div className="mt-7 grid grid-cols-1 gap-2">
          <Label id={`${id}-label`} htmlFor={`${id}-jurisdiction`}>Jurisdiction</Label>
          <Select value={value} onValueChange={setValue}>
            <SelectTrigger
              id={`${id}-jurisdiction`}
              aria-describedby={selection ? `${id}-value ${id}-hint` : `${id}-hint`}
              className="min-h-11 w-full min-w-0 bg-background ps-3 pe-3 text-start motion-reduce:transition-none *:data-[slot=select-value]:min-w-0"
            >
              <SelectValue id={`${id}-value`} placeholder={<span className="truncate">Select a jurisdiction</span>}>
                {selection && <bdi className="truncate">{selection.label}</bdi>}
              </SelectValue>
            </SelectTrigger>
            <SelectContent
              aria-labelledby={`${id}-label`}
              position="popper"
              align="start"
              collisionPadding={12}
              className="w-(--radix-select-trigger-width) max-w-[calc(100vw-1.5rem)] text-start"
            >
              <SelectGroup>
                {jurisdictions.map((jurisdiction) => (
                  <SelectItem
                    key={jurisdiction.value}
                    value={jurisdiction.value}
                    disabled={jurisdiction.disabled}
                    textValue={jurisdiction.label}
                    className="min-h-10 whitespace-normal ps-3 pe-8"
                  >
                    <bdi>{jurisdiction.label}</bdi>
                    {jurisdiction.disabled && (
                      <span className="ms-2 text-xs">Unavailable</span>
                    )}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <p id={`${id}-hint`} className="text-sm text-muted-foreground">
            Type a name to jump to a jurisdiction.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 border-border bg-muted/50 px-5 py-4 text-sm wrap-anywhere [border-block-start-width:1px] sm:px-8">
        {/* Size the row to the tallest wrapped confirmation at the current width. */}
        {jurisdictions.map(({ value, label, disabled }) => !disabled && (
          <p key={value} aria-hidden="true" className="invisible col-start-1 row-start-1">
            <JurisdictionConfirmation label={label} />
          </p>
        ))}
        <p role="status" aria-atomic="true" className="col-start-1 row-start-1">
          {selection ? (
            <span key={selection.value} className="block motion-safe:animate-in fade-in-80 duration-(--siui-duration-normal) ease-siui">
              <JurisdictionConfirmation label={selection.label} />
            </span>
          ) : (
            "Awaiting jurisdiction"
          )}
        </p>
      </div>
    </section>
  )
}
