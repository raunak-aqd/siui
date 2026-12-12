"use client"

import { Button } from "@/components/ui/button"
import { useDirection } from "@/components/ui/direction"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { FileText } from "@/lib/icons"

const evidence = [
  ["EV-001", "Draft lease", "Proposed terms and the tenant’s maintenance obligations."],
  ["EV-002", "Site inspection report", "Photographs and notes from the condition survey."],
  ["EV-003", "Landlord correspondence", "Email thread confirming access and handover dates."],
  ["EV-004", "Schedule of condition", "Itemized record of defects before occupancy."],
  ["EV-005", "Repair estimates", "Contractor quotes for the roof and drainage work."],
  ["EV-006", "Handover minutes", "Agreed actions and owners from the final walkthrough."],
]

const focusOutline = "focus-visible:border-transparent focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-ring"

export default function SheetSpecimen() {
  const direction = useDirection()

  return (
    <div className="mx-auto max-w-xl rounded-xl border bg-card p-5 text-card-foreground sm:p-7">
      <p className="font-mono text-xs text-muted-foreground"><bdi>MAT-0248</bdi></p>
      <h3 className="mt-2 font-serif text-2xl">Alder House lease</h3>
      <div className="mt-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button className={`${focusOutline} h-auto min-h-9 max-w-full whitespace-normal`}>View matter evidence</Button>
          </SheetTrigger>
          <SheetContent
            dir={direction}
            side={direction === "rtl" ? "left" : "right"}
            className="gap-0 text-start data-[side=left]:w-[min(28rem,calc(100%_-_2rem))] data-[side=right]:w-[min(28rem,calc(100%_-_2rem))] data-[side=left]:sm:max-w-none data-[side=right]:sm:max-w-none"
          >
            <SheetHeader className="shrink-0 gap-2 border-b p-5 pe-14">
              <SheetTitle className="font-serif text-xl">Matter evidence</SheetTitle>
              <SheetDescription>Review the documents for the Alder House lease.</SheetDescription>
            </SheetHeader>
            <section
              aria-label="Evidence documents"
              tabIndex={0}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            >
              <ul className="divide-y px-5">
                {evidence.map(([reference, title, summary]) => (
                  <li key={reference} className="flex gap-3 py-4">
                    <FileText aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-muted-foreground"><bdi>{reference}</bdi></p>
                      <h3 className="mt-1 font-medium">{title}</h3>
                      <p className="mt-1 text-muted-foreground">{summary}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
            <SheetFooter className="shrink-0 border-t p-5">
              <SheetClose asChild>
                <Button variant="outline" className={`self-end ${focusOutline}`}>Done</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  )
}
