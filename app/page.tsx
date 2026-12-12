import Link from "next/link"
import { ArrowRight, ArrowUpRight, Layers3, LibraryBig } from "lucide-react"

import { MatterPreview } from "@/components/guide/matter-preview"
import { componentPages, foundations } from "@/components/guide/navigation"
import { Button } from "@/components/ui/button"

export default function HomePage() {
  return (
    <div className="folio-home">
      <section className="folio-hero" aria-labelledby="folio-title">
        <div className="folio-hero-copy">
          <p className="folio-kicker">The SIUI design system</p>
          <h1 id="folio-title">Folio.</h1>
          <p className="folio-hero-deck">A design system for legal work.</p>
          <p className="folio-hero-description">A shared visual language for reviewing contracts, tracking decisions, and moving matters forward.</p>
          <div className="folio-hero-actions">
            <Button asChild><Link href="/design/overview">Explore foundations <ArrowRight className="folio-forward" aria-hidden="true" /></Link></Button>
            <Button asChild variant="ghost"><Link href="/components">Browse components <ArrowRight className="folio-forward" aria-hidden="true" /></Link></Button>
          </div>
        </div>
        <MatterPreview />
      </section>
      <section id="library" className="folio-library" aria-labelledby="library-title">
        <div className="folio-library-intro">
          <h2 id="library-title">Inside the guide</h2>
          <p>Reference the visual tokens and try the building blocks in context.</p>
        </div>
        <div className="folio-library-grid">
          <section className="folio-library-column" aria-labelledby="foundation-library-title">
            <div className="folio-library-heading">
              <div className="folio-library-icon"><Layers3 size={18} aria-hidden="true" /></div>
              <div><h3 id="foundation-library-title">Foundations</h3><p>The rules that make Folio feel consistent.</p></div>
            </div>
            <ul>{foundations.map(({ slug, title }) => <li key={slug}><Link href={`/design/${slug}`}>{title}<ArrowUpRight className="folio-forward" size={14} aria-hidden="true" /></Link></li>)}</ul>
          </section>
          <section className="folio-library-column" aria-labelledby="component-library-title">
            <div className="folio-library-heading">
              <div className="folio-library-icon"><LibraryBig size={18} aria-hidden="true" /></div>
              <div><h3 id="component-library-title">Components</h3><p>Interactive patterns for legal workflows.</p></div>
            </div>
            <ul>{componentPages.map(({ slug, title }) => <li key={slug}><Link href={`/components/${slug}`}>{title}<ArrowUpRight className="folio-forward" size={14} aria-hidden="true" /></Link></li>)}</ul>
          </section>
        </div>
      </section>
    </div>
  )
}
