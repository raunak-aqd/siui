import { cn } from "cn";

import errorMotion from "@/components/motion/validation-error.module.css";
import { CircleAlert, CircleCheck } from "@/lib/icons";

const states = ["empty", "format", "valid"] as const;
export type ValidationResult = (typeof states)[number];

function statusLabel(state: ValidationResult) {
  return state === "valid" ? "Valid format" : "Error";
}

export function ValidationErrorMotion() {
  return <span aria-hidden="true" data-slot="field-error-glow" className={errorMotion.shakeGlow} />;
}

export function ValidationFeedback({
  id,
  result,
  messages,
}: {
  id: string;
  result: ValidationResult | null;
  messages: Record<ValidationResult, string>;
}) {
  return (
    <div className="relative min-w-0">
      <span id={id} role="status" aria-atomic="true" className="sr-only">
        {result && `${statusLabel(result)}. ${messages[result]}`}
      </span>
      {/* Overlap every state to reserve the height of the longest wrapped message. */}
      <div aria-hidden="true" data-slot="validation-feedback" className="grid min-w-0">
        {states.map((state) => {
          const success = state === "valid";
          const Icon = success ? CircleCheck : CircleAlert;

          return (
            <div
              key={state}
              data-feedback={state}
              data-current={state === result}
              className={cn(
                "invisible col-start-1 row-start-1 flex min-w-0 items-start gap-2 self-start rounded-sm border-s-2 border-current px-2.5 py-1.5 text-sm data-[current=true]:visible forced-colors:border-[CanvasText]",
                "transition-none motion-safe:translate-y-0.5 motion-safe:duration-(--siui-duration-normal) motion-safe:ease-siui motion-safe:data-[current=true]:translate-y-0 motion-safe:data-[current=true]:transition-[translate]",
                success
                  ? "bg-(--siui-badge-success-background) text-(--siui-badge-success-foreground)"
                  : "bg-(--siui-badge-danger-background) text-(--siui-badge-danger-foreground)",
              )}
            >
              <Icon weight="fill" className="mt-0.5 size-4 shrink-0" />
              <div className="min-w-0 wrap-anywhere">
                <strong className="block font-semibold">{statusLabel(state)}</strong>
                <span>{messages[state]}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
