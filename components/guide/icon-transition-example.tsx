"use client"

import { useId, useState } from "react"

import { Button } from "@/components/ui/button"
import { IconRotation, IconTransition } from "@/components/motion/icon-transition"
import { ChevronDown, Pin, PinOff } from "@/lib/icons"

export function IconTransitionExample() {
  const [pinned, setPinned] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const detailsId = useId()

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="space-y-2 rounded-lg border p-3">
        <h3>Blur crossfade</h3>
        <Button type="button" aria-pressed={pinned} onClick={() => setPinned((value) => !value)}>
          <IconTransition
            active={pinned}
            inactiveIcon={<PinOff focusable="false" />}
            activeIcon={<Pin weight="fill" focusable="false" />}
          />
          Pin matter
        </Button>
      </div>
      <div className="space-y-2 rounded-lg border p-3">
        <h3>Caret rotation</h3>
        <Button
          type="button"
          variant="outline"
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={() => setExpanded((value) => !value)}
        >
          Matter details
          <IconRotation turned={expanded}>
            <ChevronDown focusable="false" />
          </IconRotation>
        </Button>
        <p id={detailsId} className={expanded ? undefined : "invisible"}>Northstar renewal is awaiting legal review.</p>
      </div>
    </div>
  )
}
