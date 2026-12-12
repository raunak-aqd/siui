"use client"

import { useEffect, useId, useRef, useState, type FormEvent } from "react"
import { flushSync } from "react-dom"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { CircleAlert } from "@/lib/icons"

const initialMatter = {
  name: "Alder House lease",
  reference: "MAT-0248",
  summary: "Review the draft lease and prepare comments for the client.",
}

const requiredFields = {
  name: { label: "Matter name", message: "Enter a matter name.", dir: "auto" },
  reference: { label: "Reference", message: "Enter a matter reference.", dir: "ltr" },
} as const
const fieldOrder = ["name", "reference"] as const
const noErrors = { name: false, reference: false }
const saveMessage = "Matter details saved."

export default function DialogSpecimen() {
  const id = useId()
  const [matter, setMatter] = useState(initialMatter)
  const [open, setOpen] = useState(false)
  const [feedback, setFeedback] = useState("")
  const [errors, setErrors] = useState(noErrors)
  const editor = useRef<HTMLFormElement>(null)
  const summaryRegion = useRef<HTMLDivElement>(null)
  const summaryText = useRef<HTMLParagraphElement>(null)
  const [summaryOverflows, setSummaryOverflows] = useState(false)

  useEffect(() => {
    const region = summaryRegion.current
    const content = summaryText.current
    if (!region || !content) return

    const observer = new ResizeObserver(() => {
      setSummaryOverflows(region.scrollHeight > region.clientHeight)
    })
    observer.observe(region)
    observer.observe(content)
    return () => observer.disconnect()
  }, [])

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setFeedback("")
      if (editor.current) editor.current.reset()
      else setErrors(noErrors)
    }
    setOpen(nextOpen)
  }

  function saveMatter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const editor = event.currentTarget
    const form = new FormData(editor)
    const draft = {
      name: String(form.get("name")).trim(),
      reference: String(form.get("reference")).trim(),
      summary: String(form.get("summary")).trim(),
    }
    const nextErrors = { name: !draft.name, reference: !draft.reference }
    const firstInvalid = fieldOrder.find((field) => nextErrors[field])
    if (firstInvalid) {
      // Commit the accessible description before focus moves to the field.
      flushSync(() => setErrors(nextErrors))
      const input = editor.elements.namedItem(firstInvalid)
      if (input instanceof HTMLInputElement) input.focus()
      return
    }

    setMatter(draft)
    if (summaryRegion.current) summaryRegion.current.scrollTop = 0
    setFeedback(saveMessage)
    setOpen(false)
  }

  return (
    <section aria-labelledby={`${id}-matter`} className="mx-auto w-full max-w-xl text-start">
      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="border-bs-2 border-bs-primary rounded-t-[inherit] p-5 sm:p-7">
          <p className="font-mono text-xs tracking-wide text-muted-foreground">
            <bdi>{matter.reference}</bdi>
          </p>
          <h2 id={`${id}-matter`} className="mt-2 wrap-anywhere font-serif text-2xl font-medium tracking-tight">
            <bdi>{matter.name}</bdi>
          </h2>
          <div className="mt-3 max-w-prose space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
              <span id={`${id}-saved-summary`} className="font-medium">Summary</span>
              <span
                id={`${id}-summary-scroll`}
                className={summaryOverflows ? "text-xs text-muted-foreground" : "invisible text-xs"}
              >
                Scroll to read more
              </span>
            </div>
            <div className="relative">
              <div
                ref={summaryRegion}
                role="region"
                aria-labelledby={`${id}-saved-summary`}
                aria-describedby={summaryOverflows ? `${id}-summary-scroll` : undefined}
                tabIndex={summaryOverflows ? 0 : undefined}
                className="h-[6lh] overflow-y-auto overscroll-y-contain rounded-md border bg-muted/30 p-2 text-sm leading-relaxed text-card-foreground"
              >
                <p ref={summaryText} dir="auto" className="wrap-anywhere whitespace-pre-wrap">
                  {matter.summary || "No summary provided."}
                </p>
              </div>
              {feedback && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 hidden rounded-md border border-foreground/50 motion-safe:block motion-safe:animate-out motion-safe:fade-out motion-safe:fill-mode-forwards motion-safe:duration-(--siui-duration-normal) motion-safe:ease-siui"
                />
              )}
            </div>
          </div>
        </div>
        <div data-slot="matter-actions" className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t bg-muted/30 px-5 py-3 sm:px-7">
          <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
              <Button className="h-auto min-h-9 max-w-full whitespace-normal">Edit matter details</Button>
            </DialogTrigger>
            <DialogContent
              data-matter-editor=""
              showCloseButton={false}
              className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-0 text-start shadow-xl sm:max-w-lg"
            >
              <form ref={editor} noValidate onSubmit={saveMatter} onReset={() => setErrors(noErrors)} className="min-w-0">
                <DialogHeader className="gap-2 border-b px-5 py-5 text-start sm:px-7">
                  <DialogTitle className="font-serif text-2xl font-medium tracking-tight">
                    Edit matter details
                  </DialogTitle>
                  <DialogDescription>Update the matter name, reference, and summary.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 px-5 py-5 sm:px-7">
                  {fieldOrder.map((field) => {
                    const { label, message, dir } = requiredFields[field]
                    const fieldId = `${id}-${field}`
                    const errorId = `${fieldId}-error`
                    const invalid = errors[field]

                    return (
                      <div key={field} className="grid min-w-0 gap-2">
                        <Label htmlFor={fieldId} className="wrap-anywhere">{label}</Label>
                        <Input
                          id={fieldId}
                          name={field}
                          dir={dir}
                          className={field === "reference" ? "font-mono text-start" : undefined}
                          defaultValue={matter[field]}
                          required
                          aria-invalid={invalid || undefined}
                          aria-describedby={invalid ? errorId : undefined}
                          onChange={(event) => {
                            if (invalid && event.currentTarget.value.trim()) {
                              setErrors((current) => ({ ...current, [field]: false }))
                            }
                          }}
                        />
                        <p id={errorId} role="status" aria-atomic="true" className="sr-only">
                          {invalid && message}
                        </p>
                        {/* Keep the full wrapped message in flow even while it is hidden. */}
                        <p
                          aria-hidden="true"
                          data-slot="matter-field-error"
                          data-visible={invalid}
                          className="invisible -my-1 flex min-w-0 items-start gap-2 rounded-sm border-s-2 border-transparent bg-muted px-2.5 py-1 text-sm font-medium text-foreground data-[visible=true]:visible data-[visible=true]:border-foreground/45 motion-safe:transition-[border-color] motion-safe:duration-(--siui-duration-normal) motion-safe:ease-siui-out motion-reduce:transition-none forced-colors:border-[CanvasText]"
                        >
                          <CircleAlert weight="fill" className="mt-0.5 size-4 shrink-0" />
                          <span dir="auto" className="min-w-0 wrap-anywhere transition-none">{message}</span>
                        </p>
                      </div>
                    )
                  })}
                  <div className="grid gap-2">
                    <Label htmlFor={`${id}-summary`}>Summary</Label>
                    <Textarea id={`${id}-summary`} name="summary" dir="auto" defaultValue={matter.summary} rows={3} className="field-sizing-fixed" />
                  </div>
                </div>
                <DialogFooter className="m-0 flex-col px-5 py-4 sm:flex-row sm:px-7">
                  <DialogClose asChild>
                    <Button type="button" variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button type="submit">Save changes</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
          <div
            data-feedback={saveMessage}
            className="grid min-w-0 max-w-full text-sm font-medium wrap-anywhere after:invisible after:col-start-1 after:row-start-1 after:content-[attr(data-feedback)]"
          >
            {/* Radix keeps explicit live regions exposed while it hides the modal background. */}
            <p role="status" aria-live="polite" className="col-start-1 row-start-1"><bdi>{feedback}</bdi></p>
          </div>
        </div>
      </div>
    </section>
  )
}
