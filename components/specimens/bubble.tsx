"use client"

import { useId, useState, type ReactNode } from "react"
import { Popover as PopoverPrimitive } from "radix-ui"

import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ChevronDown, CircleCheck, FileText } from "@/lib/icons"

function Turn({ own = false, time, children }: { own?: boolean; time: string; children: ReactNode }) {
  const authorId = useId()

  return (
    <li aria-labelledby={authorId} className={own ? "flex flex-row-reverse gap-2.5" : "flex gap-2.5"}>
      <span
        aria-hidden="true"
        className="hidden size-8 shrink-0 place-items-center rounded-full border border-border bg-muted text-xs font-medium sm:grid"
      >
        {own ? "MC" : "PS"}
      </span>
      <BubbleGroup className={own ? "flex-1 items-end" : "flex-1"}>
        <p className={`flex flex-wrap items-baseline gap-x-2 text-xs ${own ? "justify-end" : ""}`}>
          <bdi id={authorId} className="font-semibold wrap-break-word">{own ? "Marcus Chen (you)" : "Priya Shah"}</bdi>
          <time dateTime={time} className="text-muted-foreground"><bdi>{time}</bdi></time>
        </p>
        {children}
      </BubbleGroup>
    </li>
  )
}

export default function BubbleSpecimen() {
  const titleId = useId()
  const noteId = useId()
  const [seen, setSeen] = useState(false)

  return (
    <section aria-labelledby={titleId} className="mx-auto max-w-xl rounded-xl border border-border bg-background">
      <header className="flex items-start gap-3 border-b border-border px-[12px] py-4 sm:px-5">
        <span className="hidden size-9 shrink-0 place-items-center rounded-lg bg-muted sm:grid">
          <FileText aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0">
          <h3 id={titleId} className="text-sm font-semibold wrap-break-word">
            <bdi>North Pier lease dispute</bdi>
          </h3>
          <p className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-xs text-muted-foreground">
            <bdi className="font-mono">MAT-0264</bdi>
            <bdi>Filing handoff</bdi>
          </p>
        </div>
      </header>

      <ol role="list" aria-label="Handoff conversation" className="grid grid-cols-1 gap-5 px-[12px] py-4 sm:p-5">
        <Turn time="09:12">
          <Bubble variant="secondary" className="max-w-[92%] sm:max-w-[80%]">
            <BubbleContent className="rounded-ss-sm px-[12px]">
              <bdi>The exhibit index is final. Can you take over Friday’s filing?</bdi>
            </BubbleContent>
          </Bubble>
        </Turn>

        <Turn own time="09:14">
          <Bubble align="end" variant="tinted" className="max-w-[92%] sm:max-w-[80%]">
            <BubbleContent className="rounded-se-sm px-[12px]">
              <bdi>I’ll file it. Is the signed authority in the bundle?</bdi>
            </BubbleContent>
          </Bubble>
        </Turn>

        <Turn time="09:16">
          <Bubble variant="secondary" className="mb-6 max-w-[92%] sm:max-w-[80%]">
            <BubbleContent className="rounded-ss-sm px-[12px] pb-4">
              <bdi>Yes, it’s behind the index. The registry closes at <bdi>14:00 GST.</bdi></bdi>
            </BubbleContent>
            <BubbleReactions className="end-2">
              <Button
                type="button"
                variant="outline"
                aria-label="Mark Priya Shah’s reply as seen"
                aria-pressed={seen}
                className="group/seen h-9 gap-[.4em] rounded-full border-transparent px-[.5em] text-xs"
                onClick={() => setSeen((current) => !current)}
              >
                <span aria-hidden="true" className="grid size-[1.2em] shrink-0 place-items-center">
                  <CircleCheck className="col-start-1 row-start-1 size-full group-aria-pressed/seen:opacity-0 motion-safe:transition-opacity motion-safe:duration-(--siui-duration-normal) motion-safe:ease-siui" />
                  <CircleCheck weight="fill" className="col-start-1 row-start-1 size-full opacity-0 group-aria-pressed/seen:opacity-100 motion-safe:transition-opacity motion-safe:duration-(--siui-duration-normal) motion-safe:ease-siui" />
                </span>
                <bdi>Seen</bdi>
              </Button>
            </BubbleReactions>
          </Bubble>

          <Popover>
            <Bubble variant="outline" className="max-w-full">
              <BubbleContent asChild className="group/note inline-flex min-h-11 items-center gap-[8px] px-[12px]">
                <PopoverTrigger type="button">
                  <bdi className="min-w-0 wrap-break-word font-medium">Filing handoff note</bdi>
                  <ChevronDown aria-hidden="true" className="ms-auto size-[16px] shrink-0 group-aria-expanded/note:rotate-180 motion-safe:transition-transform motion-safe:duration-(--siui-duration-normal) motion-safe:ease-siui" />
                </PopoverTrigger>
              </BubbleContent>
            </Bubble>
            <PopoverContent align="start" sideOffset={8} className="max-w-(--radix-popover-content-available-width) p-3" aria-labelledby={noteId}>
              <h4 id={noteId} className="font-semibold"><bdi>Filing handoff note</bdi></h4>
              <p className="text-muted-foreground">
                <bdi>File the indexed exhibits and signed authority. Send Priya the stamped copy when the receipt comes through.</bdi>
              </p>
              <PopoverPrimitive.Close asChild>
                <Button type="button" variant="outline" size="sm" className="self-start"><bdi>Close note</bdi></Button>
              </PopoverPrimitive.Close>
            </PopoverContent>
          </Popover>
        </Turn>
      </ol>
    </section>
  )
}
