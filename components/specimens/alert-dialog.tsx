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
import { TriangleAlertIcon } from "@/lib/icons"

export default function AlertDialogSpecimen() {
  const heading = useRef<HTMLHeadingElement>(null)
  const [removed, setRemoved] = useState(false)
  const [feedback, setFeedback] = useState("")

  return (
    <div className="mx-auto max-w-md text-start">
      <div className="rounded-xl border bg-card p-4 text-card-foreground sm:p-6">
        <h3 ref={heading} tabIndex={-1} className="rounded-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          Draft note
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {removed ? "No draft note." : "Check the renewal date before sending the lease summary."}
        </p>
        <div className="mt-4">
          <AlertDialog>
            {removed ? (
              <Button variant="outline" onClick={() => {
                setRemoved(false)
                setFeedback("Sample draft restored.")
                heading.current?.focus()
              }}>
                Reset example
              </Button>
            ) : (
              <AlertDialogTrigger asChild>
                <Button variant="outline">Remove draft note</Button>
              </AlertDialogTrigger>
            )}
            <AlertDialogContent
              onCloseAutoFocus={(event) => {
                if (removed) {
                  event.preventDefault()
                  heading.current?.focus()
                  setFeedback("Draft note removed.")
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
                <AlertDialogAction onClick={() => setRemoved(true)}>Remove draft</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
      <p role="status" className="mt-2 min-h-5 text-sm text-muted-foreground">{feedback}</p>
    </div>
  )
}
