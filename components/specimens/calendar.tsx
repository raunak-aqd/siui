"use client";

import { useId, useState } from "react";
import type { Labels } from "react-day-picker";

import { Calendar } from "@/components/ui/calendar";
import { useDirection } from "@/components/ui/direction";
import { CircleCheck } from "@/lib/icons";

import styles from "./calendar.module.css";

const firstReviewDate = new Date(2026, 11, 14);
const lastReviewDate = new Date(2027, 0, 22);
const initialReviewDate = new Date(2026, 11, 23);
const unavailable = [
  { before: firstReviewDate },
  { after: lastReviewDate },
  { dayOfWeek: [0, 6] },
  new Date(2026, 11, 25),
  new Date(2027, 0, 1),
];
const formatReviewDate = new Intl.DateTimeFormat("en-US", { dateStyle: "full" });
const formatMonth = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });
const labels: Partial<Labels> = {
  labelGrid: (month) => `Review dates for ${formatMonth.format(month)}`,
  // Match the visible day number so voice control can target the button by its label.
  labelDayButton: (date, { today, selected }) =>
    `${today ? "Today, " : ""}${formatReviewDate.format(date)}${selected ? ", selected" : ""}`,
};

export default function CalendarSpecimen() {
  const dir = useDirection();
  const selectedLabel = useId();
  const [selected, setSelected] = useState(initialReviewDate);
  const dateLabel = formatReviewDate.format(selected);

  return (
    <div className="@container mx-auto max-w-2xl">
      <header className="mb-5">
        <p className="font-mono text-xs text-muted-foreground"><bdi>MAT-2048</bdi></p>
        <h3 className="mt-1 text-xl font-semibold tracking-tight">Defence bundle review</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          <bdi>Choose when counsel should review the draft bundle for Harbour Logistics.</bdi>
        </p>
      </header>

      <div className="grid rounded-xl border border-border @min-[34rem]:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="flex min-w-0 justify-center p-2 @min-[34rem]:p-4">
          <Calendar
            className="w-full max-w-72 rounded-lg bg-card p-0 tabular-nums [--cell-size:clamp(24px,12cqi,40px)]"
            classNames={{ week: "rdp-week mt-1.5 flex w-full [&>td]:min-w-0 [&>td]:basis-0 [&>td]:grow" }}
            dir={dir}
            mode="single"
            required
            defaultMonth={firstReviewDate}
            startMonth={firstReviewDate}
            endMonth={lastReviewDate}
            disabled={unavailable}
            selected={selected}
            onSelect={setSelected}
            fixedWeeks
            showOutsideDays={false}
            labels={labels}
          />
        </div>

        <div className="min-w-0 self-stretch rounded-b-xl border-t border-border bg-muted/60 p-3 @min-[34rem]:rounded-se-xl @min-[34rem]:rounded-es-none @min-[34rem]:border-s @min-[34rem]:border-t-0 @min-[34rem]:p-5">
          <div className="flex items-center gap-2">
            <CircleCheck aria-hidden="true" weight="duotone" className="size-5 shrink-0" />
            <h4 id={selectedLabel} className="text-sm font-medium">Selected review date</h4>
          </div>
          <div className="mt-1.5 grid text-base leading-snug font-semibold tabular-nums">
            {/* The longest eligible label reserves the wrapped height at narrow widths. */}
            <span aria-hidden="true" className="invisible [grid-area:1/1]"><bdi>{formatReviewDate.format(initialReviewDate)}</bdi></span>
            <div role="status" aria-labelledby={selectedLabel} className="min-w-0 [grid-area:1/1]">
              <bdi key={dateLabel} className={selected === initialReviewDate ? undefined : styles.dateReveal}>
                {dateLabel}
              </bdi>
            </div>
          </div>
          <div className="mt-4 border-t border-border pt-3 text-sm text-muted-foreground">
            <p><bdi>Review window <span className="font-medium text-foreground">Dec 14 – Jan 22</span></bdi></p>
            <p className="mt-1"><bdi>Weekends, Dec 25, and Jan 1 are unavailable.</bdi></p>
          </div>
        </div>
      </div>
    </div>
  );
}
