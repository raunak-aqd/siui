"use client"

import { useId, useLayoutEffect, useRef } from "react"
import type { GroupImperativeHandle, Layout } from "react-resizable-panels"

import { FileCheck2, FileText } from "@/lib/icons"
import { useDirection } from "@/components/ui/direction"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

const paneClass = "h-full min-w-0 overflow-y-auto [scrollbar-gutter:stable] focus-visible:-outline-offset-2"

const notes = [
  {
    clause: "§ 8.2",
    title: "Keep the cure period at 30 days",
    body: "The counterparty shortened the deadline to 10 business days. Ask for 30 calendar days so Operations can investigate and fix a breach.",
    author: "Priya Shah · Legal",
  },
  {
    clause: "§ 8.3",
    title: "Confirm the notice recipient",
    body: "Verify who monitors the distributor’s notice inbox and ask for a backup contact.",
    author: "Sam Ortiz · Operations",
  },
]

function ReviewSplit({ orientation, instructionsId }: {
  orientation: "horizontal" | "vertical"
  instructionsId: string
}) {
  const id = useId()
  const direction = useDirection()
  const stacked = orientation === "vertical"
  // The group registers its panels in physical order. Refresh that order when the guide mirrors.
  const groupId = stacked ? id : `${id}-${direction}`
  const group = useRef<GroupImperativeHandle>(null)
  const userLayout = useRef<Layout>(null)

  useLayoutEffect(() => {
    if (userLayout.current) group.current?.setLayout(userLayout.current)
  }, [groupId])

  return (
    <ResizablePanelGroup
      id={groupId}
      groupRef={group}
      orientation={orientation}
      onLayoutChanged={(layout, { isUserInteraction }) => {
        if (isUserInteraction) userLayout.current = layout
      }}
      resizeTargetMinimumSize={{ fine: 24, coarse: 44 }}
    >
      <ResizablePanel id={`${id}-document`} defaultSize={stacked ? "55%" : "60%"} minSize="35%">
        <section aria-label="Agreement document" tabIndex={0} className={`${paneClass} bg-muted/40`}>
          <h4 className="flex items-center gap-2 px-3 py-2.5 text-sm font-semibold @min-[34rem]:px-4">
            <FileText aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            Agreement document
          </h4>
          <article lang="en" dir="ltr" className="mx-3 mb-3 rounded-md border border-border bg-card p-3 text-card-foreground @min-[34rem]:mx-4 @min-[34rem]:p-4">
            <p className="font-mono text-xs text-muted-foreground">Draft 04 · Counterparty redline</p>
            <h5 className="mt-2 font-display text-lg leading-tight">Termination and notices</h5>
            <div className="mt-3 space-y-3 text-sm leading-relaxed">
              <div className="border-s-2 border-[var(--siui-state-indicator)] bg-accent px-3 py-2 text-accent-foreground">
                <p className="font-semibold">8.2 Termination for breach</p>
                <p className="mt-1">Either party may terminate if the other party fails to cure a material breach within 10 business days after receiving written notice.</p>
              </div>
              <div>
                <p className="font-semibold">8.3 Delivery of notices</p>
                <p className="mt-1">Send notices to the addresses listed in Schedule B. Email delivery takes effect when the recipient acknowledges receipt.</p>
              </div>
            </div>
          </article>
        </section>
      </ResizablePanel>

      <ResizableHandle
        aria-label="Resize document and notes"
        aria-describedby={instructionsId}
        className="w-6 bg-muted/40 aria-[orientation=horizontal]:h-6"
        withHandle
      />

      <ResizablePanel id={`${id}-notes`} defaultSize={stacked ? "45%" : "40%"} minSize="30%">
        <section aria-label="Review notes" tabIndex={0} className={`${paneClass} bg-background`}>
          <h4 className="flex items-center gap-2 px-3 py-2.5 text-sm font-semibold @min-[34rem]:px-4">
            <FileCheck2 aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            Review notes
          </h4>
          <ul aria-label="Clause notes" className="mx-3 mb-3 divide-y divide-border rounded-md border border-border @min-[34rem]:mx-4">
            {notes.map(({ clause, title, body, author }) => (
              <li key={clause} className="p-3">
                <bdi className="font-mono text-xs text-muted-foreground">{clause}</bdi>
                <h5 className="mt-1 text-sm font-semibold"><bdi>{title}</bdi></h5>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground"><bdi>{body}</bdi></p>
                <p className="mt-2 text-xs text-muted-foreground"><bdi>{author}</bdi></p>
              </li>
            ))}
          </ul>
        </section>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}

export default function ResizableSpecimen() {
  const id = useId()
  const instructionsId = `${id}-instructions`

  return (
    <section aria-labelledby={`${id}-title`} className="@container mx-auto max-w-3xl rounded-xl border border-border bg-background text-start text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border px-3 py-3 @min-[34rem]:px-4">
        <div className="min-w-0">
          <p className="font-mono text-xs text-muted-foreground"><bdi>MAT-2048</bdi></p>
          <h3 id={`${id}-title`} className="mt-1 text-base font-semibold">North Quay distribution agreement</h3>
        </div>
        <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">In legal review</span>
      </header>

      {/* The container query selects the matching group before hydration. */}
      <div className="hidden h-[410px] @min-[34rem]:block">
        <ReviewSplit orientation="horizontal" instructionsId={instructionsId} />
      </div>
      <div className="h-[520px] @min-[34rem]:hidden">
        <ReviewSplit orientation="vertical" instructionsId={instructionsId} />
      </div>

      <p id={instructionsId} className="border-t border-border px-3 py-2.5 text-xs leading-relaxed text-muted-foreground @min-[34rem]:px-4">
        <bdi>Drag the divider or focus it and use the arrow keys.</bdi>
      </p>
    </section>
  )
}
