"use client"

import { useId } from "react"
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { useDirection } from "@/components/ui/direction"

const activity = [
  { date: "2026-11-02", week: "2 Nov", opened: 24, closed: 14 },
  { date: "2026-11-09", week: "9 Nov", opened: 18, closed: 16 },
  { date: "2026-11-16", week: "16 Nov", opened: 21, closed: 19 },
  { date: "2026-11-23", week: "23 Nov", opened: 14, closed: 22 },
]

const config = {
  opened: { label: "Opened", color: "var(--chart-1)" },
  closed: { label: "Closed", color: "var(--chart-2)" },
} satisfies ChartConfig

const series = [
  { key: "opened", pattern: "solid", dash: undefined },
  { key: "closed", pattern: "dashed", dash: "5 4" },
] as const

export default function ChartSpecimen() {
  const titleId = useId()
  const hintId = useId()
  const rtl = useDirection() === "rtl"

  return (
    <section aria-labelledby={titleId} className="@container rounded-xl border border-border bg-background p-4 text-start text-foreground sm:p-6">
      <header>
        <p className="text-xs font-medium text-muted-foreground"><bdi>2–29 November 2026</bdi></p>
        <h3 id={titleId} className="mt-1 font-serif text-2xl leading-tight tracking-tight sm:text-3xl">
          Contract review activity
        </h3>
        <p className="mt-2 max-w-lg text-sm text-muted-foreground">
          <bdi>In the final week, the Commercial Legal team closed 22 matters and opened 14.</bdi>
        </p>
      </header>

      <div className="mt-5 grid gap-5 @min-[40rem]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] @min-[40rem]:gap-6">
        <figure className="min-w-0">
          <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 text-xs">
            <span className="font-medium">Matters per week</span>
            <ul role="list" aria-label="Chart legend" className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
              {series.map(({ key, pattern }) => (
                <li key={key} className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="w-5 border-t-2" style={{ borderColor: config[key].color, borderStyle: pattern }} />
                  <span>{config[key].label}<span className="sr-only">, {pattern} line</span></span>
                </li>
              ))}
            </ul>
          </figcaption>
          <p id={hintId} hidden>Use Left and Right Arrow to inspect weeks. Exact values are also in the weekly counts table.</p>
          <ChartContainer
            config={config}
            // Defer rendering the plot until Recharts measures the available width.
            initialDimension={{ width: 0, height: 192 }}
            className="aspect-auto h-48 w-full rounded-md @min-[40rem]:h-56"
          >
            <LineChart
              accessibilityLayer
              aria-labelledby={titleId}
              aria-describedby={hintId}
              data={activity}
              margin={{ top: 8, right: 4, bottom: 0, left: 4 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="week"
                reversed={rtl}
                interval={0}
                padding={{ left: 22, right: 22 }}
                height={28}
                tick={{ direction: "ltr" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                orientation={rtl ? "right" : "left"}
                domain={[0, 30]}
                ticks={[0, 10, 20, 30]}
                width={24}
                tick={{ direction: "ltr" }}
                tickLine={false}
                axisLine={false}
              />
              <ChartTooltip
                isAnimationActive={false}
                cursor={{ strokeDasharray: "3 3" }}
                content={({ accessibilityLayer, active, label, payload }) => (
                  <div role={accessibilityLayer ? "status" : undefined} aria-atomic="true">
                    <ChartTooltipContent
                      active={active}
                      label={label}
                      payload={payload}
                      hideIndicator
                      labelFormatter={(label) => <bdi>Week of {label}</bdi>}
                      className="min-w-0 w-28 border-border bg-popover text-popover-foreground motion-safe:animate-in motion-safe:fade-in-50 motion-safe:duration-(--siui-duration-fast) motion-safe:ease-siui-out"
                    />
                  </div>
                )}
              />
              {series.map(({ key, dash }) => (
                <Line
                  key={key}
                  dataKey={key}
                  type="monotoneX"
                  stroke={`var(--color-${key})`}
                  strokeWidth={2}
                  strokeDasharray={dash}
                  dot={{ r: 2.5, fill: "var(--background)", strokeDasharray: "none" }}
                  activeDot={{ r: 4, stroke: "var(--background)", strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ChartContainer>
        </figure>

        <table className="w-full self-start text-sm tabular-nums">
          <caption className="pb-2 text-start text-xs font-medium">Weekly counts</caption>
          <thead className="border-b border-border text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="py-2 pe-2 text-start font-medium">Week of</th>
              {series.map(({ key }) => (
                <th key={key} scope="col" className="py-2 ps-2 text-end font-medium">{config[key].label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {activity.map(({ date, week, ...counts }) => (
              <tr key={date}>
                <th scope="row" className="py-2 pe-2 text-start font-normal"><time dateTime={date}><bdi>{week}</bdi></time></th>
                {series.map(({ key }) => <td key={key} className="py-2 ps-2 text-end">{counts[key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
