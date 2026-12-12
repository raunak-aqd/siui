"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { useDirection } from "@/components/ui/direction"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { CircleCheck, Clock3, FileText, XIcon } from "@/lib/icons"

import styles from "./drawer.module.css"

const documents = [
  ["Executed lease renewal", "Version 4 · Signed by both parties"],
  ["Landlord’s authority to sign", "Version 2 · Certified board resolution"],
  ["Land registry application", "Version 3 · Ready for submission"],
]

const packetName = "North Quay lease renewal"
const focusOutline = "focus-visible:border-transparent focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-ring"

function ReviewStatus({ reviewed }: { reviewed: boolean }) {
  return (
    <span className={`grid min-w-0 text-sm font-medium ${styles.status}`}>
      <span data-active={!reviewed} aria-hidden={reviewed || undefined}>
        <Clock3 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        Needs review
      </span>
      <span data-active={reviewed} aria-hidden={!reviewed || undefined}>
        <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        Review recorded
      </span>
    </span>
  )
}

export default function DrawerSpecimen() {
  const direction = useDirection()
  const [reviewed, setReviewed] = useState(false)

  return (
    <Drawer autoFocus handleOnly noBodyStyles shouldScaleBackground={false}>
      <div className="mx-auto max-w-lg rounded-xl border bg-card text-card-foreground">
        <div className="flex items-start gap-3 p-4 sm:p-6">
          <div className="grid size-10 shrink-0 place-items-center rounded-lg border bg-muted/50">
            <FileText aria-hidden="true" className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="font-mono text-xs text-muted-foreground"><bdi>MAT-0428</bdi></p>
            <h3 className="mt-1 font-serif text-xl leading-tight sm:text-2xl">{packetName}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground"><bdi>Land registry filing · {documents.length} documents</bdi></p>
          </div>
        </div>
        <div className="grid items-center gap-3 border-t p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:px-6">
          <ReviewStatus reviewed={reviewed} />
          <DrawerTrigger asChild>
            <Button className={`h-auto min-h-11 w-fit max-w-full whitespace-normal ${focusOutline}`}>Review filing packet</Button>
          </DrawerTrigger>
        </div>
      </div>

      <DrawerContent
        dir={direction}
        className="mx-auto max-w-xl border-x text-start shadow-lg data-[vaul-drawer-direction=bottom]:max-h-[min(36rem,calc(100dvh-1rem))]"
      >
        <DrawerHeader className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-3 border-b px-4 pt-4 pb-4 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-start sm:px-6">
          <div>
            <DrawerTitle className="font-serif text-2xl leading-tight">Review filing packet</DrawerTitle>
            <DrawerDescription className="mt-1">
              <bdi>Verify each version before filing.</bdi>
            </DrawerDescription>
          </div>
          <DrawerClose asChild>
            <Button variant="ghost" size="icon" className={`size-11 ${focusOutline}`}>
              <XIcon aria-hidden="true" />
              <span className="sr-only">Close</span>
            </Button>
          </DrawerClose>
        </DrawerHeader>

        <section
          aria-label="Packet documents"
          tabIndex={0}
          data-vaul-no-drag=""
          className="min-h-0 flex-auto overflow-y-auto overscroll-contain px-4 py-4 select-text focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-6"
        >
          <div className="rounded-lg border bg-muted/35 px-3 py-2.5">
            <p className="font-medium">{packetName}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              <bdi><span className="font-mono">MAT-0428</span> · Filing due <time dateTime="2026-12-18">18 Dec 2026</time></bdi>
            </p>
          </div>
          <h3 className="mt-4 text-xs font-semibold"><bdi>Filing documents ({documents.length})</bdi></h3>
          <ul className="mt-1 divide-y">
            {documents.map(([title, detail]) => (
              <li key={title} className="flex items-start gap-3 py-2.5">
                <FileText aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="font-medium">{title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground"><bdi>{detail}</bdi></p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-1 border-t pt-3 text-xs text-muted-foreground">
            <bdi>Recording the review updates this packet’s status. Submission is a separate step.</bdi>
          </p>
        </section>

        <DrawerFooter className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          <div role="status" aria-atomic="true">
            <ReviewStatus reviewed={reviewed} />
          </div>
          <Button className={`grid min-h-11 ${focusOutline}`} onClick={() => setReviewed(!reviewed)}>
            <span className="invisible col-start-1 row-start-1" aria-hidden="true">Mark reviewed</span>
            <span className="col-start-1 row-start-1">
              {reviewed ? "Undo review" : "Mark reviewed"}
            </span>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
