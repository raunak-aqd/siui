import Link from "next/link"
import type { CSSProperties, ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowRight, ChevronDown, CircleAlert, CircleCheck, Ellipsis, FileText, Search, ShieldCheck, X } from "@/lib/icons"

import { MotionExample } from "./motion-example"
import { foundations } from "./navigation"

const colors = [
  { title: "Paper", token: "--background", ink: "--foreground", utility: "bg-background", detail: "Workspace" },
  { title: "Ink", token: "--foreground", ink: "--background", utility: "text-foreground", detail: "Primary text" },
  { title: "Brand yellow", token: "--primary", ink: "--primary-foreground", utility: "bg-primary", detail: "Primary actions with ink text" },
  { title: "Interaction surface", token: "--accent", ink: "--accent-foreground", utility: "bg-accent", detail: "Active and hovered rows" },
  { title: "Muted", token: "--muted", ink: "--muted-foreground", utility: "bg-muted", detail: "Supporting surfaces" },
  { title: "Popover", token: "--popover", ink: "--popover-foreground", utility: "bg-popover", detail: "Menus and overlays" },
  { title: "Success", token: "--success-surface", ink: "--success", utility: "bg-success-surface", detail: "Label completed checks" },
  { title: "Warning", token: "--warning-surface", ink: "--warning", utility: "bg-warning-surface", detail: "Label items that need attention" },
  { title: "Destructive", token: "--destructive", ink: "--destructive-foreground", utility: "bg-destructive", detail: "Name the destructive action" },
]

const radii = [
  { title: "Small", utility: "rounded-sm", value: "6px", use: "Compact labels" },
  { title: "Medium", utility: "rounded-md", value: "8px", use: "Inputs and buttons" },
  { title: "Large", utility: "rounded-lg", value: "10px", use: "Grouped controls" },
  { title: "Extra large", utility: "rounded-xl", value: "14px", use: "Cards and dialogs" },
  { title: "2× large", utility: "rounded-2xl", value: "18px", use: "Inset workspace" },
  { title: "Full", utility: "rounded-full", value: "Pill", use: "Status badges" },
]

const shadows = [
  { title: "Surface", utility: "shadow-surface", use: "The inset work surface" },
  { title: "Popover", utility: "shadow-popover", use: "Menus and select lists" },
  { title: "Dialog", utility: "shadow-dialog", use: "Focused modal work" },
]

const spacings = [
  { step: 1, use: "Icon and label" }, { step: 2, use: "Control group" }, { step: 3, use: "Compact padding" },
  { step: 4, use: "Form field gap" }, { step: 6, use: "Panel padding" }, { step: 8, use: "Section gap" },
  { step: 12, use: "Reading layout" }, { step: 16, use: "Major section break" },
]

const icons = [
  { Icon: Search, name: "MagnifyingGlass", use: "Find a record", weight: "regular" },
  { Icon: FileText, name: "FileText", use: "Document", weight: "regular" },
  { Icon: ShieldCheck, name: "ShieldCheck", use: "Legal review", weight: "regular" },
  { Icon: CircleCheck, name: "CheckCircle", use: "Complete", weight: "duotone" },
  { Icon: CircleAlert, name: "WarningCircle", use: "Needs attention", weight: "duotone" },
  { Icon: Ellipsis, name: "DotsThree", use: "More actions", weight: "regular" },
  { Icon: ChevronDown, name: "CaretDown", use: "Expand", weight: "regular" },
  { Icon: X, name: "X", use: "Dismiss", weight: "regular" },
] as const

const layers = [
  { title: "Overlay", token: "--siui-layer-overlay", description: "Portalled dialogs, sheets, menus, and tooltips", value: 50 },
  { title: "Sticky", token: "--siui-layer-sticky", description: "Navigation and sticky headers", value: 10 },
  { title: "Base", token: "--siui-layer-base", description: "Records, documents, and inline controls", value: 0 },
]

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="siui-doc-panel">
      <h2>{title}</h2>
      {children}
    </section>
  )
}

export function FoundationExample({ slug }: { slug: (typeof foundations)[number]["slug"] }) {
  switch (slug) {
    case "overview":
      return (
        <Panel title="Workspace anatomy">
          <div className="siui-anatomy">
            <div><span /><span /><span /><span /></div>
            <div><span /><strong>Northstar renewal</strong><span /><span /></div>
          </div>
          <div className="siui-overview-notes">
            <div><h3>Navigation</h3><p>Group related destinations, keep the current page visible, and place a dismissible rail at inline start on narrow screens.</p></div>
            <div><h3>Work surface</h3><p>Keep the matter name and version above the work. Give prose a readable measure and let work queues use the available width.</p></div>
            <div><h3>Workflow state</h3><p>Pair status icons with readable labels. Keep review evidence and the relevant action close together.</p></div>
          </div>
        </Panel>
      )
    case "colors":
      return (
        <Panel title="Default theme palette">
          <div className="siui-color-grid">
            {colors.map(({ title, token, ink, utility, detail }) => (
              <div key={token} className="siui-swatch">
                <div style={{ background: `var(${token})`, color: `var(${ink})` }} aria-hidden="true">Aa</div>
                <strong>{title}</strong><code>{token}</code><p>{detail}</p><span className="sr-only">{utility}</span>
              </div>
            ))}
          </div>
          <p className="siui-panel-note">
            Ink and cream define neutral surfaces, focus, and feedback. Reserve yellow for a primary
            action or brand mark, and use labels and icons to distinguish workflow states.{" "}
            <a className="underline underline-offset-4" href="https://github.com/aqd-law/aqd-monorepo/blob/main/app/public/branding.json">aqd brand manifest</a>
          </p>
        </Panel>
      )
    case "typography":
      return (
        <Panel title="Font families">
          <div className="siui-type-grid">
            <div><div className="siui-type-sample font-display">Ag</div><div><h3>Georgia</h3><code>font-display</code><p>Page titles and editorial headings.</p></div></div>
            <div><div className="siui-type-sample font-sans">Ag</div><div><h3>Geist</h3><code>font-sans</code><p>Reading, labels, and workspace controls.</p></div></div>
            <div><div className="siui-type-sample font-mono"><bdi>0x</bdi></div><div><h3>Geist Mono</h3><code>font-mono</code><p>Record references, code, and token names.</p></div></div>
          </div>
        </Panel>
      )
    case "radius":
      return (
        <Panel title="Corner scale">
          <div className="siui-radius-grid">
            {radii.map(({ title, utility, value, use }) => (
              <div key={utility}><div className={`siui-radius-sample ${utility}`} aria-hidden="true" />
                <h3>{title}</h3><code>{utility} · {value}</code><p>{use}</p>
              </div>
            ))}
          </div>
        </Panel>
      )
    case "shadows":
      return (
        <Panel title="Elevation">
          <div className="siui-shadow-grid">
            {shadows.map(({ title, utility, use }) => (
              <div key={utility} className={utility}><h3>{title}</h3><code>{utility}</code><p>{use}</p></div>
            ))}
          </div>
        </Panel>
      )
    case "spacing":
      return (
        <Panel title="Four-pixel spacing grid">
          <div className="siui-spacing-list">
            {spacings.map(({ step, use }) => (
              <div key={step}><code>gap-{step}</code><span className="siui-spacing-bar" style={{ inlineSize: `calc(var(--spacing) * ${step})` }} /><span>{step * 4} px</span><span>{use}</span></div>
            ))}
          </div>
        </Panel>
      )
    case "motion":
      return <Panel title="Transition timing"><MotionExample /></Panel>
    case "iconography":
      return (
        <Panel title="Phosphor icons">
          <div className="siui-icon-grid">
            {icons.map(({ Icon, name, use, weight }) => (
              <div key={name} className="min-w-0">
                <Icon size={weight === "duotone" ? 16 : 18} weight={weight} aria-hidden="true" />
                <code className="wrap-anywhere">{name}</code>
                <p>{use}</p>
              </div>
            ))}
          </div>
          <p className="siui-panel-note">
            Use regular for navigation, controls, and dense rows. Use duotone at 15 px or larger
            for prominent status icons and pair them with a label. Give icon-only controls an
            accessible name and mirror directional arrows with the layout.{" "}
            <a className="underline underline-offset-4" href="https://github.com/aqd-law/aqd-monorepo/blob/main/docs/design/AQD-DESIGN.md#iconography">aqd iconography notes</a>
          </p>
        </Panel>
      )
    case "focus":
      return (
        <Panel title="Keyboard focus">
          <p className="siui-panel-note">Press <kbd>Tab</kbd> to move between the controls. The default theme uses a 2 px outline with a 2 px offset and the <code>--ring</code> color.</p>
          <div className="siui-focus-row">
            <div className="siui-focus-field"><Label htmlFor="focus-reference">Matter reference</Label><Input id="focus-reference" placeholder="MAT-0248" /></div>
            <Button asChild><Link href="/components/button">Button states <ArrowRight className="siui-forward" aria-hidden="true" /></Link></Button>
          </div>
        </Panel>
      )
    case "layers":
      return (
        <Panel title="Stacking order">
          <div className="siui-layer-list">
            {layers.map(({ title, token, description, value }, index) => (
              <div key={token} style={{ "--layer-indent": index } as CSSProperties}>
                <div><h3>{title}</h3><code>{token}</code><p>{description}</p></div>
                <Badge variant="secondary"><bdi>z = {value}</bdi></Badge>
              </div>
            ))}
          </div>
          <p className="siui-panel-note">Portals render under the document root and inherit the active color mode and text direction.</p>
        </Panel>
      )
  }
}
