import Link from "next/link"
import { ArrowRight, ArrowUpRight, Layers3, LibraryBig } from "@/lib/icons"

import { MatterPreview } from "@/components/guide/matter-preview"
import { componentPages, foundations } from "@/components/guide/navigation"
import { Button } from "@/components/ui/button"

export default function HomePage() {
  return (
    <div className="siui-home">
      <section className="siui-hero" aria-labelledby="siui-title">
        <div className="siui-hero-copy" style={{ containerType: "inline-size" }}>
          <h1
            id="siui-title"
            style={{ fontSize: "clamp(3.25rem, 26cqi, 9rem)", letterSpacing: "-0.045em", marginInlineStart: 0 }}
          >
            <span className="block whitespace-nowrap">SIUI</span>{" "}
            <span
              className="mt-1 block whitespace-nowrap leading-tight"
              style={{ fontSize: "clamp(1.375rem, 13cqi, 4.5rem)", letterSpacing: "-0.035em" }}
            >
              Design System
            </span>
          </h1>
          <p className="siui-hero-description">
            <bdi>Foundations and interactive components for reviewing contracts, tracking decisions, and moving matters forward.</bdi>
          </p>
          <div className="siui-hero-actions">
            <Button asChild><Link href="/design/overview">Explore foundations <ArrowRight className="siui-forward" aria-hidden="true" /></Link></Button>
            <Button asChild variant="ghost"><Link href="/components">Browse components <ArrowRight className="siui-forward" aria-hidden="true" /></Link></Button>
          </div>
        </div>
        <MatterPreview />
      </section>
      <section id="library" className="siui-library" aria-labelledby="library-title">
        <div className="siui-library-intro">
          <h2 id="library-title">Inside the guide</h2>
          <p>Reference the visual tokens and try the building blocks in context.</p>
        </div>
        <div className="siui-library-grid">
          <section className="siui-library-column" aria-labelledby="foundation-library-title">
            <div className="siui-library-heading">
              <div className="siui-library-icon"><Layers3 size={18} aria-hidden="true" /></div>
              <div><h3 id="foundation-library-title">Foundations</h3><p>Tokens and interaction guidelines.</p></div>
            </div>
            <ul>{foundations.map(({ slug, title }) => <li key={slug}><Link href={`/design/${slug}`}>{title}<ArrowUpRight className="siui-forward" size={14} aria-hidden="true" /></Link></li>)}</ul>
          </section>
          <section className="siui-library-column" aria-labelledby="component-library-title">
            <div className="siui-library-heading">
              <div className="siui-library-icon"><LibraryBig size={18} aria-hidden="true" /></div>
              <div><h3 id="component-library-title">Components</h3><p>Interactive patterns for legal workflows.</p></div>
            </div>
            <ul>{componentPages.map(({ slug, title }) => <li key={slug}><Link href={`/components/${slug}`}>{title}<ArrowUpRight className="siui-forward" size={14} aria-hidden="true" /></Link></li>)}</ul>
          </section>
        </div>
      </section>
    </div>
  )
}
