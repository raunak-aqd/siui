"use client";

import { useId, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const example = "2026-0042";
const fieldClassName =
  "h-11 bg-background font-mono tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export default function InputSpecimen() {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [number, setNumber] = useState("");
  const [checked, setChecked] = useState(false);
  const valid = /^[0-9]{4}-[0-9]{4}$/.test(number);
  const invalid = checked && !valid;
  const feedback = invalid
    ? number
      ? "Enter four digits on each side of the hyphen."
      : "Enter a matter number."
    : checked
      ? "Matter number format is valid."
      : "";

  function checkNumber(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setChecked(true);
    if (!valid) input.current?.focus();
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="mx-auto grid min-w-0 max-w-3xl overflow-hidden rounded-xl border border-border bg-card text-start text-card-foreground sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
    >
      <form className="min-w-0 space-y-5 p-5 sm:p-7" noValidate onSubmit={checkNumber}>
        <h3 id={`${id}-title`} className="font-serif text-2xl leading-tight">
          Matter number entry
        </h3>
        <div className="space-y-2">
          <Label htmlFor={`${id}-number`}>Matter number</Label>
          <Input
            ref={input}
            id={`${id}-number`}
            type="text"
            dir="ltr"
            required
            autoComplete="off"
            spellCheck={false}
            className={fieldClassName}
            value={number}
            onChange={(event) => setNumber(event.target.value)}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? `${id}-help ${id}-feedback` : `${id}-help`}
          />
          <p id={`${id}-help`} className="text-sm text-muted-foreground">
            Example <bdi className="font-mono" dir="ltr">{example}</bdi>
          </p>
        </div>
        <div className="space-y-2">
          <Button type="submit" className="min-h-11 max-w-full motion-reduce:transform-none motion-reduce:translate-y-0 motion-reduce:transition-none">
            Check format
          </Button>
          <p
            id={`${id}-feedback`}
            role="status"
            aria-atomic="true"
            className={invalid ? "min-h-5 text-sm text-destructive" : "min-h-5 text-sm text-foreground"}
          >
            {feedback}
          </p>
        </div>
      </form>
      <div className="min-w-0 space-y-5 border-bs border-border bg-muted/50 p-5 sm:border-bs-0 sm:border-s sm:p-7">
        <h4 className="text-sm font-semibold">Record states</h4>
        <div className="space-y-2">
          <Label htmlFor={`${id}-assigned`}>Assigned matter number</Label>
          <Input
            id={`${id}-assigned`}
            type="text"
            dir="ltr"
            value={example}
            readOnly
            aria-describedby={`${id}-assigned-note`}
            className={fieldClassName}
          />
          <p id={`${id}-assigned-note`} className="text-sm text-muted-foreground">Read only</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${id}-pending`}>Pending matter number</Label>
          <Input
            id={`${id}-pending`}
            type="text"
            dir="ltr"
            disabled
            aria-describedby={`${id}-pending-note`}
            className={fieldClassName}
          />
          <p id={`${id}-pending-note`} className="text-sm text-muted-foreground">
            Available after intake approval.
          </p>
        </div>
      </div>
    </section>
  );
}
