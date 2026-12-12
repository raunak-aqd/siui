"use client";

import { useId, useRef, useState, type FormEvent } from "react";

import validationStyles from "@/components/guide/validation-field.module.css";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { CircleAlert, CircleCheck, FileText, FolderOpen, Search } from "@/lib/icons";
import styles from "./input-group.module.css";

const referenceExample = "2026-0148";
const feedback = {
  idle: { icon: Search, title: "Matter register", detail: "Find the matter before routing this notice." },
  empty: { icon: CircleAlert, title: "Error", detail: "Enter the reference after the MAT- prefix." },
  format: { icon: CircleAlert, title: "Error", detail: "Enter four digits on each side of the hyphen." },
  valid: { icon: CircleCheck, title: "Valid format", detail: "Select Find to look up the matter." },
  missing: { icon: Search, title: "No matter found", detail: "Check the reference on the cover sheet and try again." },
  found: { icon: FolderOpen, title: "Cedar Harbour lease renewal", detail: "Commercial Property · Active matter" },
} as const;

type Feedback = keyof typeof feedback;

export default function InputGroupSpecimen() {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [reference, setReference] = useState("");
  const [checked, setChecked] = useState(false);
  const [lookup, setLookup] = useState<"found" | "missing" | null>(null);
  const format = !reference ? "empty" : /^\d{4}-\d{4}$/.test(reference) ? "valid" : "format";
  const invalid = checked && format !== "valid";
  const state: Feedback = lookup ?? (checked ? format : "idle");
  const validation = invalid ? format : state === "valid" || state === "found" ? "valid" : undefined;
  const current = feedback[state];

  function findMatter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setChecked(true);
    if (format === "valid") {
      setLookup(reference === referenceExample ? "found" : "missing");
    } else {
      input.current?.focus();
    }
  }

  return (
    <section aria-labelledby={`${id}-title`} className="mx-auto w-full min-w-0 max-w-xl rounded-xl border border-border bg-card text-start text-card-foreground">
      <header className="space-y-2.5 rounded-t-xl border-b border-border bg-muted/35 px-3.5 py-4 sm:px-6 sm:py-5">
        <h3 id={`${id}-title`} className="font-serif text-xl leading-tight sm:text-2xl">Correspondence intake</h3>
        <p className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
          <FileText aria-hidden="true" className="size-4 shrink-0" />
          <bdi className="min-w-0 wrap-anywhere">Notice of assignment.pdf</bdi>
        </p>
      </header>

      <form className="space-y-4 p-3.5 sm:p-6" noValidate onSubmit={findMatter}>
        <div className="space-y-2">
          <Label htmlFor={`${id}-reference`}>Matter reference</Label>
          <InputGroup className={`${validationStyles.field} h-13 gap-1.5 px-2 sm:gap-2 sm:px-3`} data-validation={validation}>
            <InputGroupInput
              ref={input}
              id={`${id}-reference`}
              type="text"
              dir="ltr"
              className="font-mono tabular-nums rtl:text-right"
              value={reference}
              required
              autoComplete="off"
              spellCheck={false}
              aria-invalid={invalid || undefined}
              aria-describedby={invalid ? `${id}-help ${id}-status` : `${id}-help`}
              onChange={(event) => {
                setReference(event.target.value);
                setLookup(null);
              }}
            />
            <InputGroupAddon align="inline-start" className="shrink-0">
              <InputGroupText aria-hidden="true" dir="ltr" className="font-mono">MAT-</InputGroupText>
            </InputGroupAddon>
            <InputGroupAddon align="inline-end" className="shrink-0 has-[>button]:me-0">
              <InputGroupButton type="submit" variant="default" size="sm" className={`${styles.find} h-11 focus-visible:ring-0`}>
                Find
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <p id={`${id}-help`} className="text-sm text-muted-foreground">
            Example <bdi dir="ltr" className="font-mono">MAT-{referenceExample}</bdi>
          </p>
        </div>

        <div id={`${id}-status`} role="status" aria-atomic="true" className="sr-only">
          {`${state === "found" ? "Matter found. " : ""}${current.title}. ${current.detail}`}
        </div>
        <div className="grid min-w-0" aria-hidden="true">
          {/* All states size the same grid cell, including their wrapped text. */}
          {Object.entries(feedback).map(([key, { icon: Icon, title, detail }]) => (
            <div key={key} className={styles.feedback} data-feedback={key} data-current={key === state}>
              <Icon className="mt-0.5 size-4 shrink-0" />
              <div className="min-w-0 wrap-anywhere">
                <p className="font-semibold"><bdi>{title}</bdi></p>
                <p><bdi>{detail}</bdi></p>
              </div>
            </div>
          ))}
        </div>
      </form>
    </section>
  );
}
