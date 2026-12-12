import Link from "next/link"
import { ArrowRight, Check, ChevronDown, CircleAlert, Ellipsis, FileText, Search, ShieldCheck, X } from "lucide-react"
import type { CSSProperties, ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { MotionExample } from "./motion-example"
import { foundations } from "./navigation"

const colors = [
  { title: "Paper", token: "--background", ink: "--foreground", utility: "bg-background", detail: "Workspace" },
  { title: "Ink", token: "--foreground", ink: "--background", utility: "text-foreground", detail: "Primary text" },
  { title: "Evergreen", token: "--primary", ink: "--primary-foreground", utility: "bg-primary", detail: "Primary actions" },
  { title: "Accent", token: "--accent", ink: "--accent-foreground", utility: "bg-accent", detail: "Active and hovered rows" },
  { title: "Muted", token: "--muted", ink: "--muted-foreground", utility: "bg-muted", detail: "Supporting surfaces" },
  { title: "Popover", token: "--popover", ink: "--popover-foreground", utility: "bg-popover", detail: "Menus and overlays" },
  { title: "Success", token: "--success-surface", ink: "--success", utility: "bg-success-surface", detail: "Completed checks" },
  { title: "Warning", token: "--warning-surface", ink: "--warning", utility: "bg-warning-surface", detail: "Needs attention" },
  { title: "Destructive", token: "--destructive", ink: "--destructive-foreground", utility: "bg-destructive", detail: "Destructive actions" },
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
  { Icon: Search, name: "Search", use: "Find a record" },
  { Icon: FileText, name: "FileText", use: "Document" },
  { Icon: ShieldCheck, name: "ShieldCheck", use: "Legal review" },
  { Icon: Check, name: "Check", use: "Complete" },
  { Icon: CircleAlert, name: "CircleAlert", use: "Needs attention" },
  { Icon: Ellipsis, name: "Ellipsis", use: "More actions" },
  { Icon: ChevronDown, name: "ChevronDown", use: "Expand" },
  { Icon: X, name: "X", use: "Dismiss" },
]

const layers = [
  { title: "Overlay", token: "--folio-layer-overlay", description: "Portalled dialogs, sheets, menus, and tooltips", value: 50 },
  { title: "Sticky", token: "--folio-layer-sticky", description: "Navigation and sticky headers", value: 10 },
  { title: "Base", token: "--folio-layer-base", description: "Records, documents, and inline controls", value: 0 },
]

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="folio-doc-panel">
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
          <div className="folio-anatomy">
            <div><span /><span /><span /><span /></div>
            <div><span /><strong>Northstar renewal</strong><span /><span /></div>
          </div>
          <div className="folio-overview-notes">
            <div><h3>Navigation</h3><p>Group related destinations, keep the current page visible, and place a dismissible rail at inline start on narrow screens.</p></div>
            <div><h3>Work surface</h3><p>Keep the matter name and version above the work. Give prose a readable measure and let work queues use the available width.</p></div>
            <div><h3>Workflow state</h3><p>Pair status colors with readable labels. Keep review evidence and the relevant action close together.</p></div>
          </div>
        </Panel>
      )
    case "colors":
      return (
        <Panel title="Semantic palette">
          <div className="folio-color-grid">
            {colors.map(({ title, token, ink, utility, detail }) => (
              <div key={token} className="folio-swatch">
                <div style={{ background: `var(${token})`, color: `var(${ink})` }} aria-hidden="true">Aa</div>
                <strong>{title}</strong><code>{token}</code><p>{detail}</p><span className="sr-only">{utility}</span>
              </div>
            ))}
          </div>
        </Panel>
      )
    case "typography":
      return (
        <Panel title="Font families">
          <div className="folio-type-grid">
            <div><div className="folio-type-sample font-display">Ag</div><div><h3>Georgia</h3><code>font-display</code><p>Page titles and editorial headings.</p></div></div>
            <div><div className="folio-type-sample font-sans">Ag</div><div><h3>Geist</h3><code>font-sans</code><p>Reading, labels, and workspace controls.</p></div></div>
            <div><div className="folio-type-sample font-mono"><bdi>0x</bdi></div><div><h3>Geist Mono</h3><code>font-mono</code><p>Record references, code, and token names.</p></div></div>
          </div>
        </Panel>
      )
    case "radius":
      return (
        <Panel title="Corner scale">
          <div className="folio-radius-grid">
            {radii.map(({ title, utility, value, use }) => (
              <div key={utility}><div className={`folio-radius-sample ${utility}`} aria-hidden="true" />
                <h3>{title}</h3><code>{utility} · {value}</code><p>{use}</p>
              </div>
            ))}
          </div>
        </Panel>
      )
    case "shadows":
      return (
        <Panel title="Elevation">
          <div className="folio-shadow-grid">
            {shadows.map(({ title, utility, use }) => (
              <div key={utility} className={utility}><h3>{title}</h3><code>{utility}</code><p>{use}</p></div>
            ))}
          </div>
        </Panel>
      )
    case "spacing":
      return (
        <Panel title="Four-pixel spacing grid">
          <div className="folio-spacing-list">
            {spacings.map(({ step, use }) => (
              <div key={step}><code>gap-{step}</code><span className="folio-spacing-bar" style={{ inlineSize: `calc(var(--spacing) * ${step})` }} /><span>{step * 4} px</span><span>{use}</span></div>
            ))}
          </div>
        </Panel>
      )
    case "motion":
      return <Panel title="Transition timing"><MotionExample /></Panel>
    case "iconography":
      return (
        <Panel title="Lucide icons">
          <div className="folio-icon-grid">
            {icons.map(({ Icon, name, use }) => <div key={name}><Icon size={21} aria-hidden="true" /><code>{name}</code><p>{use}</p></div>)}
          </div>
          <p className="folio-panel-note">Use 16 px icons in controls and 20–24 px for standalone graphics. Give icon-only controls an accessible name and mirror directional arrows with the layout.</p>
        </Panel>
      )
    case "focus":
      return (
        <Panel title="Keyboard focus">
          <p className="folio-panel-note">Press <kbd>Tab</kbd> to move between the controls. Folio uses a 2 px outline with a 2 px offset and the <code>--ring</code> color.</p>
          <div className="folio-focus-row">
            <div className="folio-focus-field"><Label htmlFor="focus-reference">Matter reference</Label><Input id="focus-reference" placeholder="MAT-0248" /></div>
            <Button asChild><Link href="/components/button">Button states <ArrowRight className="folio-forward" aria-hidden="true" /></Link></Button>
          </div>
        </Panel>
      )
    case "layers":
      return (
        <Panel title="Stacking order">
          <div className="folio-layer-list">
            {layers.map(({ title, token, description, value }, index) => (
              <div key={token} style={{ "--layer-indent": index } as CSSProperties}>
                <div><h3>{title}</h3><code>{token}</code><p>{description}</p></div>
                <Badge variant="secondary"><bdi>z = {value}</bdi></Badge>
              </div>
            ))}
          </div>
          <p className="folio-panel-note">Portals render under the document root and inherit the active color mode and text direction.</p>
        </Panel>
      )
  }
}
