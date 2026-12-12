"use client";

import { useId, useState, type ReactNode } from "react";

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CheckIcon, CircleCheck, Clock3, TriangleAlertIcon } from "@/lib/icons";

type DocketUpdate = "none" | "registry" | "order";
type LatestAction = "none" | "sign-off" | "team";

const deadlines = {
  standing: { title: "Defence due in 4 days", due: "Wed 16 Dec 2026, 16:00 GST" },
  shortened: { title: "Defence due in 2 days", due: "Mon 14 Dec 2026, 12:00 GST" },
} as const;

const actionMessages: Record<LatestAction, string> = {
  none: "No follow-up recorded yet.",
  "sign-off": "Sign-off requested from Layla Haddad, supervising partner.",
  team: "Matter team notified of the 14 Dec deadline.",
};

// Let labels wrap at 320 px and under zoom instead of overflowing.
const wrapLabel = "h-auto min-h-8 max-w-full py-1.5 text-start whitespace-normal wrap-anywhere";

function Reserve({ children, active }: { children: ReactNode; active: boolean }) {
  // Overlaid copies reserve the tallest wrapped state. Inactive copies stay
  // out of the accessibility tree and the tab order.
  return (
    <div
      aria-hidden={active ? undefined : true}
      inert={!active}
      className={active ? "min-w-0 [grid-area:1/1]" : "invisible min-w-0 [grid-area:1/1]"}
    >
      {children}
    </div>
  );
}

export default function AlertSpecimen() {
  const ids = useId();
  const [update, setUpdate] = useState<DocketUpdate>("none");
  const [latest, setLatest] = useState<LatestAction>("none");
  const [signOffRequested, setSignOffRequested] = useState(false);
  const [teamNotified, setTeamNotified] = useState(false);
  const deadline = update === "order" ? deadlines.shortened : deadlines.standing;

  function requestSignOff() {
    if (signOffRequested) return;
    setSignOffRequested(true);
    setLatest("sign-off");
  }

  function notifyTeam() {
    if (teamNotified) return;
    setTeamNotified(true);
    setLatest("team");
  }

  function reset() {
    setUpdate("none");
    setLatest("none");
    setSignOffRequested(false);
    setTeamNotified(false);
  }

  function registryNotice(live: boolean) {
    // The persistent polite status region around the live copy announces it.
    return (
      <Alert role={live ? undefined : "presentation"} data-siui-reveal={live ? "" : undefined}>
        <CircleCheck aria-hidden="true" weight="duotone" />
        <AlertTitle>Registry accepted the bundle index</AlertTitle>
        <AlertDescription>
          Filed 11 Dec at 09:42 GST. No change to the defence deadline.
        </AlertDescription>
      </Alert>
    );
  }

  function courtOrder(live: boolean) {
    const titleId = `${ids}-order-title`;
    return (
      <Alert
        variant="destructive"
        role={live ? "alert" : "presentation"}
        aria-labelledby={live ? titleId : undefined}
        data-siui-reveal={live ? "" : undefined}
      >
        <TriangleAlertIcon aria-hidden="true" weight="duotone" />
        <AlertTitle id={live ? titleId : undefined}>Deadline moved to Mon 14 Dec, 12:00 GST</AlertTitle>
        <AlertDescription>
          Order <bdi dir="ltr">CFI-0457/14</bdi> shortens the defence window by two days. Partner sign-off is
          still outstanding.
        </AlertDescription>
        <AlertAction>
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-disabled={teamNotified || undefined}
            className="aria-disabled:opacity-60"
            onClick={live ? notifyTeam : undefined}
          >
            Notify matter team
          </Button>
        </AlertAction>
      </Alert>
    );
  }

  const deadlineTitleId = `${ids}-deadline-title`;

  return (
    <div className="grid min-w-0 max-w-2xl gap-6 text-start">
      <div className="grid gap-1">
        <h3 className="text-lg font-semibold">Defence filing</h3>
        <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-muted-foreground">
          <bdi>Al Noor Holdings v. Gulf Freight LLC</bdi>
          <bdi dir="ltr" className="min-w-0 font-mono text-xs wrap-anywhere">DIFC-CFI-0457-2026</bdi>
        </p>
      </div>

      {/* Present on first paint, so it is a note rather than a live alert. */}
      <Alert role="note" aria-labelledby={deadlineTitleId}>
        <Clock3 aria-hidden="true" weight="duotone" />
        <AlertTitle id={deadlineTitleId}>{deadline.title}</AlertTitle>
        <AlertDescription>
          File with the DIFC Courts Registry by {deadline.due}. The
          evidence bundle still needs partner sign-off.
        </AlertDescription>
        <AlertAction>
          <Button
            type="button"
            size="sm"
            aria-disabled={signOffRequested || undefined}
            className="aria-disabled:opacity-60"
            onClick={requestSignOff}
          >
            Request sign-off
          </Button>
        </AlertAction>
      </Alert>

      <section aria-labelledby={`${ids}-docket`} className="grid min-w-0 gap-3">
        <div className="grid gap-1">
          <h4 id={`${ids}-docket`} className="text-sm font-semibold">Docket updates</h4>
          <p className="text-sm text-muted-foreground">
            Record registry notices and court orders as they arrive. Orders that change the deadline update the
            filing alert.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" className={wrapLabel} onClick={() => setUpdate("registry")}>
            Record registry notice
          </Button>
          <Button type="button" variant="outline" className={wrapLabel} onClick={() => setUpdate("order")}>
            Record court order
          </Button>
          <Button type="button" variant="ghost" className={wrapLabel} onClick={reset}>
            Reset example
          </Button>
        </div>

        <div className="grid min-w-0" data-testid="docket-feedback">
          <Reserve active={false}>{registryNotice(false)}</Reserve>
          <Reserve active={false}>{courtOrder(false)}</Reserve>
          <Reserve active={update === "none"}>
            <p className="flex h-full items-center rounded-lg border border-dashed border-border px-3 py-2.5 text-sm text-muted-foreground">
              No docket updates since 09:00 GST.
            </p>
          </Reserve>
          <div role="status" className="min-w-0 [grid-area:1/1]">
            {update === "registry" && registryNotice(true)}
          </div>
          {update === "order" && <div className="min-w-0 [grid-area:1/1]">{courtOrder(true)}</div>}
        </div>
      </section>

      <div className="grid gap-1 border-t border-border pt-3 text-sm">
        <p id={`${ids}-latest`} className="font-medium">Latest follow-up</p>
        <div className="grid min-w-0">
          {(Object.keys(actionMessages) as LatestAction[]).map((key) => (
            <p
              key={key}
              aria-hidden="true"
              className="invisible flex gap-1.5 ps-5 [grid-area:1/1]"
            >
              {actionMessages[key]}
            </p>
          ))}
          <p
            role="status"
            aria-labelledby={`${ids}-latest`}
            className="flex min-w-0 items-start gap-1.5 text-muted-foreground [grid-area:1/1]"
          >
            <span className="mt-0.5 inline-flex size-3.5 shrink-0" aria-hidden="true">
              {latest !== "none" && <CheckIcon className="size-3.5 text-foreground" />}
            </span>
            <span
              key={latest}
              className={latest === "none" ? undefined : "text-foreground motion-safe:animate-[siui-alert-reveal_var(--siui-duration-normal)_var(--siui-ease)_backwards]"}
            >
              {actionMessages[latest]}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
