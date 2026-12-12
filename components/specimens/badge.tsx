import { Badge } from "@/components/ui/badge";
import { ArrowDown, CircleCheck, Clock3, FileText, FolderOpen } from "@/lib/icons";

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
