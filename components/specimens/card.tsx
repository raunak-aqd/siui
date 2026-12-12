"use client"

import { useId, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { FileText } from "@/lib/icons"
import styles from "./card.module.css"

const states = [
  { value: "ready", label: "Loaded", announcement: "Matter summary loaded." },
  { value: "loading", label: "Loading", announcement: "Loading matter summary…" },
  { value: "empty", label: "Empty", announcement: "No matter selected." },
] as const

const matter = "Alder House lease renewal"
const buttonStyle = "min-h-11 whitespace-normal transition-[background-color,color] focus-visible:border-transparent focus-visible:ring-0 focus-visible:[box-shadow:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring duration-240 ease-out active:duration-240"

export default function CardSpecimen() {
  const titleId = useId()
  const [state, setState] = useState<(typeof states)[number]>(states[0])
  const [pinned, setPinned] = useState(false)
  const ready = state.value === "ready"

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-md flex-col gap-4">
      <div role="group" aria-label="Preview state" className="flex flex-wrap gap-2">
        {states.map((option) => (
          <Button
            key={option.value}
            type="button"
            variant="outline"
            className={`${buttonStyle} aria-pressed:bg-muted`}
            aria-pressed={state === option}
            onClick={() => setState(option)}
          >
            {option.label}
          </Button>
        ))}
      </div>
      <span role="status" className="sr-only">{state.announcement}</span>
      <Card role="region" aria-labelledby={titleId} className="min-w-0">
        <CardHeader>
          <CardTitle>
            <h3 id={titleId} className="flex items-center gap-2 font-semibold">
              <FileText aria-hidden="true" className="size-4 shrink-0" />
              Matter summary
            </h3>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid min-w-0" aria-busy={state.value === "loading"}>
          {/* The grid sizes to every state so wrapping never shifts the footer. */}
          <div className={styles.state} data-active={ready}>
            <h4 className="mb-1 text-base font-semibold wrap-anywhere"><bdi>{matter}</bdi></h4>
            <CardDescription>Review the revised rent and renewal terms before sending the draft to the landlord.</CardDescription>
            <p className="mt-3 text-xs text-muted-foreground">Matter <bdi className="font-mono">MAT-2048</bdi></p>
          </div>
          <div className={styles.state} data-active={state.value === "loading"}>
            <p className="mb-3 text-muted-foreground">{states[1].announcement}</p>
            <div className="grid gap-2" aria-hidden="true">
              <Skeleton className="h-4 w-3/4 animate-none" />
              <Skeleton className="h-4 w-full animate-none" />
              <Skeleton className="h-3 w-1/3 animate-none" />
            </div>
          </div>
          <div className={styles.state} data-active={state.value === "empty"}>
            <h4 className="mb-1 text-base font-semibold">No matter selected</h4>
            <CardDescription>Choose Loaded above to view the sample matter.</CardDescription>
          </div>
        </CardContent>
        <CardFooter>
          <Button
            type="button"
            className={buttonStyle}
            disabled={!ready}
            aria-pressed={pinned}
            onClick={() => setPinned((current) => !current)}
          >
            Pin matter
          </Button>
          {pinned && ready && <span className="ms-3 text-muted-foreground">Pinned</span>}
        </CardFooter>
      </Card>
    </div>
  )
}
