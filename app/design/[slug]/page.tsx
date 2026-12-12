import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight } from "@/lib/icons"

import { FoundationExample } from "@/components/guide/foundation-examples"
import { foundations } from "@/components/guide/navigation"

type RouteProps = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return foundations.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params
  const page = foundations.find((item) => item.slug === slug)
  return page ? { title: page.title, description: page.description } : {}
}

export default async function FoundationPage({ params }: RouteProps) {
  const { slug } = await params
  const index = foundations.findIndex((item) => item.slug === slug)
  if (index === -1) notFound()

  const page = foundations[index]
  const previous = foundations[index - 1]
  const next = foundations[index + 1]

  return (
    <article className="siui-foundation">
      <header className="siui-foundation-header">
        <p className="siui-kicker">Foundations</p>
        <h1>{page.title}</h1>
        <p>{page.description}</p>
      </header>
      <FoundationExample slug={page.slug} />
      <nav aria-label="Adjacent foundations" className="siui-pagination">
        {previous && (
          <Link href={`/design/${previous.slug}`}>
            <ArrowLeft className="siui-forward" size={17} aria-hidden="true" />
            <span><small>Previous</small>{previous.title}</span>
          </Link>
        )}
        {next && (
          <Link href={`/design/${next.slug}`}>
            <span><small>Next</small>{next.title}</span>
            <ArrowRight className="siui-forward" size={17} aria-hidden="true" />
          </Link>
        )}
      </nav>
    </article>
  )
}
