"use client"

import { useId, useState } from "react"

import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarPortal,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/ui/menubar"
import { CircleCheck, Download, FileText } from "@/lib/icons"

import styles from "./menubar.module.css"

const versions = {
  working: {
    label: "Working draft",
    clause: "The supplier must notify Northstar of a security incident without undue delay.",
  },
  proposed: {
    label: "Proposed wording",
    clause: "The supplier must notify Northstar within 24 hours of discovering a security incident and provide daily updates until containment.",
  },
} as const

const note = "Confirm that the supplier can meet the 24-hour notice period."
const outcomes = {
  initial: "No actions taken in this session.",
  excerpt: "The current clause excerpt is ready for download.",
  memo: "The review memo is ready for download.",
  reviewed: "Clause 8.2 was marked reviewed.",
  reopened: "Clause 8.2 was reopened for review.",
  noteHidden: "Reviewer note hidden from the document view.",
  noteShown: "Reviewer note shown in the document view.",
  working: "Showing the working draft of Clause 8.2.",
  proposed: "Showing counsel’s proposed wording for Clause 8.2.",
} as const

function StateSlot({ current, options }: { current: string; options: readonly string[] }) {
  return (
    <span className={styles.slot}>
      {options.map((option) => (
        <span key={option} className={styles.copy} aria-hidden={option !== current}>
          <bdi>{option}</bdi>
        </span>
      ))}
    </span>
  )
}

function textDownload(text: string) {
  return `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`
}

export default function MenubarSpecimen() {
  const releaseHold = useId()
  const [reviewed, setReviewed] = useState(false)
  const [showNote, setShowNote] = useState(true)
  const [version, setVersion] = useState<keyof typeof versions>("working")
  const [outcome, setOutcome] = useState<keyof typeof outcomes>("initial")

  const currentVersion = versions[version]
  const reviewStatus = reviewed ? "Reviewed" : "In review"
  const excerpt = `Northstar supplier agreement · MAT-26-041\nClause 8.2 · Incident notification\n${currentVersion.label}\n\n${currentVersion.clause}\n`
  const memo = `${excerpt}\nReview status: ${reviewStatus}\nReviewer note: ${note}\n`

  return (
    <div className="mx-auto max-w-xl overflow-hidden rounded-xl border bg-background text-foreground">
      <header className="flex items-start gap-3 px-3 py-4 sm:px-5">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg border bg-muted">
          <FileText aria-hidden="true" className="size-5" weight="duotone" />
        </span>
        <div className="min-w-0">
          <p className="font-mono text-xs text-muted-foreground"><bdi>MAT-26-041</bdi></p>
          <h3 className="mt-1 text-base leading-snug font-semibold"><bdi>Northstar supplier agreement</bdi></h3>
        </div>
      </header>

      <Menubar aria-label="Agreement actions" loop className="rounded-none border-x-0 bg-muted/45 px-2 sm:px-4">
        <MenubarMenu>
          <MenubarTrigger>Document</MenubarTrigger>
          <MenubarContent>
            <MenubarSub>
              <MenubarSubTrigger className="gap-2">
                <Download aria-hidden="true" className="size-4 shrink-0" />
                Download
              </MenubarSubTrigger>
              <MenubarPortal>
                <MenubarSubContent sideOffset={4}>
                  <MenubarItem asChild onSelect={() => setOutcome("excerpt")}>
                    <a href={textDownload(excerpt)} download="northstar-clause-8-2.txt">Clause excerpt</a>
                  </MenubarItem>
                  <MenubarItem asChild onSelect={() => setOutcome("memo")}>
                    <a href={textDownload(memo)} download="northstar-review-memo.txt">Review memo</a>
                  </MenubarItem>
                </MenubarSubContent>
              </MenubarPortal>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarGroup>
              <MenubarItem disabled aria-describedby={releaseHold}>Release for signature</MenubarItem>
              <MenubarLabel id={releaseHold} className="max-w-36 text-xs font-normal text-muted-foreground">
                Counterparty confirmation pending
              </MenubarLabel>
            </MenubarGroup>
          </MenubarContent>
        </MenubarMenu>

        <MenubarMenu>
          <MenubarTrigger>Review</MenubarTrigger>
          <MenubarContent>
            <MenubarItem disabled={reviewed} onSelect={() => {
              setReviewed(true)
              setOutcome("reviewed")
            }}>
              Mark clause reviewed
            </MenubarItem>
            <MenubarItem disabled={!reviewed} onSelect={() => {
              setReviewed(false)
              setOutcome("reopened")
            }}>
              Reopen clause review
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>

        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem
              checked={showNote}
              onSelect={(event) => event.preventDefault()}
              onCheckedChange={(checked) => {
                setShowNote(checked)
                setOutcome(checked ? "noteShown" : "noteHidden")
              }}
            >
              Show reviewer note
            </MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarRadioGroup
              aria-label="Clause version"
              value={version}
              onValueChange={(value) => {
                const next = value === "proposed" ? "proposed" : "working"
                setVersion(next)
                setOutcome(next)
              }}
            >
              <MenubarRadioItem value="working">Working draft</MenubarRadioItem>
              <MenubarRadioItem value="proposed">Proposed wording</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>

      <div className="p-3 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="font-mono text-xs text-muted-foreground"><bdi>Clause 8.2</bdi></p>
          <div className="rounded-full border bg-muted px-2 py-0.5 text-xs font-medium">
            <StateSlot current={reviewStatus} options={["In review", "Reviewed"]} />
          </div>
        </div>
        <h4 className="mt-2 text-base font-semibold"><bdi>Incident notification</bdi></h4>
        <blockquote className="mt-2 border-s-2 border-border ps-3 text-sm leading-6">
          <StateSlot current={currentVersion.clause} options={[versions.working.clause, versions.proposed.clause]} />
        </blockquote>
        <div className="mt-4 rounded-md bg-muted/60 px-3 py-2 text-sm">
          <p className="mb-1 text-xs font-semibold"><bdi>Reviewer note</bdi></p>
          <div className="text-muted-foreground">
            <StateSlot current={showNote ? note : "Hidden in this view."} options={[note, "Hidden in this view."]} />
          </div>
        </div>
      </div>

      <div className="flex items-start gap-2 border-t bg-muted/45 px-3 py-3 text-sm sm:px-5">
        <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <p className="mb-0.5 text-xs font-semibold"><bdi>Last action</bdi></p>
          <div role="status" className="text-muted-foreground">
            <StateSlot current={outcomes[outcome]} options={Object.values(outcomes)} />
          </div>
        </div>
      </div>
    </div>
  )
}
