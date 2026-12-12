"use client";

import { useId, type ComponentProps } from "react";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

type PreferenceProps = Pick<ComponentProps<typeof Switch>, "disabled" | "size" | "tone"> & {
  title: string;
  description: string;
  initiallyChecked?: boolean;
};

function Preference({
  title,
  description,
  initiallyChecked = false,
  disabled,
  size,
  tone,
}: PreferenceProps) {
  const id = useId();

  return (
    <div className="flex min-h-14 items-center justify-between gap-5 py-3.5">
      <div className="min-w-0 space-y-1">
        <Label htmlFor={id} className="leading-snug">{title}</Label>
        <p id={`${id}-description`} className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      <Switch
        id={id}
        aria-describedby={`${id}-description`}
        defaultChecked={initiallyChecked}
        disabled={disabled}
        size={size}
        tone={tone}
      />
    </div>
  );
}

export default function SwitchSpecimen() {
  const headingId = useId();
  const arabicHeadingId = useId();
  const toneId = useId();
  const smallId = useId();

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <section aria-label="Switch tones" className="flex flex-wrap gap-x-7 gap-y-1 px-1">
        {([
          { tone: "default", label: "Default" },
          { tone: "blue", label: "Blue" },
          { tone: "ink", label: "Ink" },
          { tone: "gold", label: "aqd gold" },
        ] as const).map(({ tone, label }) => (
          <div key={tone} className="flex min-h-11 items-center gap-3">
            <Switch id={`${toneId}-${tone}`} tone={tone} defaultChecked />
            <Label htmlFor={`${toneId}-${tone}`}>{label}</Label>
          </div>
        ))}
      </section>

      <Card role="region" aria-labelledby={headingId} className="gap-0 bg-background pb-1">
        <CardHeader className="pb-1">
          <h3 id={headingId} className="text-base font-semibold">
            Matter notifications
          </h3>
        </CardHeader>
        <CardContent className="divide-y divide-border">
          <Preference
            title="Matter updates"
            description="Get notified when someone updates a matter you follow."
            initiallyChecked
          />
          <Preference
            title="Weekly digest"
            description="Receive a weekly summary of activity on your matters."
          />
          <Preference
            title="Deadline reminders"
            description="Required by your workspace administrator."
            initiallyChecked
            disabled
          />
        </CardContent>
      </Card>

      <Card
        role="region"
        dir="rtl"
        lang="ar"
        aria-labelledby={arabicHeadingId}
        className="gap-0 bg-background pb-1"
      >
        <CardHeader className="pb-1">
          <h3 id={arabicHeadingId} className="text-base font-semibold">
            إشعارات القضايا
          </h3>
        </CardHeader>
        <CardContent>
          <Preference
            title="تحديثات القضايا"
            description="تلقَّ إشعارًا عند تحديث قضية تتابعها."
            initiallyChecked
          />
        </CardContent>
      </Card>

      <div className="flex min-h-11 items-center gap-3 px-1">
        <Switch id={smallId} size="sm" />
        <Label htmlFor={smallId}>Small switch</Label>
      </div>
    </div>
  );
}
