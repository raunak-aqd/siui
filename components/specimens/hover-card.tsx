"use client"

import { Button } from "@/components/ui/button"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { ArrowRight, Clock3, FileText } from "@/lib/icons"

const reviewer = {
  name: "Maya Haddad",
  role: "Privacy counsel",
  office: "Dubai · Gulf legal team",
  coverage: "Cross-border transfers and subprocessor terms",
}

function ReviewerDetails() {
  return (
    <dl className="grid gap-2.5 text-sm">
      <div>
        <dt className="text-xs text-muted-foreground">Office</dt>
        <dd>{reviewer.office}</dd>
      </div>
      <div>
        <dt className="text-xs text-muted-foreground">Review coverage</dt>
        <dd>{reviewer.coverage}</dd>
      </div>
    </dl>
  )
}

function ReviewerLink() {
  return (
    <HoverCard openDelay={250} closeDelay={220}>
      <HoverCardTrigger
        href="#reviewer-profile"
        // Keep native tap navigation ahead of Radix's touch-start cancellation.
        onTouchStartCapture={(event) => event.stopPropagation()}
        className="inline-flex min-h-8 max-w-full items-center gap-2 rounded-md px-1.5 text-sm font-medium hover:bg-accent hover:text-accent-foreground data-open:bg-accent data-open:text-accent-foreground active:bg-accent focus-visible:ring-3 focus-visible:ring-(--siui-focus-halo) motion-safe:transition-colors motion-safe:duration-(--siui-duration-normal) motion-safe:ease-siui"
      >
        <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-muted text-[0.625rem] font-semibold text-muted-foreground">
          MH
        </span>
        <span className="wrap-anywhere underline decoration-muted-foreground underline-offset-4">{reviewer.name}</span>
      </HoverCardTrigger>
      <HoverCardContent
        align="start"
        side="bottom"
        sideOffset={8}
        hideWhenDetached
        aria-hidden="true"
        tabIndex={-1}
        className="max-h-(--radix-hover-card-content-available-height) w-80 overflow-auto p-4"
      >
        <p className="font-semibold">{reviewer.name}</p>
        <p className="text-muted-foreground">{reviewer.role}</p>
        <div className="mt-3 border-t border-border pt-3">
          <ReviewerDetails />
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}

export default function HoverCardSpecimen() {
  return (
    <div className="@container mx-auto grid max-w-2xl gap-4">
      <article aria-labelledby="review-document" className="min-w-0 rounded-xl border border-border bg-background">
        <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 p-4 @sm:p-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
              <FileText aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0">
              <h3 id="review-document" className="wrap-anywhere text-base font-semibold">Data processing addendum</h3>
              <p className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-sm text-muted-foreground">
                <bdi>Northbank Cloud</bdi>
                <bdi className="font-mono text-xs whitespace-nowrap">Draft v3</bdi>
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
            <Clock3 aria-hidden="true" className="size-3.5 shrink-0" />
            Awaiting review
          </span>
        </header>
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-t border-border p-4 @sm:p-5">
          <Button asChild className="h-auto min-h-8 max-w-full whitespace-normal text-start">
            <a href="#review-brief">
              Open review brief
              <ArrowRight aria-hidden="true" data-icon="inline-end" className="rtl:rotate-180" />
            </a>
          </Button>
          <div className="grid min-w-0 justify-items-start gap-1">
            <p className="text-xs font-medium text-muted-foreground">Assigned reviewer</p>
            <ReviewerLink />
          </div>
        </div>
      </article>

      <div className="grid gap-3 @min-[34rem]:grid-cols-2">
        <section className="min-w-0 rounded-xl border border-border bg-background p-4 @sm:p-5" aria-labelledby="reviewer-profile">
          <h3 className="scroll-mt-20 text-sm font-semibold" id="reviewer-profile" tabIndex={-1}>{reviewer.name}</h3>
          <p className="mb-3 text-sm text-muted-foreground">{reviewer.role}</p>
          <ReviewerDetails />
        </section>
        <section className="min-w-0 rounded-xl border border-border bg-background p-4 @sm:p-5" aria-labelledby="review-brief">
          <h3 className="scroll-mt-20 text-sm font-semibold" id="review-brief" tabIndex={-1}>Review brief</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            <bdi>Confirm the 30-day notice period for new subprocessors in § 7.2 before returning the redline.</bdi>
          </p>
        </section>
      </div>
    </div>
  )
}
