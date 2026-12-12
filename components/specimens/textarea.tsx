"use client";

import { useId, useState } from "react";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CircleCheck } from "@/lib/icons";

const limit = 300;
const limitMessage = "Character limit reached";

export default function TextareaSpecimen() {
  const id = useId();
  const [notes, setNotes] = useState("");
  const atLimit = notes.length === limit;

  return (
    <div className="grid min-w-0 max-w-xl gap-6">
      <div className="grid gap-2">
        <Label htmlFor={id}>Draft reviewer notes</Label>
        <Textarea
          id={id}
          aria-describedby={`${id}-hint ${id}-count${atLimit ? ` ${id}-limit` : ""}`}
          className="field-sizing-fixed"
          rows={4}
          maxLength={limit}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          Record any clauses that need a second review.
        </p>
        <p id={`${id}-count`} className="text-sm tabular-nums text-muted-foreground">
          {notes.length} / {limit} characters
        </p>
        <div className="grid text-sm">
          <span aria-hidden="true" className="invisible col-start-1 row-start-1 ps-6">
            {limitMessage}
          </span>
          <div id={`${id}-limit`} role="status" className="col-start-1 row-start-1 flex items-start gap-2">
            {atLimit && (
              <>
                <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span>{limitMessage}</span>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${id}-submitted`}>Submitted reviewer notes</Label>
        <Textarea
          id={`${id}-submitted`}
          aria-describedby={`${id}-submitted-hint`}
          defaultValue="Confirm that the renewal notice period matches the signed agreement."
          readOnly
        />
        <p id={`${id}-submitted-hint`} className="text-sm text-muted-foreground">
          Read-only. You can select and copy these notes.
        </p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${id}-response`}>Follow-up notes</Label>
        <Textarea id={`${id}-response`} aria-describedby={`${id}-response-hint`} disabled />
        <p id={`${id}-response-hint`} className="text-sm text-muted-foreground">
          Available when a follow-up review is assigned.
        </p>
      </div>
    </div>
  );
}
