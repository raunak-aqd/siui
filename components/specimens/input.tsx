"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { cn } from "cn";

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
          <InputGroup>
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
                <CircleAlert aria-hidden="true" data-slot="field-error-icon" weight="fill" className="text-foreground" />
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
          <div className="relative">
            <p id={`${id}-feedback`} role="status" aria-atomic="true" className="sr-only">
              {feedback && messages[feedback]}
            </p>
            {/* Overlapping grid items reserve the height of the longest wrapped message. */}
            <div aria-hidden="true" data-slot="matter-number-feedback" className="grid min-w-0">
              {Object.entries(messages).map(([state, message]) => {
                const success = state === "valid";

                return (
                  <p
                    key={state}
                    data-feedback={state}
                    data-current={state === feedback}
                    className={cn(
                      "invisible col-start-1 row-start-1 -my-1.5 flex min-w-0 items-start gap-2 self-start rounded-sm border-s-2 px-2.5 py-1.5 text-sm text-foreground data-[current=true]:visible",
                      "transition-none motion-safe:translate-y-0.5 motion-safe:duration-(--siui-duration-normal) motion-safe:ease-siui motion-safe:data-[current=true]:translate-y-0 motion-safe:data-[current=true]:transition-[translate]",
                      success
                        ? "border-transparent"
                        : "border-foreground/45 bg-muted font-medium forced-colors:border-[CanvasText]",
                    )}
                  >
                    {success && (
                      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-muted">
                        <CircleCheck className="size-4" />
                      </span>
                    )}
                    <span className="min-w-0 wrap-anywhere">{message}</span>
                  </p>
                );
              })}
            </div>
          </div>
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
