"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ArrowDownUp, ArrowLeftRight, ArrowUpRight, ChevronRight, House, LibraryBig, Moon, Search, Sun } from "@/lib/icons"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { IconTransition } from "@/components/motion/icon-transition"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from "@/components/ui/command"
import { DirectionProvider } from "@/components/ui/direction"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider,
  SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

import { componentDirectory, directionCookie, guideGroups, guideHome, modeCookie } from "./navigation"

type Mode = "light" | "dark"
type TextDirection = "ltr" | "rtl"

const searchGroups = [{ title: "Guide", items: [guideHome, componentDirectory] }, ...guideGroups]

function savePreference(name: string, value: string) {
  document.cookie = `${name}=${value}; path=/; max-age=31536000; samesite=lax`
}

export function GuideShell({ children, initialMode, initialDirection, initialSidebarOpen }: {
  children: ReactNode
  initialMode: Mode
  initialDirection: TextDirection
  initialSidebarOpen: boolean
}) {
  const [mode, setMode] = useState(initialMode)
  const [direction, setDirection] = useState(initialDirection)

  function toggleMode() {
    const next = mode === "dark" ? "light" : "dark"
    document.documentElement.classList.remove(mode)
    document.documentElement.classList.add(next)
    document.documentElement.style.colorScheme = next
    savePreference(modeCookie, next)
    setMode(next)
  }

  function toggleDirection() {
    const next = direction === "ltr" ? "rtl" : "ltr"
    document.documentElement.dir = next
    savePreference(directionCookie, next)
    setDirection(next)
  }

  return (
    <DirectionProvider dir={direction}>
      <TooltipProvider delayDuration={250}>
        <SidebarProvider className="siui-shell" defaultOpen={initialSidebarOpen}>
          <GuideChrome mode={mode} direction={direction} toggleMode={toggleMode} toggleDirection={toggleDirection}>
            {children}
          </GuideChrome>
        </SidebarProvider>
      </TooltipProvider>
    </DirectionProvider>
  )
}

function GuideChrome({ children, mode, direction, toggleMode, toggleDirection }: {
  children: ReactNode
  mode: Mode
  direction: TextDirection
  toggleMode: () => void
  toggleDirection: () => void
}) {
  const pathname = usePathname()
  const { open, openMobile, isMobile, setOpenMobile } = useSidebar()
  const [searchOpen, setSearchOpen] = useState(false)
  const searchTrigger = useRef<HTMLButtonElement>(null)
  const mobileSearchTrigger = useRef<HTMLButtonElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  const topbarTrigger = useRef<HTMLButtonElement>(null)

  function restoreSidebarFocus(event: Event) {
    event.preventDefault()
    const trigger = topbarTrigger.current
    // The trigger can already be expanded again if the sidebar reopened during cleanup.
    if (trigger?.getAttribute("aria-expanded") === "false" && trigger.getClientRects().length) {
      trigger.focus({ preventScroll: true })
    }
  }

  function openSearch() {
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setSearchOpen(true)
  }

  useEffect(() => {
    function handleShortcut(event: globalThis.KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        if (!searchOpen) {
          openSearch()
        }
      }
    }
    window.addEventListener("keydown", handleShortcut)
    return () => window.removeEventListener("keydown", handleShortcut)
  }, [searchOpen])

  const group = guideGroups.find(({ items }) => items.some(({ href }) => href === pathname))
  const current = group?.items.find(({ href }) => href === pathname)
  const currentTitle = pathname === componentDirectory.href ? "Components" : current?.title ?? "Home"

  function selectRoute() {
    setOpenMobile(false)
    setSearchOpen(false)
  }

  return (
    <>
      <a className="siui-skip" href="#main-content">Skip to content</a>
      <Sidebar side={direction === "rtl" ? "right" : "left"} variant="inset" dir={direction}
        inert={!isMobile && !open} aria-label="Guide sidebar" onMobileCloseAutoFocus={restoreSidebarFocus}>
        <SidebarHeader className="siui-sidebar-header">
          <div className="siui-brand-row">
            <Link className="siui-brand" href="/" onClick={selectRoute}>
              <Image src="/aqd-circle.png" width="35" height="35" alt="" />
              <span><strong>SIUI</strong><small>Design System</small></span>
            </Link>
            {isMobile && <SidebarTrigger aria-label="Close sidebar" aria-expanded={openMobile} />}
          </div>
          <Button ref={searchTrigger} variant="outline" onClick={openSearch} className="siui-search-trigger" aria-keyshortcuts="Control+K Meta+K">
            <Search aria-hidden="true" /> <span>Search guide</span><kbd aria-hidden="true">⌘ K</kbd>
          </Button>
        </SidebarHeader>
        <SidebarContent className="siui-sidebar-content">
          <nav aria-label="Guide navigation">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={pathname === "/"} className="siui-nav-home">
                      <Link href="/" aria-current={pathname === "/" ? "page" : undefined} onClick={selectRoute}>
                        <House aria-hidden="true" /> Home
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            {guideGroups.map(({ title, items }) => (
              <SidebarGroup key={title}>
                <SidebarGroupLabel>{title}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {items.map(({ href, title }) => (
                      <SidebarMenuItem key={href}>
                        <SidebarMenuButton asChild isActive={pathname === href}>
                          <Link href={href} aria-current={pathname === href ? "page" : undefined} onClick={selectRoute}>{title}</Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </nav>
        </SidebarContent>
        <SidebarFooter className="siui-sidebar-footer">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === componentDirectory.href}>
                <Link href={componentDirectory.href} aria-current={pathname === componentDirectory.href ? "page" : undefined} onClick={selectRoute}>
                  <LibraryBig aria-hidden="true" /> {componentDirectory.title}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="siui-inset">
        <header className="siui-topbar">
          <div className="siui-location">
            <SidebarTrigger ref={topbarTrigger} aria-label={!isMobile && open ? "Collapse sidebar" : "Open sidebar"}
              aria-expanded={isMobile ? openMobile : open} />
            <nav className="siui-breadcrumbs" aria-label="Breadcrumb">
              <Link href="/">Guide</Link>
              <ChevronRight aria-hidden="true" />
              {group && <>
                {group.title === "Components" ? (
                  <Link className="siui-breadcrumb-group" href={componentDirectory.href}>{group.title}</Link>
                ) : <span className="siui-breadcrumb-group">{group.title}</span>}
                <ChevronRight className="siui-breadcrumb-group" aria-hidden="true" />
              </>}
              <span aria-current="page">{currentTitle}</span>
            </nav>
          </div>
          <div className="siui-toolbar">
            <Button ref={mobileSearchTrigger} variant="ghost" size="icon" className="siui-mobile-search" aria-label="Search guide" onClick={openSearch}><Search aria-hidden="true" /></Button>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Dark mode" aria-pressed={mode === "dark"} onClick={toggleMode}>
                  <IconTransition active={mode === "dark"} inactiveIcon={<Moon />} activeIcon={<Sun />} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" className="siui-direction" aria-label={`Right-to-left layout, ${direction.toUpperCase()}`} aria-pressed={direction === "rtl"} onClick={toggleDirection}>
                  <ArrowLeftRight aria-hidden="true" /> <span>{direction.toUpperCase()}</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>{direction === "ltr" ? "Switch to right-to-left" : "Switch to left-to-right"}</TooltipContent>
            </Tooltip>
          </div>
        </header>
        <div className="siui-main" id="main-content" tabIndex={-1}>{children}</div>
      </SidebarInset>
      <GuideSearch open={searchOpen} onOpenChange={setSearchOpen} onSelect={selectRoute} restoreFocus={() => {
        const target = previousFocus.current
        const visible = (element: HTMLElement | null) => element?.isConnected && element.getClientRects().length > 0
        if (visible(target)) target?.focus()
        else if (visible(searchTrigger.current)) searchTrigger.current?.focus()
        else if (visible(mobileSearchTrigger.current)) mobileSearchTrigger.current?.focus()
      }} />
    </>
  )
}

function GuideSearch({ open, onOpenChange, onSelect, restoreFocus }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: () => void
  restoreFocus: () => void
}) {
  const router = useRouter()
  const input = useRef<HTMLInputElement>(null)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="siui-search-dialog" onOpenAutoFocus={(event) => {
        event.preventDefault()
        input.current?.focus()
      }} onCloseAutoFocus={(event) => {
        event.preventDefault()
        restoreFocus()
      }}>
        <DialogHeader>
          <DialogTitle>Search guide</DialogTitle>
          <DialogDescription className="sr-only">Find a foundation or a component. Use the arrow keys to browse results.</DialogDescription>
        </DialogHeader>
        <Command label="Search guide pages" loop>
          <CommandInput ref={input} placeholder="Find a foundation or component…" />
          <CommandList className="siui-search-results" label="Guide pages">
            <CommandEmpty>No matching pages.</CommandEmpty>
            {searchGroups.map(({ title, items }) => (
              <CommandGroup key={title} heading={title}>
                {items.map(({ title: name, href }) => (
                  <CommandItem key={href} value={name} keywords={[title, href]} onSelect={() => {
                    onSelect()
                    router.push(href)
                  }}>
                    {name}
                    <CommandShortcut><ArrowUpRight size={14} aria-hidden="true" /></CommandShortcut>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
        <div className="siui-search-keys" aria-hidden="true"><ArrowDownUp size={12} /> Navigate <kbd>↵</kbd> Open <kbd>Esc</kbd> Close</div>
      </DialogContent>
    </Dialog>
  )
}
