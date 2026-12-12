"use client"

import { useId, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { useDirection } from "@/components/ui/direction"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { Clock3, FileCheck2, FolderOpen, Layers3, ShieldCheck, XIcon } from "@/lib/icons"

import styles from "./sidebar.module.css"

const queues = {
  matters: {
    label: "Matters",
    heading: "Active matters",
    summary: "Contracts currently with the commercial legal team.",
    icon: FolderOpen,
    records: [
      { id: "MAT-0248", title: "Alder House lease renewal", status: "Redlines in review", icon: Clock3 },
      { id: "MAT-0251", title: "Northstar data processing addendum", status: "With counterparty", icon: Clock3 },
    ],
  },
  intake: {
    label: "Intake",
    heading: "Intake",
    summary: "New contract requests waiting for triage and assignment.",
    icon: Layers3,
    records: [
      { id: "REQ-0082", title: "Beacon Logistics services agreement", status: "Needs assignment", icon: Clock3 },
      { id: "REQ-0085", title: "Cedar procurement NDA", status: "Scope to confirm", icon: Clock3 },
    ],
  },
  approvals: {
    label: "Approvals",
    heading: "Approvals",
    summary: "Reviewed drafts waiting for approval before signature.",
    icon: FileCheck2,
    records: [
      { id: "MAT-0236", title: "West Quay distribution agreement", status: "Legal approval", icon: ShieldCheck },
      { id: "MAT-0241", title: "Harbor Cloud enterprise software renewal", status: "Finance approval required", icon: ShieldCheck },
    ],
  },
}

const queueOrder = ["intake", "matters", "approvals"] as const
type Queue = (typeof queueOrder)[number]

function MatterOperations() {
  const [selection, setSelection] = useState<{ queue: Queue; changed: boolean }>({
    queue: "matters",
    changed: false,
  })
  const { isMobile, open, openMobile, setOpenMobile } = useSidebar()
  const direction = useDirection()
  const expanded = isMobile ? openMobile : open
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)

  function selectQueue(queue: Queue) {
    if (queue !== selection.queue) setSelection({ queue, changed: true })
    if (isMobile) setOpenMobile(false)
  }

  return (
    <>
      <div className="flex min-w-0 items-center gap-3 border-b bg-card px-3 py-2.5">
        <SidebarTrigger
          ref={trigger}
          type="button"
          className={`${styles.toggle} size-11 md:size-9`}
          aria-label="Toggle matter navigation"
          aria-controls={!isMobile || openMobile ? `${id}-navigation` : undefined}
          aria-describedby={`${id}-${selection.queue}`}
          aria-expanded={expanded}
          aria-keyshortcuts="Control+B Meta+B"
        />
        <p className="text-sm font-semibold">Commercial legal</p>
      </div>

      <div className={styles.split}>
        <Sidebar
          collapsible="icon"
          side={direction === "rtl" ? "right" : "left"}
          dir={direction}
          onMobileCloseAutoFocus={(event) => {
            event.preventDefault()
            if (trigger.current?.getAttribute("aria-expanded") === "false") {
              trigger.current.focus({ preventScroll: true })
            }
          }}
        >
          {isMobile && (
            <SidebarHeader className="flex-row items-center justify-between gap-3 border-b px-4 py-2.5">
              <p className="text-sm font-semibold">Commercial legal</p>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={`${styles.toggle} size-11`}
                aria-label="Close matter navigation"
                onClick={() => setOpenMobile(false)}
              >
                <XIcon aria-hidden="true" />
              </Button>
            </SidebarHeader>
          )}
          <SidebarContent>
            <nav className={styles.navigation} id={`${id}-navigation`} aria-label="Matter navigation">
              <SidebarGroup>
                <SidebarGroupLabel className={styles.groupLabel}>Work queues</SidebarGroupLabel>
                <SidebarMenu className="gap-1">
                  {queueOrder.map((key) => {
                    const { label, icon: Icon } = queues[key]
                    const current = key === selection.queue
                    return (
                      <SidebarMenuItem key={key}>
                        <SidebarMenuButton
                          type="button"
                          className={styles.menuButton}
                          isActive={current}
                          aria-current={current ? "true" : undefined}
                          onClick={() => selectQueue(key)}
                          tooltip={{ children: label, side: direction === "rtl" ? "left" : "right", sideOffset: 8, dir: direction }}
                        >
                          <Icon aria-hidden="true" />
                          <span className={styles.menuLabel}>{label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroup>
            </nav>
          </SidebarContent>
        </Sidebar>

        <div className={styles.worklist}>
          <p className="sr-only" role="status">{selection.changed ? queues[selection.queue].heading : ""}</p>
          {queueOrder.map((key) => {
            const { heading, summary, records } = queues[key]
            const current = key === selection.queue
            return (
              <section
                key={key}
                className={styles.queue}
                aria-labelledby={`${id}-${key}`}
                aria-hidden={!current}
              >
                <h3 id={`${id}-${key}`} className="text-xl font-semibold tracking-tight">{heading}</h3>
                <p className="mt-1 text-sm text-muted-foreground"><bdi>{summary}</bdi></p>
                <ul
                  role="list"
                  className="mt-4 divide-y rounded-lg border bg-card"
                  data-siui-stagger={current && selection.changed ? "" : undefined}
                >
                  {records.map(({ id, title, status, icon: Icon }) => (
                    <li key={id} className="px-3 py-2.5">
                      <p className="text-sm font-medium"><bdi>{title}</bdi></p>
                      <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <bdi className="font-mono">{id}</bdi>
                        <span className="flex items-start gap-1.5">
                          <Icon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                          {status}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      </div>
    </>
  )
}

export default function SidebarSpecimen() {
  return (
    <SidebarProvider className={styles.frame}>
      <MatterOperations />
    </SidebarProvider>
  )
}
