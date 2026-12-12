"use client";

import { useId, useState } from "react";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

type PreferenceProps = {
  title: string;
  description: string;
  initiallyChecked?: boolean;
  disabled?: boolean;
  stateLabels?: { on: string; off: string };
};

function Preference({
  title,
  description,
  initiallyChecked = false,
  disabled = false,
  stateLabels = { on: "On", off: "Off" },
}: PreferenceProps) {
  const id = useId();
  const [checked, setChecked] = useState(initiallyChecked);

  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="min-w-0 space-y-1.5">
        <Label htmlFor={id}>{title}</Label>
        <p id={`${id}-description`} className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-4">
        <span
          aria-hidden="true"
          className="min-w-8 text-end text-xs font-medium text-muted-foreground data-[active=true]:text-primary"
          data-active={checked}
        >
          {checked ? stateLabels.on : stateLabels.off}
        </span>
        <Switch
          id={id}
          aria-describedby={`${id}-description`}
          checked={checked}
          disabled={disabled}
          onCheckedChange={setChecked}
          className="cursor-pointer data-unchecked:border-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none motion-reduce:[&_[data-slot=switch-thumb]]:transition-none rtl:[&_[data-slot=switch-thumb][data-state=checked]]:-translate-x-[calc(100%-2px)]!"
        />
      </div>
    </div>
  );
}

export default function SwitchSpecimen() {
  const headingId = useId();
  const arabicHeadingId = useId();

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Card role="region" aria-labelledby={headingId} className="gap-0 bg-background pb-0">
        <CardHeader className="pb-3">
          <h3 id={headingId} className="text-lg font-semibold tracking-tight">
            Matter notifications
          </h3>
        </CardHeader>
        <CardContent className="divide-y divide-border border-t border-border">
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
        className="gap-0 bg-background pb-0"
      >
        <CardHeader className="pb-3">
          <h3 id={arabicHeadingId} className="text-lg font-semibold">
            إشعارات القضايا
          </h3>
        </CardHeader>
        <CardContent className="border-t border-border">
          <Preference
            title="تحديثات القضايا"
            description="تلقَّ إشعارًا عند تحديث قضية تتابعها."
            initiallyChecked
            stateLabels={{ on: "مفعّل", off: "متوقف" }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
