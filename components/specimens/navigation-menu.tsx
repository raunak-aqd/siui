"use client"

import { useSyncExternalStore } from "react"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import { ArrowRight, Check, CircleAlert, FileText, FolderOpen, ShieldCheck } from "@/lib/icons"

const overview = "harborline-overview"
const reviewViews = [
  {
    id: "harborline-issues",
    name: "Open issues",
    description: "Clauses awaiting a decision",
    icon: CircleAlert,
    detail: "Confirm the liability cap and incident notice window with procurement.",
  },
  {
    id: "harborline-drafts",
    name: "Drafts and redlines",
    description: "Latest counterparty revisions",
    icon: FileText,
    detail: "Version 4 includes Harborline’s revisions to the service levels.",
  },
  {
    id: "harborline-approvals",
    name: "Approval history",
    description: "Sign-offs and pending approvals",
    icon: ShieldCheck,
    detail: "Finance cleared pricing. Privacy sign-off is pending.",
  },
]

function subscribeToFragment(onChange: () => void) {
  window.addEventListener("hashchange", onChange)
  return () => window.removeEventListener("hashchange", onChange)
}

const destinationClass = "scroll-mt-24 rounded-sm focus-visible:outline-offset-4 target:bg-accent target:text-accent-foreground"

export default function NavigationMenuSpecimen() {
  const fragment = useSyncExternalStore(subscribeToFragment, () => window.location.hash, () => "")

  return (
    <div className="@container mx-auto max-w-3xl rounded-xl border border-border bg-background text-foreground">
      <header className="flex items-start gap-3 px-3.5 py-4 sm:px-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-muted">
          <FolderOpen aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="font-mono text-xs text-muted-foreground"><bdi>MAT-2026-0418</bdi></p>
          <h3 className="mt-1 text-base font-semibold leading-snug sm:text-lg">Harborline supply agreement</h3>
        </div>
      </header>

      <div className="@container border-y border-border px-2 py-1.5 sm:px-3.5">
        <NavigationMenu activationMode="manual" aria-label="Matter navigation" viewport={false}>
          <NavigationMenuList className="flex-wrap justify-start gap-1">
            <NavigationMenuItem>
              <NavigationMenuTrigger className="min-h-11">Review views</NavigationMenuTrigger>
              <NavigationMenuContent className="max-w-[100cqi]">
                <ul className="grid w-[min(20rem,calc(100cqi-0.5rem))] gap-0.5">
                  {reviewViews.map(({ id, name, description, icon: Icon }) => {
                    const current = fragment === `#${id}`
                    return (
                      <li key={id}>
                        <NavigationMenuLink
                          active={current}
                          aria-current={current ? "location" : undefined}
                          className="group/review-view min-h-12 gap-2.5 px-2.5"
                          href={`#${id}`}
                        >
                          <Icon aria-hidden="true" className="size-4 shrink-0" />
                          <span className="min-w-0 flex-1 wrap-anywhere">
                            <span className="block font-medium">{name}</span>
                            <span className="block text-xs text-muted-foreground group-data-active/review-view:text-inherit group-active/review-view:text-inherit">
                              {description}
                            </span>
                          </span>
                          {current ? (
                            <Check aria-hidden="true" className="size-4 shrink-0" />
                          ) : (
                            <ArrowRight aria-hidden="true" className="size-4 shrink-0 rtl:rotate-180" />
                          )}
                        </NavigationMenuLink>
                      </li>
                    )
                  })}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink
                active={fragment === `#${overview}`}
                aria-current={fragment === `#${overview}` ? "location" : undefined}
                className={navigationMenuTriggerStyle({ className: "min-h-11" })}
                href={`#${overview}`}
              >
                Overview
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </div>

      <div className="space-y-4 px-3.5 py-4 sm:px-5">
        <div>
          <h4 className={`${destinationClass} text-sm font-semibold`} id={overview} tabIndex={-1}>Matter overview</h4>
          <p className="mt-1 max-w-prose text-sm leading-relaxed text-muted-foreground">
            <bdi>Legal is reviewing the renewal before procurement confirms the July order.</bdi>
          </p>
        </div>
        <div className="grid gap-3 @lg:grid-cols-3">
          {reviewViews.map(({ id, name, detail }) => (
            <div className="min-w-0 rounded-lg border border-border bg-card px-3 py-2.5" key={id}>
              <h4 className={`${destinationClass} text-sm font-semibold`} id={id} tabIndex={-1}>{name}</h4>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground"><bdi>{detail}</bdi></p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
