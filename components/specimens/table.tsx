"use client"

import { useId, useState } from "react"
import { ArrowDown, ArrowUp, Bookmark } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const matters = [
  { id: "MAT-1042", name: "Alder House lease", owner: "Maya Chen", stage: "In review", updated: "2026-12-10", dateLabel: "10 Dec 2026" },
  { id: "MAT-1038", name: "Northline licensing", owner: "Jon Bell", stage: "Active", updated: "2026-12-08", dateLabel: "08 Dec 2026" },
  { id: "MAT-1031", name: "Fieldwork acquisition", owner: "Leila Haddad", stage: "Active", updated: "2026-12-04", dateLabel: "04 Dec 2026" },
  { id: "MAT-1026", name: "Juniper supplier terms", owner: "Maya Chen", stage: "Closed", updated: "2026-11-27", dateLabel: "27 Nov 2026" },
] as const

export default function TableSpecimen() {
  const titleId = useId()
  const [ascending, setAscending] = useState(false)
  const [followed, setFollowed] = useState<ReadonlySet<string>>(() => new Set())
  const [feedback, setFeedback] = useState("")
  const SortIcon = ascending ? ArrowUp : ArrowDown
  const orderedMatters = [...matters].sort((a, b) =>
    ascending ? a.updated.localeCompare(b.updated) : b.updated.localeCompare(a.updated)
  )

  return (
    <section aria-labelledby={titleId} className="min-w-0 overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 py-5 sm:px-6">
        <h2 id={titleId} className="font-serif text-3xl leading-tight tracking-tight">
          Matter register
        </h2>
        <p className="text-sm tabular-nums text-muted-foreground">{matters.length} matters</p>
      </header>

      <div
        role="region"
        aria-label="Scrollable matter register"
        tabIndex={0}
        className="overflow-x-auto border-y border-border focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&>[data-slot=table-container]]:overflow-visible"
      >
        <Table className="min-w-[42rem] [&_th]:text-start">
          <TableCaption className="sr-only">Matter register</TableCaption>
          <TableHeader className="bg-muted text-muted-foreground">
            <TableRow className="hover:bg-transparent motion-reduce:transition-none">
              <TableHead scope="col" className="ps-5 sm:ps-6">Matter</TableHead>
              <TableHead scope="col">Lead</TableHead>
              <TableHead scope="col">Stage</TableHead>
              <TableHead scope="col" aria-sort={ascending ? "ascending" : "descending"}>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="-ms-2 px-2 text-primary motion-reduce:transition-none motion-reduce:active:translate-y-0!"
                  onClick={() => setAscending(!ascending)}
                >
                  Last updated <SortIcon aria-hidden="true" />
                </Button>
              </TableHead>
              <TableHead scope="col" className="pe-5 sm:pe-6">Follow</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orderedMatters.map((matter) => {
              const isFollowed = followed.has(matter.id)

              return (
                <TableRow key={matter.id} className="motion-reduce:transition-none">
                  <TableHead scope="row" className="py-3 ps-5 sm:ps-6">
                    <span className="block">{matter.name}</span>
                    <span className="block pt-0.5 font-mono text-xs font-normal text-muted-foreground">
                      <bdi>{matter.id}</bdi>
                    </span>
                  </TableHead>
                  <TableCell>{matter.owner}</TableCell>
                  <TableCell>
                    <Badge
                      variant={matter.stage === "Active" ? "default" : matter.stage === "In review" ? "secondary" : "outline"}
                      className="motion-reduce:transition-none"
                    >
                      {matter.stage}
                    </Badge>
                  </TableCell>
                  <TableCell className="tabular-nums text-muted-foreground">
                    <time dateTime={matter.updated}><bdi>{matter.dateLabel}</bdi></time>
                  </TableCell>
                  <TableCell className="pe-5 sm:pe-6">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground motion-reduce:transition-none motion-reduce:active:translate-y-0!"
                      aria-label={`Follow ${matter.name}`}
                      aria-pressed={isFollowed}
                      onClick={() => {
                        const next = new Set(followed)
                        if (isFollowed) next.delete(matter.id)
                        else next.add(matter.id)
                        setFollowed(next)
                        setFeedback(isFollowed ? `Unfollowed ${matter.name}.` : `Now following ${matter.name}.`)
                      }}
                    >
                      <Bookmark aria-hidden="true" className={isFollowed ? "fill-current" : undefined} />
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <p role="status" className="min-h-11 px-5 py-3 text-sm text-muted-foreground sm:px-6">
        {feedback || `${followed.size} following`}
      </p>
    </section>
  )
}
