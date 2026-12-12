"use client"

import {
  Fragment,
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
  type MouseEvent,
  type Ref,
} from "react"

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { FileText, FolderOpen, Layers3, LibraryBig } from "@/lib/icons"

type EvidenceNode = {
  id: string
  label: string
  kind: "Workspace" | "Matter" | "Folder" | "Exhibit"
  reference?: string
  detail: string
  facts?: readonly (readonly [string, string])[]
  children?: readonly EvidenceNode[]
}

const evidence: EvidenceNode = {
  id: "matters",
  label: "Matters",
  kind: "Workspace",
  detail: "Matters you can access in the legal operations workspace.",
  children: [
    {
      id: "northline",
      label: "Northline acquisition",
      kind: "Matter",
      reference: "MAT-2024-0193",
      detail: "Share purchase · Due diligence in progress",
      children: [
        {
          id: "diligence",
          label: "Due diligence",
          kind: "Folder",
          detail: "Evidence grouped by diligence workstream.",
          children: [
            {
              id: "corporate",
              label: "Corporate records",
              kind: "Folder",
              detail: "Constitutional documents and approvals",
              children: [
                {
                  id: "minutes",
                  label: "Board minutes",
                  kind: "Folder",
                  detail: "Board and shareholder approvals",
                  children: [
                    {
                      id: "ex-14",
                      label: "Board resolution approving the share purchase agreement",
                      kind: "Exhibit",
                      reference: "EX-14",
                      detail: "PDF · 12 pages · Signed copy",
                      facts: [
                        ["Source", "Seller’s counsel, data room upload"],
                        ["Received", "18 March 2024"],
                        ["Cited in", "Disclosure letter, section 4.2"],
                      ],
                    },
                    {
                      id: "ex-15",
                      label: "Written consent of the sole shareholder",
                      kind: "Exhibit",
                      reference: "EX-15",
                      detail: "PDF · 3 pages · Signed copy",
                      facts: [
                        ["Source", "Seller’s counsel, data room upload"],
                        ["Received", "18 March 2024"],
                        ["Cited in", "Disclosure letter, section 4.3"],
                      ],
                    },
                  ],
                },
                {
                  id: "ex-09",
                  label: "Register of members",
                  kind: "Exhibit",
                  reference: "EX-09",
                  detail: "PDF · 4 pages · Certified copy",
                  facts: [
                    ["Source", "Company secretary"],
                    ["Received", "2 March 2024"],
                    ["Cited in", "Title to shares warranty"],
                  ],
                },
              ],
            },
            {
              id: "employment",
              label: "Employment",
              kind: "Folder",
              detail: "Key employee terms",
              children: [
                {
                  id: "ex-21",
                  label: "Chief technology officer service agreement",
                  kind: "Exhibit",
                  reference: "EX-21",
                  detail: "PDF · 18 pages · Executed",
                  facts: [
                    ["Source", "Target HR, data room upload"],
                    ["Received", "9 March 2024"],
                    ["Cited in", "Key employee schedule"],
                  ],
                },
              ],
            },
            {
              id: "real-estate",
              label: "Real estate",
              kind: "Folder",
              detail: "Leases and title",
              children: [
                {
                  id: "ex-30",
                  label: "Warehouse lease, Unit 4 Northline Park",
                  kind: "Exhibit",
                  reference: "EX-30",
                  detail: "PDF · 46 pages · Executed",
                  facts: [
                    ["Source", "Landlord’s solicitors"],
                    ["Received", "11 March 2024"],
                    ["Cited in", "Property report, part 2"],
                  ],
                },
              ],
            },
          ],
        },
        {
          id: "closing",
          label: "Signing and closing",
          kind: "Folder",
          detail: "Execution versions and closing deliverables.",
          children: [
            {
              id: "ex-41",
              label: "Closing checklist",
              kind: "Exhibit",
              reference: "EX-41",
              detail: "DOCX · Version 7 · Draft",
              facts: [
                ["Source", "Deal team"],
                ["Updated", "26 March 2024"],
                ["Cited in", "Completion agenda"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "harbour",
      label: "Harbour lease renewal",
      kind: "Matter",
      reference: "MAT-2024-0147",
      detail: "Lease renewal · Negotiation",
      children: [
        {
          id: "correspondence",
          label: "Landlord correspondence",
          kind: "Folder",
          detail: "Notices and responses",
          children: [
            {
              id: "ex-03",
              label: "Notice of intention to renew",
              kind: "Exhibit",
              reference: "EX-03",
              detail: "PDF · 2 pages · Served",
              facts: [
                ["Source", "Landlord’s agent"],
                ["Received", "4 February 2024"],
                ["Cited in", "Renewal timeline"],
              ],
            },
          ],
        },
      ],
    },
  ],
}

const defaultLocation = "ex-14"
const hashPrefix = "#evidence="

function flatten(node: EvidenceNode, ancestors: EvidenceNode[] = []): [string, EvidenceNode[]][] {
  const trail = [...ancestors, node]
  return [[node.id, trail], ...(node.children ?? []).flatMap((child) => flatten(child, trail))]
}

const trails = new Map(flatten(evidence))
const kindIcons = { Workspace: Layers3, Matter: LibraryBig, Folder: FolderOpen, Exhibit: FileText }

function hrefFor(node: EvidenceNode) {
  return `${hashPrefix}${node.id}`
}

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange)
  return () => window.removeEventListener("hashchange", onChange)
}

function useEvidenceTrail() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "")
  // Unknown or malformed fragments fall back to the default exhibit.
  const id = hash.startsWith(hashPrefix) ? hash.slice(hashPrefix.length) : ""
  return trails.get(id) ?? trails.get(defaultLocation)!
}

function isPlainActivation(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
}

type TrailProps = {
  trail: EvidenceNode[]
  /** A static copy that only reserves the wrapped height of this trail. */
  reserve?: boolean
  onNavigate?: () => void
  onMenuClose?: (event: Event) => void
}

function EvidenceTrail({ trail, reserve = false, onNavigate, onMenuClose }: TrailProps) {
  const current = trail[trail.length - 1]
  // Between the root and the parent. These collapse into a menu in narrow containers.
  const hidden = trail.slice(1, -2)
  const navigate = (event: MouseEvent) => {
    if (isPlainActivation(event)) onNavigate?.()
  }

  return (
    <Breadcrumb aria-label="Evidence breadcrumb">
      <BreadcrumbList>
        {trail.slice(0, -1).map((node, index) => {
          const collapses = index > 0 && index < trail.length - 2
          return (
            <Fragment key={node.id}>
              {index === 1 && hidden.length > 0 && (
                <>
                  <BreadcrumbItem className="@xl:hidden">
                    {reserve ? (
                      <span className="flex size-6 items-center justify-center">
                        <BreadcrumbEllipsis />
                      </span>
                    ) : (
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger
                          aria-label={`Show ${hidden.length} hidden ${hidden.length === 1 ? "level" : "levels"}`}
                          className="flex size-6 items-center justify-center rounded-sm transition-colors duration-(--siui-duration-normal) ease-siui hover:bg-muted hover:text-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground motion-reduce:transition-none"
                        >
                          <BreadcrumbEllipsis />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="start"
                          sideOffset={6}
                          collisionPadding={12}
                          onCloseAutoFocus={onMenuClose}
                          className="w-auto max-w-[min(20rem,calc(100vw-1.5rem))] min-w-52 p-1.5 text-start shadow-popover"
                        >
                          <DropdownMenuLabel className="px-2.5 text-xs font-normal text-muted-foreground">
                            Hidden levels
                          </DropdownMenuLabel>
                          {hidden.map((node) => {
                            const Icon = kindIcons[node.kind]
                            return (
                              <DropdownMenuItem
                                asChild
                                key={node.id}
                                className="min-h-9 gap-2.5 px-2.5"
                                onSelect={() => onNavigate?.()}
                              >
                                <a href={hrefFor(node)}>
                                  <Icon aria-hidden="true" />
                                  {node.label}
                                </a>
                              </DropdownMenuItem>
                            )
                          })}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="@xl:hidden" />
                </>
              )}
              <BreadcrumbItem className={collapses ? "hidden @xl:inline-flex" : undefined}>
                {reserve ? (
                  <span className="inline-flex min-h-6 items-center">{node.label}</span>
                ) : (
                  <BreadcrumbLink href={hrefFor(node)} onClick={navigate}>
                    {node.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              <BreadcrumbSeparator className={collapses ? "hidden @xl:flex" : undefined} />
            </Fragment>
          )
        })}
        <BreadcrumbItem>
          <BreadcrumbPage>{current.label}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

type PanelProps = {
  node: EvidenceNode
  reserve?: boolean
  headingRef?: Ref<HTMLHeadingElement>
  onNavigate?: () => void
}

function LocationPanel({ node, reserve = false, headingRef, onNavigate }: PanelProps) {
  const headingId = useId()
  const Icon = kindIcons[node.kind]
  const navigate = (event: MouseEvent) => {
    if (isPlainActivation(event)) onNavigate?.()
  }

  return (
    <section aria-labelledby={reserve ? undefined : headingId} className="min-w-0">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
        <Icon aria-hidden="true" className="size-4" />
        <span>{node.kind}</span>
        {node.reference && (
          <>
            <span aria-hidden="true">·</span>
            <bdi className="font-mono">{node.reference}</bdi>
          </>
        )}
      </p>
      <h3
        id={reserve ? undefined : headingId}
        ref={headingRef}
        tabIndex={reserve ? undefined : -1}
        className="mt-1.5 rounded-sm text-balance font-display text-xl leading-snug sm:text-2xl"
      >
        {node.label}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        <bdi>{node.detail}</bdi>
      </p>

      {node.children ? (
        <ul
          aria-label={`Contents of ${node.label}`}
          data-siui-stagger={reserve ? undefined : ""}
          className="mt-4 overflow-hidden rounded-lg border border-border"
        >
          {node.children.map((child) => {
            const ChildIcon = kindIcons[child.kind]
            return (
              <li key={child.id} className="border-b border-border last:border-b-0">
                <a
                  href={hrefFor(child)}
                  onClick={navigate}
                  className="flex min-h-14 items-center gap-3 px-3 py-2 transition-colors duration-(--siui-duration-normal) ease-siui hover:bg-accent hover:text-accent-foreground focus-visible:-outline-offset-2 motion-reduce:transition-none"
                >
                  <ChildIcon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{child.label}</span>
                    <span className="block text-xs text-muted-foreground">
                      {child.reference && (
                        <>
                          <bdi className="font-mono">{child.reference}</bdi>
                          <span aria-hidden="true"> · </span>
                        </>
                      )}
                      <bdi>{child.detail}</bdi>
                    </span>
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      ) : (
        <dl className="mt-4 overflow-hidden rounded-lg border border-border">
          {node.facts?.map(([term, value]) => (
            <div
              key={term}
              className="grid min-h-14 content-center gap-x-4 gap-y-0.5 border-b border-border px-3 py-2 last:border-b-0 @md:grid-cols-[7rem_1fr]"
            >
              <dt className="text-xs text-muted-foreground @md:text-sm">{term}</dt>
              <dd className="text-sm">
                <bdi>{value}</bdi>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}

const allTrails = [...trails.values()]

export default function BreadcrumbSpecimen() {
  const trail = useEvidenceTrail()
  const current = trail[trail.length - 1]
  const heading = useRef<HTMLHeadingElement>(null)
  const focusOnArrival = useRef(false)

  const navigate = () => {
    focusOnArrival.current = true
  }

  // Move focus to the destination heading after an in-page navigation, as a
  // route change would. Back and Forward leave focus where the browser puts it.
  useEffect(() => {
    if (!focusOnArrival.current) return
    focusOnArrival.current = false
    heading.current?.focus()
  }, [current.id])

  const closeMenu = (event: Event) => {
    // A menu link moved focus to the destination heading. Keep it there.
    if (heading.current && document.activeElement === heading.current) event.preventDefault()
  }

  return (
    <div className="@container mx-auto max-w-3xl text-start">
      <div className="overflow-hidden rounded-xl border border-border bg-background text-foreground">
        <div className="grid border-b border-border bg-muted/40 px-4 py-3 *:col-start-1 *:row-start-1 sm:px-6">
          <EvidenceTrail trail={trail} onNavigate={navigate} onMenuClose={closeMenu} />
          {allTrails.map((reserved) => (
            <div aria-hidden="true" inert className="invisible" key={reserved.at(-1)!.id}>
              <EvidenceTrail trail={reserved} reserve />
            </div>
          ))}
        </div>

        <div className="grid p-4 *:col-start-1 *:row-start-1 sm:p-6">
          <LocationPanel key={current.id} node={current} headingRef={heading} onNavigate={navigate} />
          {allTrails.map((reserved) => (
            <div aria-hidden="true" inert className="invisible" key={reserved.at(-1)!.id}>
              <LocationPanel node={reserved.at(-1)!} reserve />
            </div>
          ))}
        </div>

        <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-6">
          <bdi>Each level is a link. Back returns to the previous location.</bdi>
        </p>
      </div>
    </div>
  )
}
