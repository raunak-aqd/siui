"use client"

import { useId, useState } from "react"

import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block"
import { Switch } from "@/components/ui/switch"
import { FileText } from "@/lib/icons"

const caseExport = {
  matterId: "MAT-0427",
  matterName: "North Pier lease dispute",
  counterparty: "شركة الميناء",
  exportType: "disclosure_handoff",
  documentVersion: 4,
  exhibitVerified: true,
  evidenceRef: "MAT-0427/disclosure/exhibits/EX-014-North-Pier-Lease-Variation-executed-v04.pdf",
  handoffNote: "Exhibit 14 matches the signed lease variation. Attach the final exhibit index to the disclosure record.",
}

const json = JSON.stringify(caseExport, null, 2)
const fields = Object.entries(caseExport)

export default function CodeBlockSpecimen() {
  const headingId = useId()
  const filenameId = useId()
  const codeId = useId()
  const wrapId = useId()
  const [wrap, setWrap] = useState(false)

  return (
    <section aria-labelledby={headingId} className="mx-auto grid max-w-2xl min-w-0 gap-4">
      <header>
        <h3 id={headingId} className="text-base font-semibold">Disclosure handoff</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          <bdi>Copy this case export into the disclosure review record.</bdi>
        </p>
      </header>
      <CodeBlock className="border-border bg-background dark:bg-background">
        <CodeBlockHeader className="min-h-14 border-b border-border bg-muted/40 py-2">
          <CodeBlockTitle id={filenameId} className="flex min-w-0 items-center gap-2">
            <FileText aria-hidden="true" className="me-0 size-4 shrink-0 text-muted-foreground" />
            <bdi dir="ltr" className="truncate font-mono text-xs">case.json</bdi>
          </CodeBlockTitle>
          <CodeBlockActions className="me-0 gap-2 [&>[data-slot=code-block-copy-feedback]]:order-first [&>[data-slot=code-block-copy-feedback]]:grid [&>[data-slot=code-block-copy-feedback]]:max-w-16 [&>[data-slot=code-block-copy-feedback]]:text-end [&>[data-slot=code-block-copy-feedback]]:text-xs">
            <CodeBlockCopyButton
              value={json}
              aria-label="Copy JSON"
              size="icon-lg"
              variant="outline"
              className="focus-visible:border-border dark:focus-visible:border-input"
            />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent id={codeId} aria-labelledby={filenameId} lineNumbers wrap={wrap} className="h-[12lh] text-xs">
          <CodeBlockLine>{"{"}</CodeBlockLine>
          {fields.map(([field, value], index) => {
            const token = JSON.stringify(value)
            return (
              <CodeBlockLine key={field}>
                <span className="font-medium">{"  "}{JSON.stringify(field)}</span>
                <span className="text-muted-foreground">{": "}</span>
                {typeof value === "string" ? (
                  <span className="text-muted-foreground">
                    {'"'}<bdi lang={field === "counterparty" ? "ar" : undefined}>{token.slice(1, -1)}</bdi>{'"'}
                  </span>
                ) : <span className="font-medium">{token}</span>}
                {index < fields.length - 1 && <span className="text-muted-foreground">,</span>}
              </CodeBlockLine>
            )
          })}
          <CodeBlockLine>{"}"}</CodeBlockLine>
        </CodeBlockContent>
        <CodeBlockFooter className="min-h-12 gap-3 border-t border-border bg-muted/40 py-2 text-xs">
          <Switch id={wrapId} size="sm" checked={wrap} onCheckedChange={setWrap} aria-controls={codeId} />
          <label htmlFor={wrapId} className="text-foreground">Wrap lines</label>
        </CodeBlockFooter>
      </CodeBlock>
    </section>
  )
}
