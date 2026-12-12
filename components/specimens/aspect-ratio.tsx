"use client"

import { useId, useState, type ReactNode } from "react"

import { NumberRoll } from "@/components/motion/number-roll"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ChevronLeftIcon, ChevronRightIcon, CircleAlert, FileText } from "@/lib/icons"
import styles from "./aspect-ratio.module.css"

/** US Letter portrait, 8.5 × 11 in. Reserved before any page content arrives. */
const LETTER_RATIO = 8.5 / 11

const states = [
  { value: "rendered", label: "Rendered" },
  { value: "loading", label: "Loading" },
  { value: "unavailable", label: "Unavailable" },
] as const

type PreviewState = (typeof states)[number]["value"]

const pages = [
  {
    title: "Parties and recitals",
    summary:
      "Names Harbor Point Holdings LLC as landlord and Alder & Finch Logistics, Inc. as tenant, and recites the original lease of 14 March 2021 for Unit 4B, 220 Wharf Road.",
  },
  {
    title: "Rent schedule",
    summary:
      "Section 3 replaces the base rent table. Monthly rent rises from $18,400 to $19,320 on 1 July 2026 with a 3% annual escalator. The escalator clause is marked for review.",
  },
  {
    title: "Signature page",
    summary:
      "Both parties signed on 2 June 2026. The tenant block has no witness line, which is flagged for follow-up with opposing counsel before the hearing bundle closes.",
  },
] as const

const details = [
  { term: "Source file", value: <bdi className="font-mono text-xs break-all">AF_Exhibit-C_Amendment.pdf</bdi> },
  { term: "Received", value: <bdi>4 Dec 2026 from opposing counsel</bdi> },
  { term: "Bates range", value: <bdi className="font-mono text-xs">AF-000412 – AF-000414</bdi> },
  { term: "SHA-256", value: <bdi className="font-mono text-xs">9f2c…e41d7</bdi> },
] as const

const buttonStyle =
  "h-auto min-h-11 max-w-full whitespace-normal focus-visible:border-transparent focus-visible:ring-0 focus-visible:[box-shadow:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

function announce(state: PreviewState, page: number) {
  const position = `page ${page + 1} of ${pages.length}`
  if (state === "loading") return `Rendering preview for ${position}…`
  if (state === "unavailable") return "Preview unavailable. The reviewer summary and file details are still shown."
  return `Showing ${position}: ${pages[page].title}.`
}

export default function AspectRatioSpecimen() {
  const titleId = useId()
  const pageLabelId = useId()
  const summaryId = useId()
  const [state, setState] = useState<PreviewState>("rendered")
  const [page, setPage] = useState(0)
  const [message, setMessage] = useState("")

  const update = (nextState: PreviewState, nextPage: number) => {
    setState(nextState)
    setPage(nextPage)
    setMessage(announce(nextState, nextPage))
  }

  const atStart = page === 0
  const atEnd = page === pages.length - 1
  const pageLabel = `Exhibit C, page ${page + 1} of ${pages.length}: ${pages[page].title}`

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-3xl flex-col gap-4">
      <div role="group" aria-label="Preview state" className="flex flex-wrap gap-2">
        {states.map((option) => (
          <Button
            key={option.value}
            type="button"
            variant="outline"
            className={`${buttonStyle} aria-pressed:bg-muted`}
            aria-pressed={state === option.value}
            onClick={() => update(option.value, page)}
          >
            {option.label}
          </Button>
        ))}
      </div>
      <span role="status" className="sr-only">{message}</span>

      <section
        aria-labelledby={titleId}
        className="min-w-0 overflow-hidden rounded-lg border border-border bg-background text-foreground"
      >
        <header className="border-b border-border bg-muted/40 px-4 py-4 sm:px-6">
          <p className="text-xs font-medium text-muted-foreground">
            <bdi className="font-mono">MAT-2026-0187</bdi> · <bdi>Harbor Point lease dispute</bdi>
          </p>
          <h3 id={titleId} className="mt-1.5 flex items-start gap-2 text-lg font-semibold tracking-tight">
            <FileText aria-hidden="true" className="mt-1 size-4 shrink-0" />
            <span className="min-w-0">Exhibit C · Executed first amendment to lease</span>
          </h3>
        </header>

        <div className="grid min-w-0 gap-5 p-4 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] sm:gap-6 sm:p-6">
          <figure aria-label="Exhibit C preview" className="min-w-0">
            <div className="rounded-md bg-muted p-2 sm:p-3">
              <AspectRatio
                ratio={LETTER_RATIO}
                aria-busy={state === "loading"}
                data-state={state}
                className="overflow-hidden rounded-sm border border-border bg-card text-card-foreground shadow-xs"
              >
                <div key={page} className={styles.layer} data-active={state === "rendered"}>
                  <div role="img" aria-labelledby={pageLabelId} aria-describedby={summaryId} className="size-full">
                    <span id={pageLabelId} hidden>{pageLabel}</span>
                    <DocumentPage page={page} />
                  </div>
                </div>

                <div className={`${styles.layer} flex flex-col p-[9.5%]`} data-active={state === "loading"}>
                  <div aria-hidden="true" className="flex flex-1 flex-col gap-[4%]">
                    <Skeleton className="mx-auto h-[3%] w-3/5 motion-reduce:animate-none" />
                    <Skeleton className="mx-auto h-[2%] w-2/5 motion-reduce:animate-none" />
                    <div className="mt-[4%] grid gap-[6%]">
                      {["w-full", "w-11/12", "w-full", "w-3/4", "w-full", "w-5/6", "w-2/3"].map((width, index) => (
                        <Skeleton key={index} className={`h-1.5 ${width} motion-reduce:animate-none`} />
                      ))}
                    </div>
                    <Skeleton className="mt-auto ms-auto h-[2%] w-1/4 motion-reduce:animate-none" />
                  </div>
                  <p className="absolute inset-x-0 bottom-[38%] text-center text-xs font-medium text-muted-foreground">
                    <bdi>Rendering preview…</bdi>
                  </p>
                </div>

                <div
                  className={`${styles.layer} flex flex-col items-center justify-center gap-2 p-4 text-center`}
                  data-active={state === "unavailable"}
                >
                  <CircleAlert aria-hidden="true" weight="duotone" className="size-7 text-muted-foreground" />
                  <p className="text-sm font-semibold">Preview unavailable</p>
                  <p className="max-w-[24ch] text-xs leading-relaxed text-muted-foreground">
                    The source PDF is password-protected. The original file is preserved unchanged.
                  </p>
                </div>
              </AspectRatio>
            </div>
            <figcaption className="mt-2 flex flex-wrap justify-between gap-x-3 text-xs text-muted-foreground">
              <bdi className="tabular-nums">Page <NumberRoll value={page + 1} maxValue={pages.length} /> of {pages.length}</bdi>
              <bdi>US Letter · 8.5 × 11 in</bdi>
            </figcaption>
          </figure>

          <div className="flex min-w-0 flex-col gap-5">
            <div>
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Reviewer summary</p>
              <div className="mt-1.5 grid">
                {pages.map((item, index) => (
                  <div
                    key={item.title}
                    className={styles.summary}
                    data-active={index === page}
                    aria-hidden={index !== page}
                  >
                    <h4 className="text-base font-semibold">
                      <bdi>Page {index + 1} · {item.title}</bdi>
                    </h4>
                    <p id={index === page ? summaryId : undefined} className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      <bdi>{item.summary}</bdi>
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <dl className="grid gap-x-4 gap-y-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
              {details.map(({ term, value }) => (
                <div key={term} className="min-w-0">
                  <dt className="text-xs text-muted-foreground">{term}</dt>
                  <dd className="mt-0.5">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 sm:px-6">
          <PageButton label="Previous" disabled={atStart} onActivate={() => update(state, page - 1)}>
            <ChevronLeftIcon aria-hidden="true" className="rtl:rotate-180" />
          </PageButton>
          <PageButton label="Next" disabled={atEnd} onActivate={() => update(state, page + 1)} trailing>
            <ChevronRightIcon aria-hidden="true" className="rtl:rotate-180" />
          </PageButton>
        </footer>
      </section>
    </div>
  )
}

/** Uses aria-disabled so focus stays on the control when a boundary is reached. */
function PageButton({
  label,
  disabled,
  onActivate,
  trailing = false,
  children,
}: {
  label: string
  disabled: boolean
  onActivate: () => void
  trailing?: boolean
  children: ReactNode
}) {
  return (
    <Button
      type="button"
      variant="outline"
      className={`${buttonStyle} aria-disabled:opacity-50`}
      aria-disabled={disabled || undefined}
      onClick={() => {
        if (!disabled) onActivate()
      }}
    >
      {trailing ? null : children}
      <span>
        {label}
        <span className="sr-only"> page</span>
      </span>
      {trailing ? children : null}
    </Button>
  )
}

/** Short HTML facsimile. Container units scale the page with the reserved frame. */
function DocumentPage({ page }: { page: number }) {
  return (
    <div lang="en" dir="ltr" className="@container flex size-full flex-col px-[9%] pt-[10%] pb-[6%] text-start">
      {page === 0 && (
        <>
          <p className="text-center text-[5.6cqw] font-semibold tracking-[0.08em] uppercase">First amendment to lease</p>
          <p className="mt-[1.5cqw] text-center text-[4cqw] text-muted-foreground">Unit 4B, 220 Wharf Road</p>
          <p className="mt-[7cqw] text-[4.6cqw] leading-[1.45]">
            Made on 2 June 2026 between <strong className="font-semibold">Harbor Point Holdings LLC</strong>, as Landlord, and{" "}
            <strong className="font-semibold">Alder &amp; Finch Logistics, Inc.</strong>, as Tenant.
          </p>
        </>
      )}
      {page === 1 && (
        <>
          <p className="text-[5.2cqw] font-semibold tracking-[0.06em] uppercase">3. Base rent</p>
          <p className="mt-[4cqw] text-[4.6cqw] leading-[1.45]">From 1 July 2026, monthly rent is $19,320.</p>
          <p className="mt-[4cqw] border-s-[1.2cqw] border-foreground bg-muted ps-[3cqw] py-[2cqw] text-[4.6cqw] leading-[1.45]">
            <span className="font-semibold">3.2 Escalator.</span> Rent increases by 3% on each anniversary.
          </p>
        </>
      )}
      {page === 2 && (
        <>
          <p className="text-[5.2cqw] font-semibold tracking-[0.06em] uppercase">In witness whereof</p>
          {[
            ["Landlord", "Elena Marsh"],
            ["Tenant", "Daniel Okafor"],
          ].map(([role, signer]) => (
            <div key={role} className="mt-[6cqw]">
              <p className="font-display text-[6cqw] italic leading-none">{signer}</p>
              <p className="mt-[1.5cqw] border-t border-foreground/40 pt-[1cqw] text-[3.8cqw] text-muted-foreground">
                {role} · 2 June 2026
              </p>
            </div>
          ))}
          <p className="mt-[8cqw] ms-auto -rotate-6 rounded-[1cqw] border-[0.6cqw] border-current px-[3cqw] py-[1cqw] text-[4.8cqw] font-bold tracking-[0.12em] uppercase opacity-70">
            Exhibit C
          </p>
        </>
      )}
      <div aria-hidden="true" className="mt-[6cqw] grid gap-[3.2cqw]">
        {["w-full", "w-11/12", "w-full", "w-2/3"].slice(0, page === 2 ? 2 : 4).map((width, index) => (
          <span key={index} className={`block h-[1.6cqw] rounded-full bg-foreground/15 ${width}`} />
        ))}
      </div>
      <p className="mt-auto flex justify-between font-mono text-[3.4cqw] text-muted-foreground">
        <span>{page + 1}</span>
        <span>AF-00041{page + 2}</span>
      </p>
    </div>
  )
}
