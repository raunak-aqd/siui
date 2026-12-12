"use client"

import { useId, useRef, useState, type FormEvent } from "react"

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

const initialMatter = {
  name: "Alder House lease",
  reference: "MAT-0248",
  summary: "Review the draft lease and prepare comments for the client.",
}

export default function DialogSpecimen() {
  const id = useId()
  const [matter, setMatter] = useState(initialMatter)
  const [open, setOpen] = useState(false)
  const [feedback, setFeedback] = useState("")
  const saved = useRef(false)

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      saved.current = false
      setFeedback("")
    }
    setOpen(nextOpen)
  }

  function saveMatter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setMatter({
      name: String(form.get("name")).trim(),
      reference: String(form.get("reference")).trim(),
      summary: String(form.get("summary")).trim(),
    })
    saved.current = true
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
          {matter.summary && (
            <p dir="auto" className="mt-2 max-w-prose wrap-anywhere text-sm leading-relaxed text-muted-foreground">
              {matter.summary}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t bg-muted/30 px-5 py-3 sm:px-7">
          <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
              <Button>Edit matter details</Button>
            </DialogTrigger>
            <DialogContent
              data-matter-editor=""
              showCloseButton={false}
              className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-0 text-start shadow-xl sm:max-w-lg motion-reduce:animate-none!"
              onCloseAutoFocus={() => {
                if (saved.current) setFeedback("Matter details saved.")
              }}
            >
              <form onSubmit={saveMatter} className="min-w-0">
                <DialogHeader className="gap-2 border-b px-5 py-5 text-start sm:px-7">
                  <DialogTitle className="font-serif text-2xl font-medium tracking-tight">
                    Edit matter details
                  </DialogTitle>
                  <DialogDescription>Update the matter name, reference, and summary.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 px-5 py-5 sm:px-7">
                  <div className="grid gap-2">
                    <Label htmlFor={`${id}-name`}>Matter name</Label>
                    <Input id={`${id}-name`} name="name" dir="auto" defaultValue={matter.name} required pattern={String.raw`.*\S.*`} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={`${id}-reference`}>Reference</Label>
                    <Input id={`${id}-reference`} name="reference" dir="ltr" className="font-mono text-start" defaultValue={matter.reference} required pattern={String.raw`.*\S.*`} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={`${id}-summary`}>Summary</Label>
                    <Textarea id={`${id}-summary`} name="summary" dir="auto" defaultValue={matter.summary} rows={3} />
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
          <p role="status" className="text-sm font-medium">{feedback}</p>
        </div>
      </div>
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          [data-slot="dialog-overlay"]:has(+ [data-matter-editor]) {
            animation: none;
          }
        }
      `}</style>
    </section>
  )
}
