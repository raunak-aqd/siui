"use client";

import { useId, useRef, useState, type FormEvent } from "react";

import { ValidationFeedback } from "@/components/guide/validation-feedback";
import validationStyles from "@/components/guide/validation-field.module.css";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CircleAlert, CircleCheck, FileText } from "@/lib/icons";
import styles from "./input.module.css";

const example = "2026-0042";
const fieldClassName = "font-mono tabular-nums";
const messages = {
  empty: "Enter a matter number.",
  format: "Enter four digits on each side of the hyphen.",
  valid: "Matter number format is valid.",
};

export default function InputSpecimen() {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [number, setNumber] = useState("");
  const [checked, setChecked] = useState(false);
  const [validationAttempt, setValidationAttempt] = useState(0);
  const valid = /^[0-9]{4}-[0-9]{4}$/.test(number);
  const invalid = checked && !valid;
  const feedback = checked ? (valid ? "valid" : number ? "format" : "empty") : null;

  function validateNumber() {
    setChecked(true);
    setValidationAttempt((attempt) => attempt + 1);
  }

  function checkNumber(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    validateNumber();
    if (!valid) input.current?.focus();
  }

  function previewError(value: string) {
    setNumber(value);
    validateNumber();
  }

  function resetNumber() {
    setNumber("");
    setChecked(false);
    input.current?.focus();
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="mx-auto grid min-w-0 max-w-3xl overflow-hidden rounded-xl border border-border bg-card text-start text-card-foreground sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
    >
      <form className="min-w-0 space-y-5 p-5 sm:p-7" noValidate onSubmit={checkNumber} onReset={resetNumber}>
        <h3 id={`${id}-title`} className="font-serif text-2xl leading-tight">
          Matter number entry
        </h3>
        <div className="space-y-2">
          <Label htmlFor={`${id}-number`}>Matter number</Label>
          <InputGroup className={validationStyles.field} data-validation={feedback ?? undefined}>
            {invalid && (
              <span
                key={`${feedback}-${validationAttempt}`}
                aria-hidden="true"
                data-slot="field-error-glow"
                className={styles.errorGlow}
              />
            )}
            <InputGroupAddon>
              {invalid ? (
                <CircleAlert aria-hidden="true" data-slot="field-error-icon" weight="fill" className="text-(--siui-badge-danger-foreground)" />
              ) : feedback === "valid" ? (
                <CircleCheck aria-hidden="true" weight="fill" className="text-(--siui-badge-success-foreground)" />
              ) : (
                <FileText aria-hidden="true" />
              )}
            </InputGroupAddon>
            <InputGroupInput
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
          </InputGroup>
          <p id={`${id}-help`} className="text-sm text-muted-foreground">
            Example <bdi className="font-mono" dir="ltr">{example}</bdi>
          </p>
          <ValidationFeedback id={`${id}-feedback`} result={feedback} messages={messages} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" className="min-h-11 max-w-full">
            Check format
          </Button>
          <Button type="reset" variant="ghost" className="min-h-11">
            Reset
          </Button>
        </div>
        <fieldset className="min-w-0 space-y-2 border-t border-border pt-3">
          <legend className="pe-2 text-sm font-semibold">Validation examples</legend>
          <p className="text-sm text-muted-foreground">Replay either error to see the field glow.</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" className="min-h-11" onClick={() => previewError("")}>
              Missing value
            </Button>
            <Button type="button" variant="outline" className="min-h-11" onClick={() => previewError("2026-004")}>
              Invalid format
            </Button>
          </div>
        </fieldset>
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
        <div className="space-y-2">
          <Label htmlFor={`${id}-notes`}>Intake notes</Label>
          <Textarea id={`${id}-notes`} rows={2} />
        </div>
      </div>
    </section>
  );
}
