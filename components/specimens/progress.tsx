"use client";

import { useId, useState } from "react";
import { cn } from "cn";

import { NumberRoll } from "@/components/motion/number-roll";
import textSwap from "@/components/motion/text-state-swap.module.css";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckIcon, CircleCheck, FileText, MinusIcon } from "@/lib/icons";

import styles from "./progress.module.css";

const exhibits = [
  { id: "A", title: "Executed services agreement" },
  { id: "B", title: "January delivery receipts" },
  { id: "C", title: "Delay notice and response" },
  { id: "D", title: "Revised loss schedule" },
];

const reviewMessages = [
  ...exhibits.map(({ title }) => `Next for review: ${title}.`),
  "Review complete. The bundle is ready for counsel’s sign-off.",
];

function reviewCount(value: number, max: number) {
  return `${value} of ${max} exhibits reviewed`;
}

export default function ProgressSpecimen() {
  const labelId = useId();
  const [{ reviewed, outgoing }, setReview] = useState<{ reviewed: number; outgoing: number | null }>({
    reviewed: 2,
    outgoing: null,
  });
  const total = exhibits.length;
  const complete = reviewed === total;

  function changeReview(action: "advance" | "reset") {
    setReview((current) => {
      const next = action === "reset" ? 0 : Math.min(current.reviewed + 1, total);
      return next === current.reviewed ? current : { reviewed: next, outgoing: current.reviewed };
    });
  }

  return (
    <div className="mx-auto max-w-xl overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
      <header className="flex items-start gap-3 border-b border-border p-4 sm:p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-muted">
          <FileText aria-hidden="true" weight="duotone" className="size-5" />
        </span>
        <div className="min-w-0 wrap-anywhere">
          <h3 className="font-semibold">Arbitration exhibit review</h3>
          <p className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-sm text-muted-foreground">
            <bdi>Westbridge Logistics</bdi> <bdi className="font-mono text-xs">ARB-26-014</bdi>
          </p>
        </div>
      </header>

      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm font-medium">
          <span id={labelId}>Exhibits reviewed</span>
          <bdi aria-hidden="true" className="tabular-nums" data-slot="review-count">
            <NumberRoll value={reviewed} maxValue={total} /> of {total}
          </bdi>
        </div>
        <Progress
          aria-labelledby={labelId}
          className="mt-2.5 h-2"
          value={reviewed}
          max={total}
          getValueLabel={reviewCount}
        />

        <p role="status" aria-atomic="true" className="sr-only">
          {reviewCount(reviewed, total)}. {reviewMessages[reviewed]}
        </p>
        <div aria-hidden="true" className="mt-3 grid text-sm leading-relaxed">
          {reviewMessages.map((message, index) => (
            <p
              key={message}
              className={`${textSwap.copy} flex min-w-0 gap-2 ${index === total ? "font-medium" : "text-muted-foreground"}`}
              data-current={index === reviewed}
              data-outgoing={index === outgoing ? "" : undefined}
            >
              {index === total ? (
                <CircleCheck weight="duotone" className="mt-0.5 size-4 shrink-0" />
              ) : (
                <FileText className="mt-0.5 size-4 shrink-0" />
              )}
              <span className="min-w-0 wrap-anywhere"><bdi>{message}</bdi></span>
            </p>
          ))}
        </div>

        <ol role="list" aria-label="Arbitration exhibits" className="mt-4 divide-y divide-border rounded-lg border border-border">
          {exhibits.map(({ id, title }, index) => {
            const done = index < reviewed;

            return (
              <li key={id} className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2.5 py-2.5 text-sm">
                <div className="flex min-w-0 flex-1 basis-28 items-baseline gap-2">
                  <bdi className="font-mono text-xs text-muted-foreground">{id}</bdi>
                  <span className="min-w-0 wrap-anywhere">{title}</span>
                </div>
                <span className="grid min-w-0 max-w-full text-xs">
                  <span aria-hidden={!done} data-current={done} className={styles.rowState}>
                    <CheckIcon aria-hidden="true" className="size-3.5 shrink-0" /> Reviewed
                  </span>
                  <span aria-hidden={done} data-current={!done} className={cn(styles.rowState, "text-muted-foreground")}>
                    <MinusIcon aria-hidden="true" className="size-3.5 shrink-0" /> To review
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="flex flex-wrap gap-2 border-t border-border p-4 sm:flex-row sm:justify-end sm:p-5">
        <Button
          type="button"
          className="h-auto min-h-9 max-w-full py-2 text-start whitespace-normal wrap-anywhere aria-disabled:border-border aria-disabled:bg-muted aria-disabled:text-muted-foreground"
          aria-disabled={complete || undefined}
          onClick={() => changeReview("advance")}
        >
          <CheckIcon aria-hidden="true" data-icon="inline-start" />
          Mark next reviewed
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-auto min-h-9 max-w-full py-2 text-start whitespace-normal wrap-anywhere"
          onClick={() => changeReview("reset")}
        >
          Reset review
        </Button>
      </div>
    </div>
  );
}
