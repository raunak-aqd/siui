"use client"

import { useRef, useState } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { CircleCheckIcon, FileText, TriangleAlertIcon } from "@/lib/icons"

const actionClassName = "h-auto min-h-8 max-w-full whitespace-normal"
const feedbackStates = {
  removed: { Icon: CircleCheckIcon, message: "Draft note removed." },
  restored: { Icon: FileText, message: "Sample draft restored." },
}

export default function AlertDialogSpecimen() {
  const heading = useRef<HTMLHeadingElement>(null)
  const [result, setResult] = useState<keyof typeof feedbackStates>()
  const removed = result === "removed"
  const feedback = result && feedbackStates[result]

  return (
    <div className="mx-auto max-w-md text-start">
      <div className="rounded-xl border bg-card p-4 text-card-foreground sm:p-6">
        <h3 ref={heading} tabIndex={-1} className="rounded-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          Draft note
        </h3>
        <div className="mt-1 grid text-sm text-muted-foreground">
          {/* Let the full note size the shared row even when the empty state is displayed. */}
          <p aria-hidden={removed || undefined} className="col-start-1 row-start-1 aria-hidden:invisible">
            Check the renewal date before sending the lease summary.
          </p>
          {removed && <p className="col-start-1 row-start-1">No draft note.</p>}
        </div>
        <div className="mt-4 grid justify-items-start">
          <AlertDialog>
            {removed ? (
              <Button variant="outline" className={actionClassName} onClick={() => {
                setResult("restored")
                heading.current?.focus()
              }}>
                Reset example
              </Button>
            ) : (
              <AlertDialogTrigger asChild>
                <Button variant="outline" className={actionClassName}>Remove draft note</Button>
              </AlertDialogTrigger>
            )}
            <AlertDialogContent
              onCloseAutoFocus={(event) => {
                if (removed) {
                  event.preventDefault()
                  heading.current?.focus()
                }
              }}
            >
              <AlertDialogHeader>
                <AlertDialogMedia>
                  <TriangleAlertIcon weight="duotone" aria-hidden="true" />
                </AlertDialogMedia>
                <AlertDialogTitle>Remove draft note?</AlertDialogTitle>
                <AlertDialogDescription>
                  The lease renewal note will be permanently removed. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex-col sm:flex-row">
                <AlertDialogCancel>Keep draft</AlertDialogCancel>
                <AlertDialogAction onClick={() => setResult("removed")}>Remove draft</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
      {/* Radix preserves explicit live regions while hiding the rest of the background. */}
      <p role="status" aria-live="polite" aria-atomic="true" className="mt-2 flex min-h-5 items-start gap-1.5 text-sm text-muted-foreground">
        {feedback && (
          <span key={result} data-slot="draft-feedback-icon" aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center motion-safe:animate-in fade-in-50 zoom-in-90 duration-(--siui-duration-normal) ease-siui">
            <feedback.Icon weight="duotone" className="size-4" />
          </span>
        )}
        {feedback?.message}
      </p>
    </div>
  )
}
