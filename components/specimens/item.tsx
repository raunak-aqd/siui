"use client";

import { useId, useState } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";

import { IconTransition } from "@/components/motion/icon-transition";
import { Button } from "@/components/ui/button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, FileText, Layers3 } from "@/lib/icons";

import styles from "./item.module.css";

const evidence = [
  {
    id: "EV-012",
    title: "Executed lease and renewal clause",
    source: "Signed lease",
    location: "§ 8.2",
    excerpt: "The tenant may exercise its renewal option by delivering written notice to the landlord’s registered office at least 90 days before expiry.",
  },
  {
    id: "EV-014",
    title: "Renewal notice and proof of delivery to the landlord’s registered office",
    source: "Courier receipt",
    location: "8 Dec 2026",
    excerpt: "Delivery accepted at the landlord’s registered office by M. Hassan at 10:42 local time. The envelope was marked ‘Rivermark lease renewal notice.’",
  },
  {
    id: "EV-015",
    title: "Landlord receipt acknowledgment",
    source: "Email",
    location: "9 Dec 2026",
    excerpt: "We acknowledge receipt of the renewal notice delivered yesterday for the Rivermark lease. We have forwarded it to our property team.",
  },
];

const initialBundle = ["EV-012"];
const actionClass = "min-h-11";

function EvidenceRow({ record, included, onToggle }: {
  record: (typeof evidence)[number];
  included: boolean;
  onToggle: () => void;
}) {
  const id = useId();

  return (
    <Item role="listitem" variant="outline" className={styles.record}>
      <ItemMedia variant="icon" aria-hidden="true" className="size-10 rounded-md border bg-muted/50 text-muted-foreground">
        <FileText className="size-5" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle><bdi>{record.title}</bdi></ItemTitle>
        <ItemDescription className="flex flex-wrap gap-x-2 gap-y-0.5 text-xs">
          <bdi dir="ltr" className="font-mono">{record.id}</bdi>
          <bdi>{record.source} · {record.location}</bdi>
        </ItemDescription>
      </ItemContent>
      <ItemActions className={styles.actions}>
        <Popover>
          <PopoverTrigger asChild>
            <Button type="button" variant="ghost" className={actionClass} aria-label={`Excerpt for ${record.title}`}>
              Excerpt
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            sideOffset={8}
            collisionPadding={12}
            aria-labelledby={`${id}-title`}
            aria-describedby={`${id}-excerpt`}
            className="w-80 max-w-(--radix-popover-content-available-width) max-h-(--radix-popover-content-available-height) overflow-auto p-4 text-start"
          >
            <div className="grid gap-1">
              <p className="text-xs text-muted-foreground"><bdi>{record.source} · {record.location}</bdi></p>
              <h4 id={`${id}-title`} className="font-semibold wrap-anywhere"><bdi>{record.title}</bdi></h4>
            </div>
            <blockquote id={`${id}-excerpt`} className="border-s-2 ps-3 leading-relaxed text-muted-foreground">
              <bdi>{record.excerpt}</bdi>
            </blockquote>
            <PopoverPrimitive.Close asChild>
              <Button type="button" variant="outline" className={`${actionClass} self-end`}>Close</Button>
            </PopoverPrimitive.Close>
          </PopoverContent>
        </Popover>
        <Button
          type="button"
          variant={included ? "default" : "outline"}
          className={`${actionClass} aria-pressed:border-(--siui-state-indicator) aria-pressed:focus-visible:border-transparent`}
          aria-label={`Include ${record.title} in bundle`}
          aria-pressed={included}
          onClick={onToggle}
        >
          <IconTransition active={included} inactiveIcon={<Layers3 />} activeIcon={<Check />} />
          Include
        </Button>
      </ItemActions>
    </Item>
  );
}

export default function ItemSpecimen() {
  const id = useId();
  const [bundle, setBundle] = useState(initialBundle);

  return (
    <section aria-labelledby={id} className={`${styles.register} mx-auto grid max-w-3xl gap-4 text-start`}>
      <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div className="grid gap-1">
          <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-muted-foreground">
            <bdi>Rivermark lease renewal</bdi>
            <bdi dir="ltr" className="font-mono text-xs">MAT-0247</bdi>
          </p>
          <h3 id={id} className="text-xl font-semibold tracking-tight">Evidence register</h3>
        </div>
        <p role="status" aria-atomic="true" className="rounded-md bg-muted px-2.5 py-1.5 text-xs font-medium tabular-nums">
          <bdi><span key={bundle.length} data-updated={bundle !== initialBundle ? "" : undefined} className={styles.count}>{bundle.length}</span>{` of ${evidence.length} in filing bundle`}</bdi>
        </p>
      </header>

      <ItemGroup aria-label="Evidence on file" className="gap-2.5">
        {evidence.map((record) => (
          <EvidenceRow
            key={record.id}
            record={record}
            included={bundle.includes(record.id)}
            onToggle={() => setBundle((current) => current.includes(record.id)
              ? current.filter((reference) => reference !== record.id)
              : [...current, record.id])}
          />
        ))}
      </ItemGroup>
    </section>
  );
}
