"use client";

import { useId, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

const documents = [
  { id: "agreement", title: "Executed services agreement", detail: "PDF · Version 3", disabled: false },
  { id: "statement", title: "Witness statement", detail: "DOCX · Version 2", disabled: false },
  { id: "correspondence", title: "Correspondence archive", detail: "ZIP · Restricted access", disabled: true },
] as const;

const selectableIds = documents.filter((document) => !document.disabled).map(({ id }) => id);
type DocumentId = (typeof documents)[number]["id"];

const checkboxClass =
  "size-5 border-muted-foreground motion-reduce:transition-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Radix exposes the mixed state, but the registry indicator always renders a check.
const mixedIndicatorClass =
  "data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground [&_[data-slot=checkbox-indicator][data-state=indeterminate]>svg]:hidden [&_[data-slot=checkbox-indicator][data-state=indeterminate]]:after:block [&_[data-slot=checkbox-indicator][data-state=indeterminate]]:after:w-2.5 [&_[data-slot=checkbox-indicator][data-state=indeterminate]]:after:border-t-2";

export default function CheckboxSpecimen() {
  const id = useId();
  const [selected, setSelected] = useState<DocumentId[]>(["agreement"]);
  const total = selectableIds.length;
  const groupChecked = selected.length === total ? true : selected.length === 0 ? false : "indeterminate";

  return (
    <div className="mx-auto max-w-xl overflow-hidden rounded-xl border border-border border-t-2 border-t-primary bg-background text-foreground shadow-sm">
      <fieldset className="min-w-0 px-4 pt-5 sm:px-6" aria-labelledby={`${id}-title`}>
        <h3 id={`${id}-title`} className="font-serif text-2xl leading-tight sm:text-3xl">
          Select evidence documents
        </h3>
        <div className="mt-5 flex min-h-12 items-center gap-3 rounded-md bg-muted px-3">
          <Checkbox
            id={`${id}-all`}
            checked={groupChecked}
            onCheckedChange={(checked) => setSelected(checked === true ? selectableIds : [])}
            className={`${checkboxClass} ${mixedIndicatorClass}`}
          />
          <Label htmlFor={`${id}-all`} className="min-h-11 grow cursor-pointer leading-snug">
            Select all available documents
          </Label>
        </div>
        <ul className="divide-y divide-border py-1">
          {documents.map((document) => {
            const inputId = `${id}-${document.id}`;
            const detailId = `${inputId}-detail`;

            return (
              <li key={document.id} className="flex min-h-16 items-center gap-3 px-3">
                <Checkbox
                  id={inputId}
                  checked={selected.includes(document.id)}
                  disabled={document.disabled}
                  aria-describedby={detailId}
                  onCheckedChange={(checked) =>
                    setSelected((current) =>
                      checked === true
                        ? [...current.filter((item) => item !== document.id), document.id]
                        : current.filter((item) => item !== document.id),
                    )
                  }
                  className={checkboxClass}
                />
                <div className="min-w-0 flex-1 py-2.5">
                  <Label htmlFor={inputId} className="cursor-pointer leading-snug">
                    {document.title}
                  </Label>
                  <p id={detailId} className="mt-1 text-xs leading-normal text-muted-foreground">
                    {document.detail}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </fieldset>
      <div className="border-t border-border bg-muted/50 px-4 py-3 text-sm font-medium text-foreground sm:px-6">
        <p role="status" aria-atomic="true" className="tabular-nums">
          {selected.length} of {total} available selected
        </p>
      </div>
    </div>
  );
}
