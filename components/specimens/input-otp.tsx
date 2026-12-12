"use client";

import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useId, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { CircleAlert, CircleCheck, FileText } from "@/lib/icons";
import styles from "./input-otp.module.css";

const exampleCode = "031-746";
const stripSeparators = (text: string) => text.replace(/[\s-]/g, "");
const feedback = {
  incomplete: { label: "Error", message: "Enter all six digits from the invitation." },
  mismatch: { label: "Error", message: "That code doesn’t match. Check the invitation and try again." },
  verified: { label: "Code verified", message: "Outside counsel review access is confirmed for this demo." },
};
type Result = keyof typeof feedback;

export default function InputOTPSpecimen() {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const invalid = result === "incomplete" || result === "mismatch";

  function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = code.length < 6 ? "incomplete" : code === stripSeparators(exampleCode) ? "verified" : "mismatch";
    setResult(next);
    if (next !== "verified") input.current?.focus();
  }

  function changeCode(value: string) {
    setCode(value);
    setResult(null);
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="mx-auto grid min-w-0 max-w-3xl rounded-xl border border-border bg-background text-start @container"
    >
      <div className="grid min-w-0 @2xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <form
          className="min-w-0 space-y-5 p-4 sm:p-6"
          autoComplete="off"
          noValidate
          onSubmit={verifyCode}
          onReset={() => {
            changeCode("");
            input.current?.focus();
          }}
        >
          <div className="space-y-2">
            <h3 id={`${id}-title`} className="font-serif text-2xl leading-tight">
              Verify reviewer access
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              <bdi>Enter the invitation code to open the draft for outside counsel review.</bdi>
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor={`${id}-code`}>Verification code</Label>
            <p id={`${id}-help`} className="text-sm text-muted-foreground">
              <bdi>Type or paste the six digits from the demo invitation.</bdi>
            </p>
            <div dir="ltr" className="w-full max-w-72">
              <InputOTP
                ref={input}
                id={`${id}-code`}
                required
                autoComplete="off"
                pushPasswordManagerStrategy="none"
                maxLength={6}
                pattern={REGEXP_ONLY_DIGITS}
                pasteTransformer={stripSeparators}
                aria-invalid={invalid || undefined}
                aria-describedby={invalid ? `${id}-help ${id}-feedback` : `${id}-help`}
                value={code}
                onChange={changeCode}
                containerClassName="gap-1.5"
              >
                <InputOTPGroup aria-hidden="true" className="min-w-0 flex-1">
                  {[0, 1, 2].map((index) => (
                    <InputOTPSlot key={index} index={index} className="h-11 min-w-0 flex-1 font-mono text-base" />
                  ))}
                </InputOTPGroup>
                <InputOTPSeparator aria-hidden="true" />
                <InputOTPGroup aria-hidden="true" className="min-w-0 flex-1">
                  {[3, 4, 5].map((index) => (
                    <InputOTPSlot key={index} index={index} className="h-11 min-w-0 flex-1 font-mono text-base" />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>
            <span id={`${id}-feedback`} role="status" aria-atomic="true" className="sr-only">
              {result && `${feedback[result].label}. ${feedback[result].message}`}
            </span>
            {/* Size the grid for the longest wrapped result in the current layout. */}
            <div aria-hidden="true" className="grid min-w-0">
              {(Object.keys(feedback) as Result[]).map((state) => {
                const success = state === "verified";
                const Icon = success ? CircleCheck : CircleAlert;
                return (
                  <div
                    key={state}
                    data-current={state === result}
                    className={`${styles.feedback} col-start-1 row-start-1 flex min-w-0 items-start gap-2 self-start rounded-sm border-s-2 border-current px-2.5 py-1.5 text-sm ${
                      success
                        ? "bg-(--siui-badge-success-background) text-(--siui-badge-success-foreground)"
                        : "bg-(--siui-badge-danger-background) text-(--siui-badge-danger-foreground)"
                    }`}
                  >
                    <Icon weight="fill" className="mt-0.5 size-4 shrink-0" />
                    <p className="min-w-0 wrap-anywhere">
                      <strong className="block font-semibold">{feedback[state].label}</strong>
                      <bdi>{feedback[state].message}</bdi>
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" className="min-h-11">Verify code</Button>
            <Button type="reset" variant="ghost" className="min-h-11">Clear</Button>
          </div>
        </form>
        <aside
          aria-labelledby={`${id}-invitation`}
          className="min-w-0 space-y-4 rounded-b-xl border-bs border-border bg-muted/55 p-4 sm:p-6 @2xl:rounded-s-none @2xl:rounded-e-xl @2xl:border-bs-0 @2xl:border-s"
        >
          <h4 id={`${id}-invitation`} className="text-sm font-semibold">Demo invitation</h4>
          <div className="space-y-4 rounded-lg border border-border bg-card p-3 text-card-foreground sm:p-4">
            <div className="flex items-start gap-2.5">
              <FileText aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <p className="text-sm font-medium">Harbour lease amendment</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  <bdi><span className="font-mono">MAT-2048</span> · Draft v3</bdi>
                </p>
              </div>
            </div>
            <div className="space-y-1 border-bs border-border pt-3">
              <p className="text-xs text-muted-foreground">Fictional invitation code</p>
              <code dir="ltr" className="inline-block font-mono text-xl font-semibold tracking-wider tabular-nums">
                {exampleCode}
              </code>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
