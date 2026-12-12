"use client";

import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useDirection } from "@/components/ui/direction";
import { Toaster } from "@/components/ui/sonner";

export default function SonnerSpecimen() {
  const toasterId = useId();
  const failure = useRef<string | number | undefined>(undefined);
  const direction = useDirection();
  const [delivery, setDelivery] = useState<"ready" | "failed" | "sent">("ready");

  useEffect(() => () => {
    if (failure.current !== undefined) toast.dismiss(failure.current);
  }, []);

  function send() {
    setDelivery("failed");
    if (failure.current !== undefined) return;
    failure.current = toast.error("Matter update could not be sent", {
      toasterId,
      description: "The connection dropped. Retry from the matter update panel.",
      duration: Infinity,
      onDismiss: () => { failure.current = undefined; },
    });
  }

  function retry() {
    if (delivery !== "failed") return;
    setDelivery("sent");
    if (failure.current !== undefined) {
      toast.dismiss(failure.current);
      failure.current = undefined;
    }
    toast.success("Matter update sent", {
      toasterId,
      description: "The review team received the update.",
    });
  }

  return (
    <div className="max-w-xl space-y-4 text-start">
      <div>
        <h3 className="text-lg font-semibold">Matter update</h3>
        <p className="text-sm text-muted-foreground">
          Try sending a review update, then retry after the simulated connection failure.
        </p>
      </div>
      <dl className="grid gap-1 rounded-md border border-border bg-muted/50 p-3 text-sm">
        <dt className="font-medium">Delivery status</dt>
        <dd>{delivery === "failed" ? "Retry needed" : delivery === "sent" ? "Sent to reviewers" : "Ready to send"}</dd>
      </dl>
      <div className="flex flex-wrap gap-2">
        <Button type="button" className="h-auto min-h-9 max-w-full whitespace-normal" onClick={send}>Send matter update</Button>
        <Button
          type="button"
          variant="outline"
          aria-disabled={delivery !== "failed"}
          className="h-auto min-h-9 max-w-full whitespace-normal aria-disabled:opacity-60"
          onClick={retry}
        >
          Retry matter update
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">Press Alt+T to focus notifications.</p>
      <Toaster
        id={toasterId}
        dir={direction}
        position={direction === "rtl" ? "bottom-left" : "bottom-right"}
        customAriaLabel="Matter notifications"
        toastOptions={{ closeButtonAriaLabel: "Dismiss notification" }}
        closeButton
        expand
      />
    </div>
  );
}
