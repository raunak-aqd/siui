"use client"

import { useState } from "react"

import { NumberRoll } from "@/components/motion/number-roll"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@/components/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDownIcon,
  CircleCheck,
  Clock3,
  FileText,
  Pin,
} from "@/lib/icons"

import styles from "./button-group.module.css"

const documents = [
  {
    id: "escrow",
    name: "Escrow release instructions",
    version: "Version 03 · Execution draft",
    clause: "§ 4.2  Release conditions",
    excerpt: "The escrow agent may release the signature pages once both parties confirm receipt of the funds and the executed closing deliverables.",
  },
  {
    id: "consent",
    name: "Landlord consent to assignment",
    version: "Version 02 · Counsel draft",
    clause: "§ 2.1  Effective date",
    excerpt: "Consent takes effect when the assignee delivers its signed assumption agreement and confirms that rent is paid through the assignment date.",
  },
] as const

const reviewStates = {
  pending: { label: "Awaiting review", icon: Clock3 },
  reviewed: { label: "Reviewed for closing", icon: CircleCheck },
  followUp: { label: "Follow-up needed before release", icon: Pin },
}

type ReviewState = keyof typeof reviewStates
type DocumentId = (typeof documents)[number]["id"]

const browseButton = "size-11 border-input focus-visible:border-input aria-disabled:pointer-events-none aria-disabled:text-muted-foreground"
// Keep the seam at its resting color inside the raised keyboard focus outline.
const splitFocus = "focus-visible:border-[color:var(--siui-action-border,transparent)]"

export default function ButtonGroupSpecimen() {
  const [index, setIndex] = useState(0)
  const [reviews, setReviews] = useState<Partial<Record<DocumentId, ReviewState>>>({})
  const document = documents[index]
  const review = reviews[document.id] ?? "pending"

  function setReview(state: ReviewState) {
    setReviews((current) => ({ ...current, [document.id]: state }))
  }

  function browse(offset: number) {
    setIndex((current) => Math.max(0, Math.min(documents.length - 1, current + offset)))
  }

  return (
    <div className="@container mx-auto max-w-2xl rounded-xl border bg-background text-start text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 @md:px-5">
        <div>
          <p className="font-mono text-xs text-muted-foreground"><bdi>MTR-0826</bdi></p>
          <h3 className="mt-0.5 font-display text-2xl leading-tight">Closing binder</h3>
        </div>
        <ButtonGroup aria-label="Browse closing documents">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className={browseButton}
            aria-label="Previous document"
            aria-disabled={index === 0 || undefined}
            onClick={() => browse(-1)}
          >
            <ArrowLeft aria-hidden="true" className="rtl:rotate-180" />
          </Button>
          <ButtonGroupText className="border-input font-mono text-xs tabular-nums">
            <bdi><NumberRoll value={index + 1} maxValue={documents.length} /> of {documents.length}</bdi>
          </ButtonGroupText>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className={browseButton}
            aria-label="Next document"
            aria-disabled={index === documents.length - 1 || undefined}
            onClick={() => browse(1)}
          >
            <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
          </Button>
        </ButtonGroup>
      </header>

      <div className="border-y bg-muted/60 p-3 @md:p-4">
        <div className={`${styles.swap} rounded-lg border bg-card text-card-foreground shadow-surface`}>
          {documents.map((entry, position) => (
            <div
              key={entry.id}
              data-current={position === index}
              className="min-w-0 p-3 wrap-anywhere @md:p-4"
            >
              <div className="flex items-start gap-3">
                <div className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                  <FileText aria-hidden="true" className="size-5" />
                </div>
                <div>
                  <h4 className="text-base leading-snug font-semibold"><bdi>{entry.name}</bdi></h4>
                  <p className="mt-0.5 text-xs text-muted-foreground"><bdi>{entry.version}</bdi></p>
                </div>
              </div>
              <div className="mt-3 border-t pt-3">
                <p className="font-mono text-xs leading-relaxed text-muted-foreground"><bdi>{entry.clause}</bdi></p>
                <p className="mt-1 max-w-prose text-sm leading-relaxed">
                  <bdi>{entry.excerpt}</bdi>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid items-center gap-3 p-4 @md:grid-cols-[minmax(0,1fr)_auto] @md:px-5">
        <div role="status" aria-atomic="true" className="sr-only">
          {document.name}. {reviewStates[review].label}.
        </div>
        <div aria-hidden="true" className={`${styles.swap} text-sm font-medium`}>
          {Object.entries(reviewStates).map(([state, { label, icon: Icon }]) => (
            <p key={state} data-current={state === review} className="flex min-w-0 items-start gap-2 wrap-anywhere">
              <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              {label}
            </p>
          ))}
        </div>
        <ButtonGroup aria-label="Document review actions" className="w-full @md:w-fit">
          <Button
            type="button"
            aria-disabled={review === "reviewed" || undefined}
            className={`h-auto min-h-11 min-w-0 flex-1 py-1.5 whitespace-normal aria-disabled:text-(--siui-action-disabled-foreground) ${splitFocus}`}
            onClick={() => {
              if (review !== "reviewed") setReview("reviewed")
            }}
          >
            <Check aria-hidden="true" data-icon="inline-start" />
            <span className="wrap-anywhere">Mark reviewed</span>
          </Button>
          <ButtonGroupSeparator />
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button type="button" size="icon" className={`h-auto w-11 self-stretch ${splitFocus}`} aria-label="More review actions">
                <ChevronDownIcon aria-hidden="true" className={styles.caret} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              aria-label="More review actions"
              align="end"
              sideOffset={6}
              collisionPadding={12}
              className="w-52 max-w-[calc(100vw-1.5rem)] p-1.5 text-start shadow-popover"
            >
              <DropdownMenuItem
                className="min-h-11 gap-2 px-2"
                disabled={review === "followUp"}
                onSelect={() => setReview("followUp")}
              >
                <Pin aria-hidden="true" />
                Flag for follow-up
              </DropdownMenuItem>
              <DropdownMenuItem
                className="min-h-11 gap-2 px-2"
                disabled={review === "pending"}
                onSelect={() => setReview("pending")}
              >
                <Clock3 aria-hidden="true" />
                Return to review
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>
      </div>
    </div>
  )
}
