"use client"

import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const panels = [
  { value: "overview", label: "Overview" },
  { value: "review", label: "Review" },
  { value: "activity", label: "Activity" },
]

const matterDetails = [
  { label: "Matter owner", value: "Maya Chen" },
  { label: "Practice area", value: "Commercial contracts" },
  { label: "Review due", value: "18 Dec 2026" },
]

const panelClassName =
  "min-h-[22rem] rounded-md px-4 py-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:min-h-56 sm:px-6"

export default function TabsSpecimen() {
  const [reviewed, setReviewed] = useState(false)

  return (
    <section
      aria-label="Matter workspace"
      className="overflow-hidden rounded-lg border border-border bg-background text-foreground"
    >
      <header className="flex flex-wrap items-start justify-between gap-3 bg-muted/40 px-4 py-5 sm:px-6">
        <div className="min-w-0">
          <p className="font-mono text-xs font-medium text-muted-foreground">
            <bdi>MAT-2026-0142</bdi>
          </p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
            Cedar House supplier agreement
          </h3>
        </div>
        <Badge variant={reviewed ? "default" : "secondary"} className="min-w-17">
          <span key={String(reviewed)} className="motion-safe:animate-in fade-in-65 duration-(--siui-duration-normal) ease-siui">
            {reviewed ? "Reviewed" : "In review"}
          </span>
        </Badge>
      </header>

      <Tabs defaultValue="overview" className="gap-0">
        <div className="border-y border-border px-2 sm:px-4">
          <TabsList
            aria-label="Matter panels"
            variant="line"
            className="max-w-full group-data-horizontal/tabs:h-12"
          >
            {panels.map(({ value, label }) => (
              <TabsTrigger
                key={value}
                value={value}
                className="h-9 px-2 text-muted-foreground after:bg-primary sm:px-4"
              >
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="overview" className={panelClassName}>
          <h4 className="font-semibold">Matter brief</h4>
          <p className="mt-2 max-w-prose leading-relaxed text-muted-foreground">
            Review the renewal terms and liability cap before sending the supplier agreement for approval.
          </p>
          <dl className="mt-5 grid gap-3 border-t border-border pt-4 sm:grid-cols-3">
            {matterDetails.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-1 font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </TabsContent>

        <TabsContent value="review" className={panelClassName}>
          <h4 className="font-semibold">Liability cap</h4>
          <p className="mt-1 text-xs text-muted-foreground">
            Supplier agreement v3 · Section 8.2
          </p>
          <p className="mt-4 max-w-prose border-s-2 border-border ps-3 leading-relaxed">
            Confirm that the cap covers fees paid in the preceding twelve months.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              type="button"
              size="sm"
              variant={reviewed ? "outline" : "default"}
              className="min-w-28"
              onClick={() => setReviewed((current) => !current)}
            >
              <span key={String(reviewed)} className="motion-safe:animate-in fade-in-65 duration-(--siui-duration-normal) ease-siui">
                {reviewed ? "Reopen review" : "Mark reviewed"}
              </span>
            </Button>
            <p role="status" className="text-sm text-muted-foreground">
              <span key={String(reviewed)} className="inline-block motion-safe:animate-in fade-in-65 duration-(--siui-duration-normal) ease-siui">
                {reviewed ? "Clause reviewed" : "Review pending"}
              </span>
            </p>
          </div>
        </TabsContent>

        <TabsContent value="activity" className={panelClassName}>
          <h4 className="font-semibold">Recent activity</h4>
          <ol className="mt-4 space-y-3 border-s border-border ps-4">
            {reviewed && <li className="font-medium">Liability cap marked reviewed</li>}
            <li>
              <p className="font-medium">Maya Chen uploaded the supplier agreement v3</p>
              <time dateTime="2026-12-11" className="text-xs text-muted-foreground">
                11 Dec 2026
              </time>
            </li>
            <li>
              <p className="font-medium">Maya Chen opened the matter</p>
              <time dateTime="2026-12-09" className="text-xs text-muted-foreground">
                9 Dec 2026
              </time>
            </li>
          </ol>
        </TabsContent>
      </Tabs>
    </section>
  )
}
