"use client"

import { useEffect, useId, useRef, useState, type FormEvent } from "react"
import { BookmarkIcon, CheckIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"

const saveDelay = 900

export default function ButtonSpecimen() {
  const headingId = useId()
  const reviewId = useId()
  const [review, setReview] = useState(
    "The argument is clear. Add a source for the closing recommendation."
  )
  const [phase, setPhase] = useState<"idle" | "pending" | "saved">("idle")
  const timer = useRef<number | null>(null)
  const isPending = phase === "pending"
  const isSaved = phase === "saved"
  const isEmpty = !review.trim()

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    }
  }, [])

  function saveReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isEmpty || isSaved || timer.current !== null) return

    setPhase("pending")
    timer.current = window.setTimeout(() => {
      timer.current = null
      setPhase("saved")
    }, saveDelay)
  }

  return (
    <section
      aria-labelledby={headingId}
      className="mx-auto w-full max-w-md overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm"
    >
      <div className="border-primary px-5 pb-5 pt-6 [border-block-start-width:4px] sm:px-7">
        <h2 id={headingId} className="font-serif text-2xl font-semibold tracking-tight">
          Saving a review
        </h2>
        <form onSubmit={saveReview} className="mt-6 grid gap-3">
          <Label htmlFor={reviewId}>Review notes</Label>
          <Textarea
            id={reviewId}
            value={review}
            readOnly={isPending}
            rows={3}
            onChange={(event) => {
              setReview(event.target.value)
              setPhase("idle")
            }}
            className="min-h-24 resize-y bg-background leading-relaxed motion-reduce:transition-none"
          />
          <div className="mt-2 flex justify-end border-border pt-4 [border-block-start-width:1px]">
            <Button
              type="submit"
              size="lg"
              disabled={isEmpty}
              aria-disabled={isPending || isSaved || undefined}
              aria-busy={isPending || undefined}
              className="min-h-11 min-w-36 aria-disabled:cursor-default aria-disabled:hover:bg-primary aria-disabled:active:translate-y-0 motion-reduce:transition-none motion-reduce:active:translate-y-0 forced-colors:focus-visible:outline-2"
            >
              {isPending ? (
                <Spinner data-icon="inline-start" aria-hidden="true" className="motion-reduce:animate-none" />
              ) : isSaved ? (
                <CheckIcon data-icon="inline-start" aria-hidden="true" />
              ) : (
                <BookmarkIcon data-icon="inline-start" aria-hidden="true" />
              )}
              {isPending ? "Saving…" : isSaved ? "Review saved" : "Save review"}
            </Button>
          </div>
          <p role="status" className="sr-only">
            {isPending ? "Saving review." : isSaved ? "Review saved." : ""}
          </p>
        </form>
      </div>
    </section>
  )
}
