"use client"

import { useEffect, useId, useState, type MouseEvent } from "react"

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { FileText } from "@/lib/icons"

import styles from "./pagination.module.css"

const evidencePages = [
  [
    ["EV-011", "Port authority inspection report", "Port authority", "18 Nov 2026"],
    ["EV-010", "Refrigerated container temperature log", "Terminal operator", "16 Nov 2026"],
    ["EV-009", "Witness statement of Mariam Al Suwaidi", "External counsel", "13 Nov 2026"],
  ],
  [
    ["EV-008", "Notice of claim and delivery receipt", "External counsel", "10 Nov 2026"],
    ["EV-007", "Correspondence on the diversion of temperature-controlled cargo to Jebel Ali", "Carrier operations", "6 Nov 2026"],
    ["EV-006", "Bill of lading and endorsement record", "Shipping agent", "5 Nov 2026"],
  ],
  [
    ["EV-005", "Independent surveyor’s cargo condition report", "Marine surveyor", "2 Nov 2026"],
    ["EV-004", "محضر تسليم الشحنة", "Terminal operator", "30 Oct 2026", "ar"],
    ["EV-003", "Customs release and seal inspection record", "Customs broker", "28 Oct 2026"],
  ],
  [
    ["EV-002", "Cold storage handling invoice", "Warehouse operator", "22 Oct 2026"],
    ["EV-001", "Executed carriage agreement and refrigerated cargo schedule", "Legal operations", "19 Oct 2026"],
  ],
] as const

const pageCount = evidencePages.length
const pageSize = evidencePages[0].length
const evidenceCount = evidencePages.flat().length
const pageHref = (page: number) => `#evidence-page-${page}`
const rangeLabel = (first: number, last: number) => `Showing ${first}–${last} of ${evidenceCount} evidence items`

export default function PaginationSpecimen() {
  const resultsId = useId()
  const [{ page, animated }, setView] = useState({ page: 1, animated: false })
  const first = (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, evidenceCount)

  useEffect(() => {
    function readPage(animated: boolean) {
      const index = evidencePages.findIndex((_, index) => pageHref(index + 1) === window.location.hash)
      setView({ page: index < 0 ? 1 : index + 1, animated })
    }

    const onHashChange = () => readPage(true)
    readPage(false)
    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [])

  function pageLink(target: number) {
    const href = pageHref(target)
    return {
      href,
      onClick(event: MouseEvent<HTMLAnchorElement>) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        if (target === page) return
        window.history.pushState(null, "", href)
        setView({ page: target, animated: true })
      },
    }
  }

  function directionLink(target: number) {
    // Keep the same node focused when reaching an end. An unavailable link has no destination.
    return target < 1 || target > pageCount
      ? { role: "link", "aria-disabled": true, tabIndex: -1 }
      : pageLink(target)
  }

  return (
    <div className="@container mx-auto max-w-2xl rounded-xl border bg-background text-foreground">
      <header className="border-b px-3 py-4 @sm:px-5">
        <p className="font-mono text-xs text-muted-foreground"><bdi>ARB-26-041</bdi></p>
        <h3 className="mt-1 text-base font-semibold"><bdi>Evidence register</bdi></h3>
        <p className="text-sm text-muted-foreground"><bdi>Harbor Logistics arbitration</bdi></p>
      </header>

      <div id={resultsId} className={styles.results} data-animated={animated || undefined}>
        {evidencePages.map((rows, index) => (
          <ul
            key={index}
            role="list"
            aria-label="Evidence items"
            aria-hidden={page !== index + 1}
            data-current={page === index + 1}
            className={styles.page}
          >
            {rows.map(([id, title, source, received, language]) => (
              <li key={id} className="border-b px-3 py-3 @sm:px-5">
                <div className={`${styles.rowContent} flex items-start gap-2.5`}>
                  <span className="grid size-8 shrink-0 place-items-center rounded-md border bg-muted text-muted-foreground">
                    <FileText className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 wrap-anywhere">
                    <p className="text-sm leading-snug font-medium"><bdi lang={language}>{title}</bdi></p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                      <bdi>
                        <span className="font-mono">{id}</span>{" · "}{source}{" · "}
                        <span className="whitespace-nowrap">{received}</span>
                      </bdi>
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ))}
      </div>

      <footer className="grid items-center justify-items-center gap-x-4 gap-y-2 border-t px-2 py-3 @sm:px-5 @min-[35rem]:grid-cols-[1fr_auto] @min-[35rem]:justify-items-start">
        <p role="status" aria-atomic="true" className={`${styles.count} text-center text-xs text-muted-foreground tabular-nums @min-[35rem]:text-start`} data-animated={animated || undefined}>
          <bdi aria-hidden="true" className={styles.reserve}>{rangeLabel(evidenceCount - 1, evidenceCount)}</bdi>
          <bdi key={page} className={styles.currentCount}>
            <span className="sr-only">Page {page} of {pageCount}. </span>{rangeLabel(first, last)}
          </bdi>
        </p>
        <Pagination aria-label="Evidence pages">
          <PaginationContent className="flex-wrap justify-center">
            <PaginationItem>
              <PaginationPrevious aria-controls={resultsId} className={styles.direction} {...directionLink(page - 1)} />
            </PaginationItem>
            {evidencePages.map((_, index) => {
              const number = index + 1
              return (
                <PaginationItem key={number}>
                  <PaginationLink aria-controls={resultsId} aria-label={`Page ${number}`} isActive={number === page} {...pageLink(number)}>
                    {number}
                  </PaginationLink>
                </PaginationItem>
              )
            })}
            <PaginationItem>
              <PaginationNext aria-controls={resultsId} className={styles.direction} {...directionLink(page + 1)} />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </footer>
    </div>
  )
}
