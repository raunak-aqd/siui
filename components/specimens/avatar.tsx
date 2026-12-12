"use client";

import { useId, useState, type ReactNode } from "react";

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Check, User } from "@/lib/icons";

function portrait(background: string, skin: string, hair: string, cloth: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='${background}'/><path d='M8 64c2-15 12-22 24-22s22 7 24 22z' fill='${cloth}'/><circle cx='32' cy='27' r='12' fill='${skin}'/><path d='M19 26c0-10 6-15 13-15s13 5 13 14c-4-5-8-7-13-7s-9 3-13 8z' fill='${hair}'/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// A PNG signature without image data. The browser rejects it, like an expired photo URL.
const FAILED_PHOTO = "data:image/png;base64,iVBORw0KGgo=";

type Person = {
  id: string;
  name: string;
  /** Caller-provided fallback text. Never derived from photo pixels. */
  initials: string;
  role: string;
  availability: string;
  available: boolean;
  photo?: string;
  photoNote: string;
  lang?: string;
};

const people = {
  priya: {
    id: "priya",
    name: "Priya Shah",
    initials: "PS",
    role: "Lead counsel, Disputes",
    availability: "Available",
    available: true,
    photo: portrait("#E8E4DA", "#B07A55", "#2B2118", "#3A3A3A"),
    photoNote: "Profile photo",
  },
  marcus: {
    id: "marcus",
    name: "Marcus O’Connell-Reyes",
    initials: "MO",
    role: "Senior associate, Commercial contracts",
    availability: "In court until 15:00",
    available: false,
    photoNote: "No photo on file",
  },
  layla: {
    id: "layla",
    name: "ليلى حداد",
    // A zero-width non-joiner keeps the two Arabic initials as separate letters.
    initials: "ل\u200Cح",
    lang: "ar",
    role: "Counsel, Regulatory (DIFC)",
    availability: "Out of office until Monday",
    available: false,
    photo: FAILED_PHOTO,
    photoNote: "Photo link expired",
  },
  oluwaseun: {
    id: "oluwaseun",
    name: "Oluwaseun",
    initials: "O",
    role: "Paralegal, Litigation support",
    availability: "Available",
    available: true,
    photo: portrait("#DADDE2", "#6B4A35", "#151515", "#5B5B5B"),
    photoNote: "Profile photo",
  },
} satisfies Record<string, Person>;

type PersonId = keyof typeof people;
const candidates = Object.values(people) as Person[];
type Owner = Pick<Person, "name" | "initials" | "photo" | "lang">;

const extendedTeam = ["Dr. Amara Okafor-Lindqvist", "Élodie Durand", "Jun Watanabe"];

const ownedMatters: { reference: string; title: string; owner: Owner }[] = [
  { reference: "MAT-2026-0118", title: "Kestrel Bio licence renewal", owner: people.oluwaseun },
  { reference: "MAT-2026-0097", title: "DIFC employment claim, Al Noor Trading", owner: people.layla },
  { reference: "MAT-2026-0063", title: "Northgate supplier audit and remediation plan", owner: people.marcus },
  {
    reference: "MAT-2026-0040",
    title: "Data processing addendum, Vantage Health",
    owner: { name: "Dr. Amara Okafor-Lindqvist", initials: "AO" },
  },
];

function photoFor(person: Pick<Person, "photo">, outage: boolean) {
  if (!person.photo) return undefined;
  return outage ? FAILED_PHOTO : person.photo;
}

/** Overlays every expected copy in one grid cell so the tallest wrapped copy sets the size. */
function Reserve({ copies, children, className }: { copies: ReactNode[]; children: ReactNode; className?: string }) {
  return (
    <span className={`grid min-w-0 ${className ?? ""}`}>
      {copies.map((copy, index) => (
        <span key={index} aria-hidden="true" className="invisible col-start-1 row-start-1">
          {copy}
        </span>
      ))}
      <span className="col-start-1 row-start-1 min-w-0">{children}</span>
    </span>
  );
}

function PersonName({ person }: { person: Pick<Person, "name" | "lang"> }) {
  return <bdi lang={person.lang}>{person.name}</bdi>;
}

const messages = {
  outage: "Profile photos are unavailable. Initials identify each person.",
  restored: "Profile photos restored.",
  owner: (person: Person) => `Matter owner changed to ${person.name}.`,
};

export default function AvatarSpecimen() {
  const id = useId();
  const [ownerId, setOwnerId] = useState<PersonId>("priya");
  const [outage, setOutage] = useState(false);
  const [announcement, setAnnouncement] = useState({ text: "", key: 0 });
  const owner: Person = people[ownerId];

  const announce = (text: string) => setAnnouncement((previous) => ({ text, key: previous.key + 1 }));

  const matterHeading = `${id}-matter`;
  const reassignHeading = `${id}-reassign`;
  const worklistHeading = `${id}-worklist`;
  const outageId = `${id}-outage`;

  return (
    <div className="mx-auto grid w-full max-w-3xl min-w-0 gap-4">
      <section
        aria-labelledby={matterHeading}
        className="min-w-0 rounded-xl border border-border bg-background p-4 sm:p-6"
      >
        <p className="font-mono text-xs text-muted-foreground">
          <bdi>MAT-2026-0142</bdi>
        </p>
        <h3 id={matterHeading} className="mt-1 font-display text-xl leading-snug">
          Harbor Logistics v. Meridian Freight
        </h3>

        <dl className="mt-5 grid min-w-0 gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-8">
          <div className="min-w-0">
            <dt className="text-xs font-medium text-muted-foreground">Matter owner</dt>
            <dd className="mt-2 flex min-w-0 items-start gap-3" data-owner-card="">
              <Avatar key={owner.id} size="lg" aria-hidden="true" className="mt-0.5">
                <AvatarImage src={photoFor(owner, outage)} alt="" />
                <AvatarFallback>{owner.initials}</AvatarFallback>
                {owner.available && (
                  <AvatarBadge>
                    <Check aria-hidden="true" weight="bold" />
                  </AvatarBadge>
                )}
              </Avatar>
              <Reserve
                className="flex-1"
                copies={candidates.map((person) => (
                  <>
                    <span className="block font-medium leading-snug">
                      <PersonName person={person} />
                    </span>
                    <span className="block text-sm leading-snug text-muted-foreground">{person.role}</span>
                    <span className="block text-sm leading-snug text-muted-foreground">{person.availability}</span>
                  </>
                ))}
              >
                <span className="block font-medium leading-snug">
                  <PersonName person={owner} />
                </span>
                <span className="block text-sm leading-snug text-muted-foreground">{owner.role}</span>
                <span className="block text-sm leading-snug text-muted-foreground">{owner.availability}</span>
              </Reserve>
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs font-medium text-muted-foreground">Matter team</dt>
            <dd className="mt-2 flex items-center gap-3">
              <AvatarGroup role="group" aria-label="Matter team">
                {candidates.map((person) => (
                  <Avatar key={person.id} role="img" aria-label={person.name} lang={person.lang}>
                    <AvatarImage src={photoFor(person, outage)} alt="" />
                    <AvatarFallback>{person.initials}</AvatarFallback>
                  </Avatar>
                ))}
                <AvatarGroupCount role="img" aria-label={`${extendedTeam.length} more team members`}>
                  <span dir="ltr">+{extendedTeam.length}</span>
                </AvatarGroupCount>
              </AvatarGroup>
              <span className="text-sm whitespace-nowrap text-muted-foreground">
                <bdi>{candidates.length + extendedTeam.length} people</bdi>
              </span>
            </dd>
          </div>
        </dl>
      </section>

      <section
        aria-labelledby={reassignHeading}
        className="min-w-0 rounded-xl border border-border bg-background p-4 sm:p-6"
      >
        <h4 id={reassignHeading} className="text-sm font-semibold">Reassign owner</h4>
        <RadioGroup
          aria-labelledby={reassignHeading}
          value={ownerId}
          onValueChange={(value) => {
            const next = people[value as PersonId];
            setOwnerId(next.id as PersonId);
            announce(messages.owner(next));
          }}
          className="mt-3 grid-cols-1 sm:grid-cols-2"
        >
          {candidates.map((person) => {
            const optionId = `${id}-${person.id}`;
            return (
              <div
                key={person.id}
                className="group relative flex min-w-0 items-center gap-3 rounded-md border border-border p-3 has-data-[state=checked]:border-muted-foreground"
              >
                <RadioGroupItem
                  id={optionId}
                  value={person.id}
                  aria-describedby={`${optionId}-description`}
                />
                <Avatar size="sm" aria-hidden="true">
                  <AvatarImage src={photoFor(person, outage)} alt="" />
                  <AvatarFallback>{person.initials}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <Label
                    htmlFor={optionId}
                    lang={person.lang}
                    className="cursor-pointer leading-snug after:absolute after:inset-0"
                  >
                    <PersonName person={person} />
                  </Label>
                  <p id={`${optionId}-description`} className="mt-0.5 text-xs leading-snug text-muted-foreground">
                    {person.role}. {person.photoNote}.
                  </p>
                </div>
              </div>
            );
          })}
        </RadioGroup>

        <div className="mt-4 flex min-h-14 items-center justify-between gap-5 border-t border-border pt-4">
          <div className="min-w-0 space-y-1">
            <Label htmlFor={outageId} className="leading-snug">Photo service unavailable</Label>
            <p id={`${outageId}-description`} className="text-sm leading-relaxed text-muted-foreground">
              Simulate failed profile photos for everyone on this matter.
            </p>
          </div>
          <Switch
            id={outageId}
            aria-describedby={`${outageId}-description`}
            checked={outage}
            onCheckedChange={(checked) => {
              setOutage(checked);
              announce(checked ? messages.outage : messages.restored);
            }}
          />
        </div>

        <Reserve
          className="mt-3 text-sm leading-snug"
          copies={[messages.outage, messages.restored, ...candidates.map(messages.owner)]}
        >
          <span role="status" aria-atomic="true" className="block h-full">
            {announcement.text && (
              <span
                key={announcement.key}
                className="flex gap-2 text-foreground motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-(--siui-duration-normal) motion-safe:ease-siui"
              >
                <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span>{announcement.text}</span>
              </span>
            )}
          </span>
        </Reserve>
      </section>

      <section
        aria-labelledby={worklistHeading}
        className="min-w-0 rounded-xl border border-border bg-background p-4 sm:p-6"
      >
        <h4 id={worklistHeading} className="text-sm font-semibold">Owned matters</h4>
        <ul className="mt-2 divide-y divide-border">
          {[
            { reference: "MAT-2026-0142", title: "Harbor Logistics v. Meridian Freight", owner: owner as Owner | null, current: true },
            ...ownedMatters.map((matter) => ({ ...matter, current: false })),
            { reference: "MAT-2026-0021", title: "Trademark watch, aqd marks", owner: null, current: false },
          ].map((matter) => (
            <li
              key={matter.reference}
              className="grid min-w-0 gap-x-4 gap-y-2 py-3 sm:grid-cols-[minmax(0,1fr)_13rem] sm:items-center"
            >
              <div className="min-w-0">
                <p className="font-mono text-xs text-muted-foreground">
                  <bdi>{matter.reference}</bdi>
                </p>
                <p className="text-sm font-medium leading-snug">{matter.title}</p>
              </div>
              <div className="flex min-w-0 items-center gap-2">
                <span className="sr-only">Owner:</span>
                {matter.owner ? (
                  <>
                    <Avatar aria-hidden="true">
                      <AvatarImage src={photoFor(matter.owner, outage)} alt="" />
                      <AvatarFallback>{matter.owner.initials}</AvatarFallback>
                    </Avatar>
                    {matter.current ? (
                      <Reserve copies={candidates.map((person) => <PersonName key={person.id} person={person} />)} className="text-sm leading-snug">
                        <PersonName person={matter.owner} />
                      </Reserve>
                    ) : (
                      <span className="min-w-0 text-sm leading-snug">
                        <PersonName person={matter.owner} />
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <Avatar aria-hidden="true" className="after:border-dashed after:border-muted-foreground">
                      <AvatarFallback className="bg-background">
                        <User aria-hidden="true" />
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm text-muted-foreground">Unassigned</span>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
