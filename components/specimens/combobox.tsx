"use client"

import { useId } from "react"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

const owners = [
  { label: "Amira Hassan", unavailable: false },
  { label: "Daniel Park", unavailable: true },
  { label: "Leila Mansour", unavailable: false },
  { label: "Omar Saleh", unavailable: false },
]
type Owner = (typeof owners)[number]

export default function ComboboxSpecimen() {
  const inputId = useId()
  const labelId = useId()

  return (
    <div className="grid max-w-xs gap-2">
      <label id={labelId} htmlFor={inputId} className="text-sm font-medium">
        Matter owner
      </label>
      <Combobox<Owner> items={owners} name="matterOwner" itemToStringValue={(owner) => owner.label}>
        <ComboboxInput id={inputId} placeholder="Search matter owners" showClear />
        <ComboboxContent>
          <ComboboxEmpty>No matching owners. Try another name.</ComboboxEmpty>
          <ComboboxList aria-labelledby={labelId}>
            {(owner: Owner) => (
              <ComboboxItem key={owner.label} value={owner} disabled={owner.unavailable}>
                <bdi>{owner.label}</bdi>
                {owner.unavailable && <span className="text-xs">Unavailable</span>}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}
