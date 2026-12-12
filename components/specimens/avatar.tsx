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

import textSwap from "@/components/motion/text-state-swap.module.css";
import styles from "./avatar.module.css";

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
    photo: "/specimens/avatar/priya.jpg",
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
    photo: "/specimens/avatar/oluwaseun.jpg",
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

/** All copies reserve the same slot, and only the current copy is accessible. */
function OwnerTextSwap({
  copies,
  current,
  outgoing,
  className,
  decorative,
}: {
  copies: { id: string; content: ReactNode }[];
  current: string;
  outgoing: string | null;
  className: string;
  decorative?: boolean;
}) {
  return (
    <span className={`grid min-w-0 ${className}`} aria-hidden={decorative || undefined} data-owner-text-swap="">
      {copies.map(({ id, content }) => (
        <span
          key={id}
          className={`${textSwap.copy} min-w-0`}
          data-current={id === current}
          data-outgoing={id === outgoing ? "" : undefined}
          aria-hidden={id !== current || undefined}
        >
          {content}
        </span>
      ))}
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
  const [{ ownerId, previousOwnerId }, setOwner] = useState<{ ownerId: PersonId; previousOwnerId: PersonId | null }>({
    ownerId: "priya",
    previousOwnerId: null,
  });
  const [outage, setOutage] = useState(false);
  const [announcement, setAnnouncement] = useState<{ text: string; previous: string | null }>({ text: "", previous: null });
  const owner: Person = people[ownerId];

  const announce = (text: string) => setAnnouncement((current) =>
    text === current.text ? current : { text, previous: current.text },
  );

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
              <OwnerTextSwap
                className="flex-1"
                current={ownerId}
                outgoing={previousOwnerId}
                copies={candidates.map((person) => ({
                  id: person.id,
                  content: (
                    <>
                      <span className="block font-medium leading-snug"><PersonName person={person} /></span>
                      <span className="block text-sm leading-snug text-muted-foreground">{person.role}</span>
                      <span className="block text-sm leading-snug text-muted-foreground">{person.availability}</span>
                    </>
                  ),
                }))}
              />
            </dd>
          </div>
          <div className="min-w-0">
            <dt id="matter-team" className="text-xs font-medium text-muted-foreground">Matter team</dt>
            <dd className="mt-2 flex flex-wrap items-center gap-3">
              <AvatarGroup role="group" aria-labelledby="matter-team" className={`${styles.team} max-w-full flex-wrap gap-y-2`}>
                {candidates.map((person) => (
                  <Avatar key={person.id} role="img" aria-label={person.name} lang={person.lang} className={`${styles.member} bg-transparent after:hidden`}>
                    <span aria-hidden="true" className={`${styles.portrait} pointer-events-none relative flex size-full rounded-full bg-muted ring-2 ring-[color:var(--siui-avatar-ring,var(--background))] after:absolute after:inset-0 after:rounded-full after:border after:border-border`}>
                      <AvatarImage src={photoFor(person, outage)} alt="" />
                      <AvatarFallback>{person.initials}</AvatarFallback>
                    </span>
                  </Avatar>
                ))}
                <AvatarGroupCount role="img" aria-label={`${extendedTeam.length} more team members`} className="z-10">
                  <span dir="ltr">+{extendedTeam.length}</span>
                </AvatarGroupCount>
              </AvatarGroup>
              <span className="text-sm text-muted-foreground">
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
            const next = value as PersonId;
            setOwner((current) => current.ownerId === next ? current : { ownerId: next, previousOwnerId: current.ownerId });
            announce(messages.owner(people[next]));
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

        <span role="status" aria-atomic="true" className="sr-only">{announcement.text}</span>
        <OwnerTextSwap
          className="mt-3 text-sm leading-snug"
          current={announcement.text}
          outgoing={announcement.previous}
          decorative
          copies={[messages.outage, messages.restored, ...candidates.map(messages.owner)].map((message) => ({
            id: message,
            content: (
              <span className="flex gap-2 text-foreground">
                <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span><bdi>{message}</bdi></span>
              </span>
            ),
          }))}
        />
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
                      <OwnerTextSwap
                        current={ownerId}
                        outgoing={previousOwnerId}
                        copies={candidates.map((person) => ({ id: person.id, content: <PersonName person={person} /> }))}
                        className="text-sm leading-snug"
                      />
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
