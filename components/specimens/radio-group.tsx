"use client";

import { useId } from "react";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const modes = [
  { value: "owner", label: "Matter owner", description: "Send approval to the assigned matter owner." },
  { value: "sequence", label: "Sequential review", description: "Send to each approver in order." },
  { value: "parallel", label: "Parallel review", description: "Send to all approvers at the same time." },
  { value: "committee", label: "Committee review", description: "Available once an approval committee is configured.", disabled: true },
];

export default function RadioGroupSpecimen() {
  const id = useId();

  return (
    <div className="mx-auto max-w-lg rounded-xl border border-border bg-background p-4 sm:p-6">
      <h3 id={id} className="font-display text-xl">Approval routing mode</h3>
      <RadioGroup aria-labelledby={id} defaultValue="owner" className="mt-4">
        {modes.map(({ value, label, description, disabled }) => {
          const optionId = `${id}-${value}`;
          return (
            <div key={value} className="group relative flex min-w-0 items-start gap-3 rounded-md border border-border p-3 has-[[data-state=checked]]:border-muted-foreground">
              <RadioGroupItem
                id={optionId}
                value={value}
                disabled={disabled}
                aria-describedby={`${optionId}-description`}
                className="mt-0.5"
              />
              <div className="min-w-0">
                <Label htmlFor={optionId} className="cursor-pointer leading-snug after:absolute after:inset-0 group-has-[:disabled]:cursor-not-allowed">
                  {label}
                </Label>
                <p id={`${optionId}-description`} className="mt-1 text-sm text-muted-foreground">
                  {description}
                </p>
              </div>
            </div>
          );
        })}
      </RadioGroup>
    </div>
  );
}
