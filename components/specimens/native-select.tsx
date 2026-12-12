"use client"

import { useId, useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select"
import { FileText } from "@/lib/icons"

const teams = [
  {
    label: "In-house",
    options: [
      { value: "commercial", label: "Commercial counsel", disabled: false },
      { value: "privacy", label: "Privacy and Data Protection Review Team", disabled: false },
    ],
  },
  {
    label: "Outside counsel",
    options: [
      { value: "regional", label: "Regional counsel", disabled: false },
      { value: "panel", label: "External panel (onboarding pending)", disabled: true },
    ],
  },
]

const availableTeams = teams.flatMap(({ options }) => options.filter(({ disabled }) => !disabled))

export default function NativeSelectSpecimen() {
  const id = useId()
  const [assignment, setAssignment] = useState("")

  function saveRouting(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = new FormData(event.currentTarget).get("review-team")
    const team = availableTeams.find((option) => option.value === value)
    if (team) setAssignment(team.label)
  }

  return (
    <form
      aria-labelledby={`${id}-title`}
      className="mx-auto w-full max-w-lg min-w-0 rounded-xl border border-border bg-card text-card-foreground"
      onSubmit={saveRouting}
    >
      <div className="grid gap-5 p-4 sm:p-6">
        <header className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-md border border-border bg-muted text-foreground">
            <FileText aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0">
            <h3 id={`${id}-title`} className="text-lg leading-tight font-semibold tracking-tight">
              Route contract review
            </h3>
            <p className="mt-1 text-sm leading-snug text-muted-foreground">
              Data processing addendum for Harbour Logistics
            </p>
          </div>
        </header>

        <Field aria-labelledby={`${id}-label`}>
          <FieldLabel id={`${id}-label`} htmlFor={`${id}-team`}>Review team</FieldLabel>
          <NativeSelect
            aria-describedby={`${id}-help`}
            className="w-full [&>select]:min-h-11"
            defaultValue=""
            id={`${id}-team`}
            name="review-team"
            required
          >
            <NativeSelectOption value="" disabled>Choose a review team</NativeSelectOption>
            {teams.map(({ label, options }) => (
              <NativeSelectOptGroup key={label} label={label}>
                {options.map((option) => (
                  <NativeSelectOption key={option.value} value={option.value} disabled={option.disabled}>
                    {option.label}
                  </NativeSelectOption>
                ))}
              </NativeSelectOptGroup>
            ))}
          </NativeSelect>
          <FieldDescription id={`${id}-help`}>
            <bdi>The external panel is unavailable during onboarding.</bdi>
          </FieldDescription>
        </Field>

        <div className="flex flex-wrap gap-2">
          <Button className="min-h-11" type="submit">Save routing</Button>
          <Button className="min-h-11" type="reset" variant="ghost">Clear</Button>
        </div>
      </div>

      <div className="rounded-b-xl border-border bg-muted/50 px-4 py-3 text-sm [border-block-start-width:1px] sm:px-6">
        <p className="mb-0.5 text-xs font-medium text-muted-foreground">Assigned team</p>
        <div className="grid grid-cols-1 font-medium wrap-anywhere">
          {/* Keep the receipt as tall as its longest wrapped state. */}
          {availableTeams.map(({ value, label }) => (
            <bdi key={value} aria-hidden="true" className="invisible col-start-1 row-start-1">{label}</bdi>
          ))}
          <p role="status" aria-atomic="true" className="col-start-1 row-start-1">
            {assignment ? (
              <span key={assignment} className="block motion-safe:[animation:siui-group-enter_var(--siui-duration-normal)_var(--siui-ease)]">
                <span className="sr-only">Assigned to </span><bdi>{assignment}</bdi>
              </span>
            ) : "Unassigned"}
          </p>
        </div>
      </div>
    </form>
  )
}
