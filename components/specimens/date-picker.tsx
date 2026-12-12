"use client";

import { useEffect, useId, useRef, useState, type ComponentProps } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { useDirection } from "@/components/ui/direction";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CaretDown, CircleCheck, Clock3, FileText } from "@/lib/icons";

import styles from "./date-picker.module.css";

const firstDate = new Date(2027, 0, 11);
const lastDate = new Date(2027, 1, 12);
const unavailable = [{ before: firstDate }, { after: lastDate }, { dayOfWeek: [0, 6] }];
const formatDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });
const formatFullDate = new Intl.DateTimeFormat("en-US", { dateStyle: "full" });
const placeholder = "Choose a date";
const calendarLabels: ComponentProps<typeof Calendar>["labels"] = {
  labelDayButton: (date, { today, selected }) =>
    `${today ? "Today, " : ""}${formatFullDate.format(date)}${selected ? ", selected" : ""}`,
};

function MonthLabel({ children, ...props }: ComponentProps<"span">) {
  return (
    <span {...props}>
      <span key={String(children)} className={styles.monthLabel}>{children}</span>
    </span>
  );
}

// shadcn Radix Date Picker composes a Button, Popover, and single-mode Calendar.
export default function DatePickerSpecimen() {
  const id = useId();
  const dir = useDirection();
  const popoverRef = useRef<HTMLDivElement>(null);
  const [picker, setPicker] = useState({ open: false, calendarKey: 0 });
  const [date, setDate] = useState<Date>();

  useEffect(() => {
    if (!picker.open) return;
    // A reopened surface releases its exit inertness at the mutation checkpoint.
    queueMicrotask(() => {
      const surface = popoverRef.current;
      if (surface?.dataset.state === "open" && !surface.contains(document.activeElement)) {
        surface.querySelector<HTMLButtonElement>('[role="grid"] button[tabindex="0"]')?.focus({ preventScroll: true });
      }
    });
  }, [picker.open]);

  function changeOpen(open: boolean) {
    // Start a fresh DayPicker focus cycle even if Radix still has an exit frame mounted.
    setPicker((current) => ({ open, calendarKey: current.calendarKey + Number(open) }));
  }

  function commitDate(nextDate: Date | undefined) {
    setDate(nextDate);
    changeOpen(false);
  }

  return (
    <div className="mx-auto max-w-xl rounded-xl border border-border bg-background text-start">
      <header className="flex items-start gap-3 border-b border-border p-4 sm:p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
          <FileText aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="font-mono text-xs text-muted-foreground"><bdi>MAT-3176 · Draft v3</bdi></p>
          <h3 className="mt-1 text-lg leading-tight font-semibold tracking-tight">North Quay lease renewal</h3>
          <p className="mt-1 text-sm text-muted-foreground">Outside counsel review</p>
        </div>
      </header>

      <div className="p-4 sm:p-5">
        <label id={`${id}-label`} htmlFor={`${id}-trigger`} className="block text-sm font-medium">Review date</label>
        <Popover open={picker.open} onOpenChange={changeOpen}>
          <PopoverTrigger asChild>
            <Button
              id={`${id}-trigger`}
              variant="outline"
              aria-labelledby={`${id}-label ${id}-value`}
              aria-describedby={`${id}-hint`}
              data-empty={!date}
              className="group/date-trigger mt-2 h-auto min-h-11 w-full max-w-72 justify-between gap-2 border-(--siui-field-border) px-3 py-2 text-start font-normal whitespace-normal data-[empty=true]:text-muted-foreground dark:border-(--siui-field-border)"
            >
              <span className="grid min-w-0 tabular-nums wrap-anywhere [&>span]:[grid-area:1/1]">
                <span aria-hidden="true" className="invisible"><bdi>{placeholder}</bdi></span>
                <span aria-hidden="true" className="invisible"><bdi>{formatDate.format(lastDate)}</bdi></span>
                <span id={`${id}-value`}><bdi>{date ? formatDate.format(date) : placeholder}</bdi></span>
              </span>
              <CaretDown aria-hidden="true" className="group-aria-expanded/date-trigger:rotate-180 motion-safe:transition-[rotate] motion-safe:duration-(--siui-duration-normal) motion-safe:ease-siui-in-out" />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            ref={popoverRef}
            dir={dir}
            align="start"
            sideOffset={8}
            collisionPadding={12}
            aria-labelledby={`${id}-title`}
            aria-describedby={`${id}-availability`}
            onOpenAutoFocus={(event) => event.preventDefault()}
            className="max-h-(--radix-popover-content-available-height) w-[max(12rem,var(--radix-popover-trigger-width))] max-w-(--radix-popover-content-available-width) gap-0 overflow-auto p-0 text-start"
          >
            <div className="px-3 pt-3 pb-1">
              <h4 id={`${id}-title`} className="font-semibold">Choose review date</h4>
              <p id={`${id}-availability`} className="mt-0.5 text-xs text-muted-foreground"><bdi>Weekdays, Jan 11–Feb 12</bdi></p>
            </div>
            <Calendar
              key={picker.calendarKey}
              mode="single"
              required
              dir={dir}
              autoFocus
              defaultMonth={date ?? firstDate}
              startMonth={firstDate}
              endMonth={lastDate}
              disabled={unavailable}
              selected={date}
              onSelect={commitDate}
              fixedWeeks
              showOutsideDays={false}
              labels={calendarLabels}
              components={{ CaptionLabel: MonthLabel }}
              className="w-full px-3 pb-3 [--cell-size:clamp(24px,calc((var(--radix-popover-trigger-width)-24px)/7),32px)]"
              classNames={{ week: "rdp-week mt-0.5 flex w-full [&>td]:min-w-0 [&>td]:basis-0 [&>td]:grow" }}
            />
            <div className="flex justify-end border-t border-border p-2">
              <Button variant="ghost" className="min-h-9" disabled={!date} onClick={() => commitDate(undefined)}>
                Clear date
              </Button>
            </div>
          </PopoverContent>
        </Popover>
        <p id={`${id}-hint`} className="mt-2 text-sm text-muted-foreground">
          <bdi>Available weekdays, Jan 11–Feb 12, 2027.</bdi>
        </p>
      </div>

      <div className="grid rounded-b-xl border-t border-border bg-muted/40 px-4 py-3 text-sm sm:px-5">
        <p role="status" aria-atomic="true" className="sr-only">
          {date ? `Outside counsel review scheduled for ${formatFullDate.format(date)}.` : "No review date scheduled."}
        </p>
        <div aria-hidden="true" className={`${styles.status} flex items-center gap-2 [grid-area:1/1]`} data-current={!date}>
          <Clock3 className="size-4 shrink-0" />
          <span>Awaiting a review date</span>
        </div>
        <div aria-hidden="true" className={`${styles.status} flex items-center gap-2 [grid-area:1/1]`} data-current={!!date}>
          <CircleCheck className="size-4 shrink-0" />
          <span>Review scheduled</span>
        </div>
      </div>
    </div>
  );
}
