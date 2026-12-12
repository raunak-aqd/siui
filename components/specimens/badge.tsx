import { Badge } from "@/components/ui/badge";
import { ArrowDown, CircleCheck, Clock3, FileText, FolderOpen, InfoIcon, OctagonXIcon, TriangleAlertIcon } from "@/lib/icons";

const statuses = [
  { variant: "neutral", label: "Queued", Icon: null },
  { variant: "info", label: "Assigned", Icon: InfoIcon },
  { variant: "success", label: "Verified", Icon: CircleCheck },
  { variant: "warning", label: "Needs review", Icon: TriangleAlertIcon },
  { variant: "danger", label: "Rejected", Icon: OctagonXIcon },
] as const;

export default function BadgeSpecimen() {
  return (
    <div className="grid min-w-0 gap-6">
      <ul aria-label="Matter lifecycle" className="grid min-w-0 gap-2">
        <li>
          <Badge variant="outline">
            <FolderOpen aria-hidden="true" data-icon="inline-start" />
            Intake
          </Badge>
        </li>
        <li>
          <Badge variant="gold">
            <FileText aria-hidden="true" data-icon="inline-start" />
            In review
          </Badge>
        </li>
        <li>
          <Badge variant="secondary">
            <Clock3 aria-hidden="true" data-icon="inline-start" />
            Awaiting signed instructions from the client’s authorized representative
          </Badge>
        </li>
        <li>
          <Badge>
            <CircleCheck aria-hidden="true" data-icon="inline-start" />
            Closed
          </Badge>
        </li>
      </ul>
      <div className="grid min-w-0 gap-4">
        {([{ shape: "clean", title: "Compact clean" }, { shape: "classic", title: "Classic pill" }] as const).map(({ shape, title }) => (
          <div key={shape}>
            <h3 id={`badge-${shape}`} className="text-sm font-semibold">{title}</h3>
            <ul aria-labelledby={`badge-${shape}`} className="mt-2 flex flex-wrap gap-2">
              {statuses.map(({ variant, label, Icon }) => (
                <li key={variant} className="flex max-w-full min-w-0 items-start">
                  <Badge variant={variant} shape={shape}>
                    {Icon ? (
                      <Icon aria-hidden="true" data-icon="inline-start" />
                    ) : (
                      <span aria-hidden="true" className="mx-0.5 mt-[5px] size-1.5 shrink-0 rounded-full bg-current" />
                    )}
                    {label}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Badge asChild variant="outline" className="min-h-6 items-center underline underline-offset-2">
        <a href="#matter-review-details">
          Review details
          <ArrowDown aria-hidden="true" data-icon="inline-end" className="mt-0!" />
        </a>
      </Badge>
      <div>
        <h3 id="matter-review-details" tabIndex={-1} className="text-sm font-semibold">
          Matter review details
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Check the engagement scope and confirm the client’s instructions before closing the review.
        </p>
      </div>
    </div>
  );
}
