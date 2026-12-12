"use client"

import { useEffect, useId, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  useCarousel,
  type CarouselApi,
} from "@/components/ui/carousel"
import { ChevronLeftIcon, ChevronRightIcon, FileText, FolderOpen } from "@/lib/icons"

import styles from "./carousel.module.css"

const evidence = [
  {
    exhibit: "Exhibit A",
    title: "Lease notice clause",
    source: "Executed lease · § 14.2 · p. 18",
    excerpt: "Notice takes effect on delivery to the tenant’s registered office. The tenant has ten business days from delivery to respond.",
    note: "Use the delivery date to calculate the response window.",
  },
  {
    exhibit: "Exhibit B",
    title: "Courier proof of delivery",
    source: "Courier record · POD-78462 · p. 1",
    excerpt: "Delivered 6 Oct 2026 at 10:42 GST to the registered office at Harbor Point. Received and signed for by N. Rahman.",
    note: "Check that the delivery address matches the lease and retain the signed receipt with the notice.",
  },
  {
    exhibit: "Exhibit C",
    title: "Tenant acknowledgement",
    source: "Tenant correspondence · 7 Oct 2026 · p. 2",
    excerpt: "We acknowledge receipt of the notice delivered to our registered office on 6 October and will respond within the period stated in the lease.",
    note: "The acknowledgement confirms the delivery date. Record both documents in the deadline review.",
  },
] as const

const pagingButton = "h-11 min-w-11 gap-1 px-2 aria-disabled:cursor-default aria-disabled:opacity-50"

function EvidencePaging({ index }: { index: number }) {
  const { scrollPrev, scrollNext } = useCarousel()
  const first = index === 0
  const last = index === evidence.length - 1

  return (
    <div className="grid grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] items-center gap-1.5 border-t border-border px-3 py-3 sm:px-5">
      <Button
        type="button"
        aria-disabled={first}
        aria-label="Previous page"
        className={`${pagingButton} justify-self-start aria-disabled:hover:bg-background dark:aria-disabled:hover:bg-input/30`}
        variant="outline"
        onClick={first ? undefined : scrollPrev}
      >
        <ChevronLeftIcon aria-hidden="true" className="rtl:rotate-180" />
        Previous
      </Button>
      <p role="status" aria-atomic="true" className="text-center text-xs font-medium text-muted-foreground tabular-nums">
        <bdi><span className="sr-only">Page </span>{index + 1} of {evidence.length}</bdi>
        <span className="sr-only">, {evidence[index].title}</span>
      </p>
      <Button
        type="button"
        aria-disabled={last}
        aria-label="Next page"
        className={`${pagingButton} justify-self-end`}
        onClick={last ? undefined : scrollNext}
      >
        Next
        <ChevronRightIcon aria-hidden="true" className="rtl:rotate-180" />
      </Button>
    </div>
  )
}

export default function CarouselSpecimen() {
  const titleId = useId()
  const [api, setApi] = useState<CarouselApi>()
  const [index, setIndex] = useState(0)
  const [hasPaged, setHasPaged] = useState(false)

  useEffect(() => {
    if (!api) return

    function select(carousel: NonNullable<CarouselApi>) {
      setIndex(carousel.selectedScrollSnap())
      setHasPaged(true)
    }

    api.on("select", select)
    return () => { api.off("select", select) }
  }, [api])

  return (
    <Carousel
      aria-labelledby={titleId}
      className="mx-auto max-w-2xl rounded-xl border border-border bg-background text-foreground"
      // Keep excerpts selectable, and use a short in-place reveal after each immediate snap.
      opts={{ align: "start", duration: 0, watchDrag: false }}
      setApi={setApi}
    >
      <header className="flex items-start gap-3 border-b border-border bg-muted/40 px-3 py-4 [border-start-start-radius:inherit] [border-start-end-radius:inherit] sm:px-5">
        <div className="grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-background">
          <FolderOpen aria-hidden="true" className="size-5" weight="duotone" />
        </div>
        <div className="min-w-0">
          <p className="flex flex-wrap gap-x-2 text-xs leading-5 text-muted-foreground">
            <span>Matter evidence</span>
            <bdi className="font-mono">RE-2026-014</bdi>
          </p>
          <h3 id={titleId} className="text-base font-semibold tracking-tight wrap-anywhere">
            <bdi>Harbor Point lease dispute</bdi>
          </h3>
        </div>
      </header>

      <CarouselContent className="ms-0 transition-none">
        {evidence.map((page, slide) => {
          const active = slide === index

          // Keep every page in the flex row so its tallest wrapped page sizes the viewport.
          return (
            <CarouselItem
              key={page.exhibit}
              aria-label={`Page ${slide + 1} of ${evidence.length}`}
              aria-hidden={!active || undefined}
              inert={!active}
              className="flex ps-0"
            >
              <article className={`grid w-full min-w-0 content-start gap-4 p-3 pt-4 sm:p-5 ${active && hasPaged ? styles.pageEnter : ""}`}>
                <header className="flex items-start gap-3">
                  <FileText aria-hidden="true" className="mt-1 size-5 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 wrap-anywhere">
                    <p className="text-xs font-medium text-muted-foreground">{page.exhibit}</p>
                    <h4 className="mt-0.5 text-lg leading-tight font-semibold tracking-tight">
                      <bdi>{page.title}</bdi>
                    </h4>
                  </div>
                </header>
                <figure className="min-w-0 rounded-lg border border-border bg-muted/40 p-3 sm:p-4">
                  <figcaption className="mb-2 font-mono text-xs leading-relaxed text-muted-foreground wrap-anywhere">
                    <bdi>{page.source}</bdi>
                  </figcaption>
                  <blockquote className="text-sm leading-relaxed">
                    <bdi>“{page.excerpt}”</bdi>
                  </blockquote>
                </figure>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <bdi><strong className="font-medium text-foreground">Review note.</strong> {page.note}</bdi>
                </p>
              </article>
            </CarouselItem>
          )
        })}
      </CarouselContent>
      <EvidencePaging index={index} />
    </Carousel>
  )
}
