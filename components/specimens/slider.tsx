"use client";

import { useId, useState } from "react";

import { Slider } from "@/components/ui/slider";
import { FileText } from "@/lib/icons";

import styles from "./slider.module.css";

const pendingPages = 240;
const minPages = 10;
const maxPages = 100;
const step = 5;

export default function SliderSpecimen() {
  const labelId = useId();
  const hintId = useId();
  const [pages, setPages] = useState([25]);
  const [adjusted, setAdjusted] = useState(false);
  const batches = Math.ceil(pendingPages / pages[0]);

  return (
    <div className="mx-auto max-w-lg rounded-xl border border-border bg-card text-card-foreground">
      <header className="flex items-start gap-3 border-b border-border p-4 sm:p-5">
        <span className="grid size-[36px] shrink-0 place-items-center rounded-lg bg-muted">
          <FileText aria-hidden="true" weight="duotone" className="size-5" />
        </span>
        <div className="min-w-0">
          <h3 className="font-semibold">Exhibit review</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            <bdi>Westbridge Logistics · {pendingPages} pages awaiting review</bdi>
          </p>
        </div>
      </header>

      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <p id={labelId} className="min-w-0 text-sm font-medium">Pages per batch</p>
          <span
            aria-hidden="true"
            data-slot="slider-value"
            className="w-[calc(3ch+1rem+2px)] rounded-md border border-border bg-muted px-2 py-1 text-center text-sm font-semibold tabular-nums"
          >
            {pages[0]}
          </span>
        </div>
        <p id={hintId} className="mt-1 text-sm text-muted-foreground">
          <bdi>Adjust in steps of {step} pages.</bdi>
        </p>
        <Slider
          className="mt-1"
          aria-labelledby={labelId}
          aria-describedby={hintId}
          aria-valuetext={`${pages[0]} pages`}
          min={minPages}
          max={maxPages}
          step={step}
          value={pages}
          onValueChange={(next) => {
            setPages(next);
            setAdjusted(true);
          }}
        />
        <div className="grid grid-cols-2 gap-3 text-xs text-muted-foreground tabular-nums">
          <span><bdi>{minPages} pages</bdi></span>
          <span className="text-end"><bdi>{maxPages} pages</bdi></span>
        </div>
      </div>

      <dl className="grid grid-cols-[minmax(0,1fr)_2ch] items-baseline gap-3 rounded-b-xl border-t border-border bg-muted px-4 py-3 text-sm tabular-nums sm:px-5">
        <dt className="text-muted-foreground">Estimated review batches</dt>
        <dd className="text-end font-semibold whitespace-nowrap">
          <span key={batches} className={adjusted ? styles.estimate : undefined}>{batches}</span>
        </dd>
      </dl>
    </div>
  );
}
