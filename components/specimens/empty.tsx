"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Download, FileText, Search } from "@/lib/icons";

import styles from "./empty.module.css";

const inbox = [
  { id: "EV-014", title: "Executed lease renewal notice", received: "8 Dec 2026", date: "2026-12-08" },
  { id: "EV-015", title: "Landlord receipt acknowledgment", received: "9 Dec 2026", date: "2026-12-09" },
];

const actionClass = "h-auto min-h-11 max-w-full py-2.5 whitespace-normal wrap-anywhere";

function RegisterEmpty({
  active,
  title,
  description,
  media,
  children,
  reveal = false,
}: {
  active: boolean;
  title: string;
  description: string;
  media: ReactNode;
  children: ReactNode;
  reveal?: boolean;
}) {
  return (
    <Empty inert={!active} className={`${styles.state} border border-border bg-muted/35 px-3 py-6 sm:px-6`}>
      <EmptyHeader className="min-w-0 wrap-anywhere" data-reveal={active && reveal ? "" : undefined}>
        <EmptyMedia aria-hidden="true">{media}</EmptyMedia>
        <EmptyTitle role="heading" aria-level={4} className="text-base font-semibold">{title}</EmptyTitle>
        <EmptyDescription className="max-w-[34ch]"><bdi>{description}</bdi></EmptyDescription>
      </EmptyHeader>
      <EmptyContent>{children}</EmptyContent>
    </Empty>
  );
}

export default function EmptySpecimen() {
  const id = useId();
  const search = useRef<HTMLInputElement>(null);
  const [imported, setImported] = useState(false);
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const matches = imported
    ? inbox.filter(({ id, title }) => `${id} ${title}`.toLowerCase().includes(term))
    : [];

  useLayoutEffect(() => {
    // Import removes the action from the active panel and enables search.
    if (imported) search.current?.focus();
  }, [imported]);

  return (
    <section aria-labelledby={`${id}-title`} className="grid min-w-0 grid-cols-1 gap-4 text-start">
      <div className="flex min-w-0 flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="grid min-w-0 gap-1">
          <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-muted-foreground">
            <bdi>Rivermark lease renewal</bdi>
            <bdi dir="ltr" className="font-mono text-xs">MAT-0247</bdi>
          </p>
          <h3 id={`${id}-title`} className="text-xl font-semibold tracking-tight">Evidence register</h3>
        </div>
        <div className="grid w-64 min-w-0 max-w-full grid-cols-1 gap-1.5">
          <label htmlFor={`${id}-search`} className="text-sm font-medium">Search evidence</label>
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={search}
              id={`${id}-search`}
              type="search"
              placeholder="Title or reference"
              aria-controls={`${id}-results`}
              disabled={!imported}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-11 ps-9"
            />
          </div>
        </div>
      </div>

      {/* Inactive panels and rows size the same grid cell using their real wrapped content. */}
      <div id={`${id}-results`} className="grid min-w-0 grid-cols-1">
        <RegisterEmpty
          active={!imported}
          title="No evidence on file"
          description="The matter inbox has two records ready to add to this register."
          media={<div className={styles.documentStack}><FileText className="size-7" weight="duotone" /></div>}
        >
          <Button type="button" className={actionClass} onClick={() => setImported(true)}>
            <Download aria-hidden="true" data-icon="inline-start" />
            Import {inbox.length} inbox records
          </Button>
        </RegisterEmpty>

        <RegisterEmpty
          active={imported && matches.length === 0}
          title="No matching evidence"
          description="No records match your search. Clear it to see all evidence on file."
          media={<div className="grid size-11 place-items-center rounded-lg border border-border bg-background"><Search className="size-6" weight="duotone" /></div>}
          reveal
        >
          <Button
            type="button"
            className={actionClass}
            onClick={() => {
              setQuery("");
              search.current?.focus();
            }}
          >
            Clear search
          </Button>
        </RegisterEmpty>

        <ul
          aria-label="Evidence on file"
          inert={matches.length === 0}
          className={`${styles.state} ${styles.results} flex min-w-0 flex-col gap-2 rounded-xl border border-border bg-muted/35 p-3 sm:p-4`}
        >
          {inbox.map((record) => (
            <li
              key={record.id}
              inert={!matches.includes(record)}
              className="flex min-w-0 items-start gap-3 rounded-lg border border-border bg-background p-3"
            >
              <FileText aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
              <div className="grid min-w-0 gap-1 text-sm wrap-anywhere">
                <p className="font-medium"><bdi>{record.title}</bdi></p>
                <p className="flex flex-wrap items-baseline gap-x-2 text-xs text-muted-foreground">
                  <bdi dir="ltr" className="font-mono">{record.id}</bdi>
                  <bdi>Received <time dateTime={record.date}>{record.received}</time></bdi>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-1 text-sm text-muted-foreground">
        <span aria-hidden="true" className="invisible [grid-area:1/1]"><bdi>0 of {inbox.length} evidence records</bdi></span>
        <p role="status" className="[grid-area:1/1]">
          <bdi>{term && imported
              ? `${matches.length} of ${inbox.length} evidence records`
              : `${matches.length} evidence records`}</bdi>
        </p>
      </div>
    </section>
  );
}
