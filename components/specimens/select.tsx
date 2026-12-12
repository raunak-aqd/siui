"use client"

import { useId, useRef, useState } from "react"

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

export default function SelectSpecimen() {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const [value, setValue] = useState("")
  const [direction, setDirection] = useState<"ltr" | "rtl">()
  const selection = jurisdictions.find((jurisdiction) => jurisdiction.value === value)

  return (
    <section
      aria-labelledby={id}
      className="w-full max-w-xl overflow-hidden rounded-xl border border-border bg-card text-start text-card-foreground shadow-sm"
    >
      <div className="border-primary px-5 pb-6 pt-7 [border-block-start-width:4px] sm:px-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">
          Matter intake
        </p>
        <h2 id={id} className="font-serif text-3xl leading-tight font-medium sm:text-4xl">
          Choose matter jurisdiction
        </h2>
        <div className="mt-7 grid gap-2">
          <Label htmlFor={`${id}-jurisdiction`}>Jurisdiction</Label>
          <Select
            dir={direction}
            value={value}
            onValueChange={setValue}
            onOpenChange={(open) => {
              if (open && trigger.current) {
                setDirection(getComputedStyle(trigger.current).direction === "rtl" ? "rtl" : "ltr")
              }
            }}
          >
            <SelectTrigger
              ref={trigger}
              id={`${id}-jurisdiction`}
              aria-describedby={`${id}-hint`}
              className="min-h-11 w-full bg-background ps-3 pe-3 text-start motion-reduce:transition-none"
            >
              <SelectValue placeholder="Select a jurisdiction" />
            </SelectTrigger>
            <SelectContent
              position="popper"
              align="start"
              collisionPadding={12}
              className="w-(--radix-select-trigger-width) max-w-[calc(100vw-1.5rem)] text-start motion-reduce:animate-none!"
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
      <p role="status" className="border-border bg-muted/50 px-5 py-4 text-sm [border-block-start-width:1px] sm:px-8">
        {selection ? (
          <>Intake jurisdiction set to <bdi className="font-semibold text-primary">{selection.label}</bdi>.</>
        ) : (
          "Awaiting jurisdiction"
        )}
      </p>
    </section>
  )
}
