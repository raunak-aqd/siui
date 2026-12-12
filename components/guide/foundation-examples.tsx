import Link from "next/link"
import type { CSSProperties, ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { ArrowRight, ChevronDown, CircleAlert, CircleCheck, Ellipsis, FileText, Search, ShieldCheck, X } from "@/lib/icons"

import { IconTransitionExample } from "./icon-transition-example"
import { MotionExample } from "./motion-example"
import { foundations } from "./navigation"

const colors = [
  { title: "Workspace", token: "--background", ink: "--foreground", utility: "bg-background", detail: "Calm neutral surface" },
  { title: "Text", token: "--foreground", ink: "--background", utility: "text-foreground", detail: "Primary text" },
  { title: "Primary Button", token: "--siui-action-background", ink: "--siui-action-foreground", utility: "Button default variant", detail: "Near-black fill with logo gold text and icons" },
  { title: "Selected controls", token: "--primary", ink: "--primary-foreground", utility: "bg-primary", detail: "Gold text and marks on ink" },
  { title: "Interaction surface", token: "--accent", ink: "--accent-foreground", utility: "bg-accent", detail: "Soft gold wash for hover and highlighting" },
  { title: "Muted", token: "--muted", ink: "--muted-foreground", utility: "bg-muted", detail: "Supporting surfaces" },
  { title: "Popover", token: "--popover", ink: "--popover-foreground", utility: "bg-popover", detail: "Menus and overlays" },
  { title: "Success", token: "--success-surface", ink: "--success", utility: "bg-success-surface", detail: "Label completed checks" },
  { title: "Warning", token: "--warning-surface", ink: "--warning", utility: "bg-warning-surface", detail: "Label items that need attention" },
  { title: "Destructive", token: "--destructive", ink: "--destructive-foreground", utility: "bg-destructive", detail: "Name the destructive action" },
]

const badgeColors = [
  { variant: "neutral", name: "Neutral", label: "Queued" },
  { variant: "info", name: "Info", label: "Assigned" },
  { variant: "success", name: "Success", label: "Verified" },
  { variant: "warning", name: "Warning", label: "Needs review" },
  { variant: "danger", name: "Danger", label: "Rejected" },
] as const

const radii = [
  { title: "Small", utility: "rounded-sm", use: "Standalone and grouped fields" },
  { title: "Medium", utility: "rounded-md", use: "Buttons and compact controls" },
  { title: "Large", utility: "rounded-lg", use: "Grouped controls and small surfaces" },
  { title: "Extra large", utility: "rounded-xl", use: "Cards and dialogs" },
  { title: "2× large", utility: "rounded-2xl", use: "Inset workspace" },
  { title: "Full", utility: "rounded-full", use: "Switches and status badges" },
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
          <section aria-labelledby="primary-button-colors" className="mt-6 border-t pt-4">
            <h3 id="primary-button-colors">Primary Button</h3>
            <p className="mt-2">
              The default Button uses near-black with text and icons in aqd logo gold. Hover uses a
              charcoal fill and pressing darkens it further. The checked default Switch shares
              the Button’s base palette. Checked and selected controls use the same ink and gold.
            </p>
            <Button asChild className="mt-3">
              <Link href="/components/button">
                Button states <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Link>
            </Button>
          </section>
          <section aria-labelledby="switch-tones" className="mt-6 border-t pt-4">
            <h3 id="switch-tones">Switch tones</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {([
                { tone: "default", label: "Default" },
                { tone: "blue", label: "Opt-in blue" },
                { tone: "ink", label: "Opt-in ink" },
              ] as const).map(({ tone, label }) => (
                <div key={tone} className="flex items-center justify-between gap-3 rounded-lg border bg-card p-3 text-card-foreground">
                  <Label htmlFor={`palette-${tone}-switch`}>{label}</Label>
                  <Switch id={`palette-${tone}-switch`} tone={tone} defaultChecked />
                </div>
              ))}
            </div>
          </section>
          <section aria-labelledby="status-badge-colors" className="mt-6 border-t pt-4">
            <h3 id="status-badge-colors">Status badge colors</h3>
            <dl className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-2">
              {badgeColors.map(({ variant, name, label }) => (
                <div key={variant} className="min-w-0 rounded-lg border bg-card p-3">
                  <dt className="text-sm font-medium">{name}</dt>
                  <dd className="mt-2">
                    <Badge variant={variant} shape="clean">{label}</Badge>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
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
            {radii.map(({ title, utility, use }) => (
              <div key={utility}><div className={`siui-radius-sample ${utility}`} aria-hidden="true" />
                <h3>{title}</h3><code>{utility}</code><p>{use}</p>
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
      return <MotionExample />
    case "iconography":
      return (
        <>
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
          <section className="siui-doc-panel" aria-labelledby="icon-transitions">
            <h2 id="icon-transitions">Icon transitions</h2>
            <IconTransitionExample />
          </section>
        </>
      )
    case "focus":
      return (
        <Panel title="Keyboard focus">
          <p className="siui-panel-note">Press <kbd>Tab</kbd> to move between the controls. The <code>--ring</code> indicator uses pale yellow in light mode and logo gold in dark mode. Light mode uses a deeper gold when the system requests more contrast. Forced colors uses system Highlight. A soft gold halo stays around the single perimeter of a focused field or group. A separate action keeps its own keyboard focus.</p>
          <div className="siui-focus-row">
            <div className="siui-focus-field"><Label htmlFor="focus-reference">Matter reference</Label><Input id="focus-reference" placeholder="MAT-0248" /></div>
            <div className="siui-focus-field">
              <Label htmlFor="focus-matter-search">Find a matter</Label>
              <InputGroup>
                <InputGroupAddon><Search aria-hidden="true" /></InputGroupAddon>
                <InputGroupInput id="focus-matter-search" placeholder="Matter name or ID" />
              </InputGroup>
            </div>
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
