"use client"

import Link from "next/link"
import { useId, useRef, useState, type FormEvent, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup,
  DropdownMenuRadioItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { ListReorderExample } from "@/components/guide/list-reorder-example"
import { PendingTabPanel, TabLoadingStatus, TabPanelSkeleton, usePendingTabsDemo } from "@/components/guide/pending-tabs-demo"
import { ValidationErrorMotion, ValidationFeedback, type ValidationResult } from "@/components/guide/validation-feedback"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { CaretDown, Ellipsis, InfoIcon, Pin } from "@/lib/icons"

import checklistStyles from "./checklist-reveal.module.css"
import styles from "./text-reveal.module.css"
import validationStyles from "./validation-field.module.css"

function SpecimenLink({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <Link className="rounded-sm underline underline-offset-4" href={`/components/${slug}`}>
      {children}
    </Link>
  )
}

function Pattern({
  title, instructions, links, children,
}: { title: string; instructions: string; links: ReactNode; children: ReactNode }) {
  const headingId = useId()

  return (
    <section className="siui-doc-panel flex min-w-0 flex-col gap-4" aria-labelledby={headingId}>
      <header>
        <h2 id={headingId} className="mb-0! text-sm!">{title}</h2>
        <p className="mt-1">{instructions}</p>
      </header>
      <div className="flex flex-1 flex-col justify-center gap-4 rounded-lg border border-border bg-muted/40 p-3 sm:p-4">
        {children}
      </div>
      <footer className="flex flex-wrap gap-x-3 gap-y-1 text-xs">{links}</footer>
    </section>
  )
}

function OverlayPattern() {
  const [sort, setSort] = useState("Newest first")

  return (
    <Pattern
      title="Overlays"
      instructions="Open each layer, then press Escape. The dialog contains focus. The menu opens from its trigger."
      links={
        <>
          <SpecimenLink slug="dialog">Dialog</SpecimenLink>
          <SpecimenLink slug="dropdown-menu">Dropdown Menu</SpecimenLink>
          <SpecimenLink slug="tooltip">Tooltip</SpecimenLink>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <Dialog>
          <DialogTrigger asChild><Button variant="outline">Review details</Button></DialogTrigger>
          <DialogContent showCloseButton={false}>
            <DialogHeader>
              <DialogTitle>Review details</DialogTitle>
              <DialogDescription>Focus enters the dialog on open and returns to Review details on close.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild><Button>Done</Button></DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline"><Ellipsis aria-hidden="true" /> Sort matters</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-36">
            <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
              <DropdownMenuRadioItem value="Newest first">Newest first</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="Oldest first">Oldest first</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" aria-label="About review dates"><InfoIcon aria-hidden="true" /></Button>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>Dates use the workspace time zone.</TooltipContent>
        </Tooltip>
      </div>
      <p role="status">Sort order: {sort}</p>
    </Pattern>
  )
}

const referenceMessages = {
  empty: "Enter a matter reference.",
  format: "Use MAT- followed by three digits.",
  valid: "Matter reference format is valid.",
}

function FeedbackPattern() {
  const id = useId()
  const field = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState("")
  const [checked, setChecked] = useState(false)
  const [validationAttempt, setValidationAttempt] = useState(0)
  const reference = value.trim()
  const valid = /^MAT-[0-9]{3}$/.test(reference)
  const invalid = checked && !valid
  const result: ValidationResult | null = checked ? (valid ? "valid" : reference ? "format" : "empty") : null

  function validate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setChecked(true)
    if (!valid) {
      setValidationAttempt((attempt) => attempt + 1)
      field.current?.focus()
    }
  }

  function reset() {
    setValue("")
    setChecked(false)
    setValidationAttempt(0)
    field.current?.focus()
  }

  return (
    <Pattern
      title="Validation feedback"
      instructions="Check the empty field, then enter MAT-042. The feedback updates in the same space as you type."
      links={<SpecimenLink slug="input">Full validation in Input</SpecimenLink>}
    >
      <form className="grid max-w-xs min-w-0 gap-2" onSubmit={validate} onReset={reset} noValidate>
        <Label htmlFor={`${id}-reference`}>Matter reference</Label>
        <div className="relative grid min-w-0 rounded-md">
          <Input
            ref={field}
            id={`${id}-reference`}
            className={validationStyles.field}
            data-validation={result ?? undefined}
            dir="ltr"
            required
            aria-invalid={invalid}
            aria-describedby={result ? `${id}-help ${id}-feedback` : `${id}-help`}
            value={value}
            onChange={(event) => {
              setValue(event.target.value)
              setValidationAttempt(0)
            }}
          />
          {invalid && validationAttempt > 0 && <ValidationErrorMotion key={validationAttempt} />}
        </div>
        <p id={`${id}-help`}>Example <bdi dir="ltr">MAT-042</bdi></p>
        <ValidationFeedback id={`${id}-feedback`} result={result} messages={referenceMessages} />
        <div className="flex flex-wrap gap-2">
          <Button type="submit">Check reference</Button>
          <Button type="reset" variant="ghost">Reset</Button>
        </div>
      </form>
    </Pattern>
  )
}

function SelectionPattern() {
  const { tabs, pendingValue } = usePendingTabsDemo("summary")

  return (
    <Pattern
      title="Selection"
      instructions="Choose a jurisdiction, then use the arrow keys on the tabs. The selected panel shows a placeholder while its content loads."
      links={<><SpecimenLink slug="select">Select</SpecimenLink><SpecimenLink slug="tabs">Tabs</SpecimenLink></>}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Label htmlFor="motion-jurisdiction">Jurisdiction</Label>
        <Select defaultValue="difc">
          <SelectTrigger id="motion-jurisdiction" className="w-32"><SelectValue /></SelectTrigger>
          <SelectContent position="popper" align="start">
            <SelectItem value="difc">DIFC</SelectItem>
            <SelectItem value="adgm">ADGM</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Tabs {...tabs}>
        <TabsList aria-label="Matter view">
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>
        <TabLoadingStatus label={pendingValue === "summary" ? "Summary" : pendingValue === "activity" ? "Activity" : undefined} />
        <PendingTabPanel
          value="summary"
          pendingValue={pendingValue}
          className="min-h-9"
          placeholder={<TabPanelSkeleton className="mt-1 h-4 w-36 max-w-full" />}
        >
          <p>Ready for legal review.</p>
        </PendingTabPanel>
        <PendingTabPanel
          value="activity"
          pendingValue={pendingValue}
          className="min-h-9"
          placeholder={<TabPanelSkeleton className="mt-1 h-4 w-40 max-w-full" />}
        >
          <p>Review requested today.</p>
        </PendingTabPanel>
      </Tabs>
    </Pattern>
  )
}

function TextRevealExample() {
  const noteId = useId()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <section className="siui-doc-panel" aria-labelledby="motion-text-reveal">
      <h2 id="motion-text-reveal">Text reveal</h2>
      <p>Open the review note to see how the heading leads the supporting text.</p>
      <Button
        type="button"
        variant="outline"
        className="group/reveal my-3"
        aria-controls={noteId}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        Review note
        <CaretDown
          aria-hidden="true"
          data-icon="inline-end"
          className="group-aria-expanded/reveal:rotate-180 transition-transform duration-(--siui-duration-normal) ease-siui-in-out motion-reduce:transition-none"
        />
      </Button>
      <span role="status" className="sr-only">{isOpen ? "Review note available." : ""}</span>
      <div className="min-w-0 rounded-lg border border-border bg-muted/40 p-3 sm:p-4">
        <div id={noteId} className={styles.copy} aria-hidden={!isOpen} inert={!isOpen}>
          <h3>Confirm the signing authority</h3>
          <p className={styles.supporting}>Check who can sign for each party before sending the agreement for approval.</p>
        </div>
      </div>
    </section>
  )
}

function StaggerExample() {
  const checklistId = useId()
  const [checklist, setChecklist] = useState<"closed" | "entering" | "open">("closed")
  const isOpen = checklist !== "closed"

  return (
    <section className="siui-doc-panel" aria-labelledby="motion-checklist">
      <h2 id="motion-checklist">Staggered entrance</h2>
      <p>Open the checklist to see the card expand as items enter in reading order. Tab into the list to settle it immediately.</p>
      <Button
        type="button"
        variant="outline"
        className="my-2 h-auto min-h-8 max-w-full"
        aria-controls={checklistId}
        aria-expanded={isOpen}
        onClick={() => setChecklist(isOpen ? "closed" : "entering")}
      >
        <span className={checklistStyles.labels}>
          <span aria-hidden={isOpen}>Show review checklist</span>
          <span aria-hidden={!isOpen}>Hide review checklist</span>
        </span>
      </Button>
      <div
        id={checklistId}
        className={checklistStyles.reveal}
        data-open={isOpen}
        aria-hidden={!isOpen}
        inert={!isOpen}
        onFocusCapture={() => setChecklist("open")}
      >
        <div className={checklistStyles.clip}>
          <ol
            className="list-decimal space-y-2 py-1 ps-5"
            data-siui-stagger={checklist === "entering" ? "" : undefined}
          >
            <li>Check <Link className="underline underline-offset-4" href="/design/spacing">spacing</Link> at narrow widths.</li>
            <li>Check <Link className="underline underline-offset-4" href="/design/focus">focus</Link> with the keyboard.</li>
            <li>Check <Link className="underline underline-offset-4" href="/design/layers">layers</Link> and focus return.</li>
            <li>Turn on right-to-left layout and check alignment.</li>
            <li>Enable reduced motion and repeat the interaction.</li>
          </ol>
        </div>
      </div>
    </section>
  )
}

export function MotionExample() {
  const [pinned, setPinned] = useState(false)

  return (
    <div className="grid gap-4">
      <section className="siui-doc-panel" aria-labelledby="motion-review">
        <h2 id="motion-review">Compare motion modes</h2>
        <p>
          <strong className="font-semibold text-foreground motion-reduce:hidden">Normal motion is active. </strong>
          <strong className="hidden font-semibold text-foreground motion-reduce:inline">Reduced motion is active. </strong>
          In Chrome DevTools, open <strong>Rendering</strong> and set <strong>Emulate CSS media feature prefers-reduced-motion</strong>.
          Repeat the same actions with <code>no-preference</code> and <code>reduce</code>. Select No emulation to restore this tab’s default.
        </p>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <OverlayPattern />
        <SelectionPattern />
        <FeedbackPattern />
        <Pattern
          title="Press and switch"
          instructions="Hold Pin matter to see its pressed fill. Its label stays steady. Toggle updates and watch the thumb travel toward inline end when checked."
          links={<><SpecimenLink slug="button">Button</SpecimenLink><SpecimenLink slug="switch">Switch</SpecimenLink></>}
        >
          <Button
            className="self-start"
            aria-pressed={pinned}
            onClick={() => setPinned((previous) => !previous)}
          >
            <Pin weight={pinned ? "fill" : "regular"} aria-hidden="true" /> Pin matter
          </Button>
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="motion-updates">Matter updates</Label>
            <Switch id="motion-updates" />
          </div>
        </Pattern>
      </div>

      <TextRevealExample />
      <StaggerExample />
      <ListReorderExample />

      <section className="siui-doc-panel" aria-labelledby="motion-timing">
        <h2 id="motion-timing">Motion timing targets</h2>
        <dl className="grid gap-3 sm:grid-cols-3">
          <div><dt className="text-sm font-medium">Press</dt><dd><code>140 ms</code></dd></div>
          <div><dt className="text-sm font-medium">Control and feedback</dt><dd><code>220 ms</code></dd></div>
          <div><dt className="text-sm font-medium">Tooltip, menu, popover</dt><dd><code>180 ms in / 140 ms out</code></dd></div>
          <div><dt className="text-sm font-medium">Dialog, sheet, drawer</dt><dd><code>240 ms in / 180 ms out</code></dd></div>
          <div><dt className="text-sm font-medium">Staggered entrance</dt><dd><code>300 ms total at most</code></dd></div>
        </dl>
        <p className="siui-panel-note">Focus and state respond to the interaction. Reduced motion keeps the same destination and skips decorative travel.</p>
      </section>
    </div>
  )
}
