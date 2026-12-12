import { useId } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileText } from "@/lib/icons";

export default function LabelSpecimen() {
  const id = useId();
  const email = `${id}-email`;
  const billing = `${id}-billing`;
  const letter = `${id}-letter`;

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="@container mx-auto min-w-0 max-w-2xl rounded-xl border border-border bg-card text-start text-card-foreground"
    >
      <header className="flex items-start gap-3 rounded-t-xl border-b border-border bg-muted/35 px-4 py-4 sm:px-6">
        <span className="grid size-9 shrink-0 place-items-center rounded-md border border-border bg-card text-muted-foreground">
          <FileText aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0">
          <h3 id={`${id}-title`} className="font-display text-xl leading-tight sm:text-2xl">
            <bdi>Outside counsel handoff</bdi>
          </h3>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm text-muted-foreground">
            <span><bdi>Northline distribution agreement</bdi></span>
            <bdi className="font-mono text-xs">MAT-2026-041</bdi>
          </p>
        </div>
      </header>

      <div className="space-y-5 p-4 sm:p-6">
        <div className="grid gap-4 @lg:grid-cols-2">
          <div className="min-w-0 space-y-1.5">
            <Label htmlFor={email} className="min-h-6 w-fit cursor-pointer leading-snug">
              Outside counsel email
            </Label>
            <Input
              id={email}
              type="email"
              dir="ltr"
              autoComplete="off"
              spellCheck={false}
              defaultValue="sana@lex.example"
              aria-describedby={`${email}-help`}
              className="min-h-11 rtl:text-right"
            />
            <p id={`${email}-help`} className="text-sm leading-snug text-muted-foreground">
              <bdi>Use the address on the engagement letter.</bdi>
            </p>
          </div>

          <div data-disabled="true" className="group min-w-0 space-y-1.5">
            <Label htmlFor={billing} className="min-h-6 w-fit leading-snug">
              Client billing matter code
            </Label>
            <Input
              id={billing}
              disabled
              defaultValue="Pending approval"
              aria-describedby={`${billing}-help`}
              className="min-h-11 text-start"
            />
            <p id={`${billing}-help`} className="text-sm leading-snug text-muted-foreground">
              <bdi>Finance assigns a code after approving the engagement.</bdi>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 rounded-lg border border-border bg-muted/35 px-3 py-2.5 sm:px-4">
          <Checkbox id={letter} aria-describedby={`${letter}-help`} className="mt-1" />
          <div>
            <Label htmlFor={letter} className="min-h-6 w-fit cursor-pointer items-start py-0.5 leading-snug">
              Include the signed engagement letter
            </Label>
            <p id={`${letter}-help`} className="text-sm leading-snug text-muted-foreground">
              <bdi>Attach the executed copy to the handoff packet.</bdi>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
