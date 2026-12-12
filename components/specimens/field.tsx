"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";

import validationStyles from "@/components/guide/validation-field.module.css";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CircleAlert, CircleCheck, InfoIcon } from "@/lib/icons";
import styles from "./field.module.css";

const summary = {
  draft: "Check the details before routing.",
  oneError: "Correct the highlighted field and check again.",
  twoErrors: "Correct both highlighted fields and check again.",
  ready: "Ready for conflict screening.",
};

function FieldFeedback({
  id,
  help,
  errors,
  error,
}: {
  id: string;
  help: React.ReactNode;
  errors: readonly string[];
  error: string | undefined;
}) {
  return (
    <div className={styles.feedback}>
      <FieldDescription id={`${id}-help`} data-current={!error}>
        <bdi>{help}</bdi>
      </FieldDescription>
      {errors.map((message) => (
        <FieldError
          key={message}
          id={message === error ? `${id}-error` : undefined}
          role="none"
          data-current={message === error}
          data-enter=""
          className="flex items-start gap-1.5 leading-normal text-(--siui-badge-danger-foreground)"
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span><bdi>{message}</bdi></span>
        </FieldError>
      ))}
    </div>
  );
}

const counterpartyErrors = ["Enter the counterparty’s legal name."] as const;
const referenceErrors = [
  "Enter the matter reference from intake.",
  "Use four digits, a hyphen, then four digits (for example, 2026-0148).",
] as const;

export default function FieldSpecimen() {
  const id = useId();
  const counterpartyId = `${id}-counterparty`;
  const referenceId = `${id}-reference`;
  const counterpartyInput = useRef<HTMLInputElement>(null);
  const referenceInput = useRef<HTMLInputElement>(null);
  const [counterparty, setCounterparty] = useState("Cedar Harbour LLC");
  const [reference, setReference] = useState("");
  const [review, setReview] = useState<"draft" | "checked" | "ready">("draft");

  const counterpartyError = counterparty.trim() ? undefined : counterpartyErrors[0];
  const referenceError = !reference.trim()
    ? referenceErrors[0]
    : /^[0-9]{4}-[0-9]{4}$/.test(reference)
      ? undefined
      : referenceErrors[1];
  const showCounterpartyError = review !== "draft" && Boolean(counterpartyError);
  const showReferenceError = review !== "draft" && Boolean(referenceError);
  const status = review === "ready"
    ? "ready"
    : showCounterpartyError && showReferenceError
      ? "twoErrors"
      : showCounterpartyError || showReferenceError ? "oneError" : "draft";

  function editDetails() {
    if (review === "ready") setReview("checked");
  }

  function checkDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const firstInvalid = counterpartyError ? counterpartyInput : referenceError ? referenceInput : null;

    if (firstInvalid) {
      // Publish the error relationship before focus reaches the field.
      flushSync(() => setReview("checked"));
      firstInvalid.current?.focus();
      return;
    }

    setReview("ready");
  }

  return (
    <form
      aria-labelledby={`${id}-title`}
      className="mx-auto min-w-0 max-w-2xl rounded-xl border border-border bg-card text-start"
      noValidate
      onChange={editDetails}
      onSubmit={checkDetails}
    >
      <header className="border-b border-border px-4 py-5 sm:px-6">
        <h3 id={`${id}-title`} className="font-display text-2xl leading-tight">
          Conflict check request
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          <bdi>Confirm the intake details for the conflicts team.</bdi>
        </p>
      </header>

      <div className="p-4 sm:px-6 sm:py-5">
        <FieldSet className="min-w-0">
          <FieldLegend className="font-semibold">Matter details</FieldLegend>
          <FieldGroup className="gap-4">
            <div className="grid min-w-0 gap-4 @md/field-group:grid-cols-2">
              <Field className="min-w-0" data-invalid={showCounterpartyError || undefined}>
                <FieldLabel htmlFor={counterpartyId}>Counterparty legal name</FieldLabel>
                <Input
                  ref={counterpartyInput}
                  id={counterpartyId}
                  name="counterparty"
                  dir="auto"
                  required
                  value={counterparty}
                  className={validationStyles.field}
                  data-validation={showCounterpartyError ? "empty" : undefined}
                  aria-invalid={showCounterpartyError || undefined}
                  aria-describedby={`${counterpartyId}-${showCounterpartyError ? "error" : "help"}`}
                  onChange={(event) => setCounterparty(event.target.value)}
                />
                <FieldFeedback
                  id={counterpartyId}
                  help="Use the registered name on the agreement."
                  errors={counterpartyErrors}
                  error={showCounterpartyError ? counterpartyError : undefined}
                />
              </Field>

              <Field className={`min-w-0 ${styles.referenceField}`} data-invalid={showReferenceError || undefined}>
                <FieldLabel htmlFor={referenceId}>Matter reference</FieldLabel>
                <Input
                  ref={referenceInput}
                  id={referenceId}
                  name="reference"
                  dir="ltr"
                  autoComplete="off"
                  spellCheck={false}
                  required
                  value={reference}
                  className={`${validationStyles.field} font-mono`}
                  data-validation={showReferenceError ? "format" : undefined}
                  aria-invalid={showReferenceError || undefined}
                  aria-describedby={`${referenceId}-${showReferenceError ? "error" : "help"}`}
                  onChange={(event) => setReference(event.target.value)}
                />
                <FieldFeedback
                  id={referenceId}
                  help={<>Example <bdi className="font-mono" dir="ltr">2026-0148</bdi> from intake.</>}
                  errors={referenceErrors}
                  error={showReferenceError ? referenceError : undefined}
                />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor={`${id}-notes`} className="flex-wrap wrap-anywhere">
                Screening notes <span className="font-normal text-muted-foreground">(optional)</span>
              </FieldLabel>
              <Textarea
                id={`${id}-notes`}
                name="notes"
                dir="auto"
                defaultValue="Include Cedar Harbour Freight FZE, its former trading name."
                className="h-20 resize-none field-sizing-fixed"
                aria-describedby={`${id}-notes-help`}
              />
              <FieldDescription id={`${id}-notes-help`}>
                <bdi>Include aliases or related entities to screen.</bdi>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </FieldSet>
      </div>

      <footer className="grid min-w-0 items-center gap-3 rounded-b-xl border-t border-border bg-muted/40 px-4 py-3 min-[560px]:grid-cols-[minmax(0,1fr)_auto] sm:px-6">
        <p role="status" className="sr-only">{summary[status]}</p>
        <div aria-hidden="true" className={`min-w-0 ${styles.feedback}`}>
          {Object.entries(summary).map(([state, message]) => {
            const Icon = state === "ready" ? CircleCheck : state === "draft" ? InfoIcon : CircleAlert;

            return (
              <p
                key={state}
                data-current={state === status}
                data-enter={review !== "draft" ? "" : undefined}
                className="flex items-start gap-2 text-sm text-muted-foreground"
              >
                <Icon className="mt-0.5 size-4 shrink-0" />
                <span className="min-w-0 wrap-anywhere"><bdi>{message}</bdi></span>
              </p>
            );
          })}
        </div>
        <Button type="submit" className="h-auto min-h-11 max-w-full justify-self-start px-4 whitespace-normal wrap-anywhere">Check details</Button>
      </footer>
    </form>
  );
}
