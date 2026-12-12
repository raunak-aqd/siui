"use client"

import { useId, useState, type ReactNode } from "react"
import { Popover as PopoverPrimitive } from "radix-ui"

import { IconTransition } from "@/components/motion/icon-transition"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Message, MessageAvatar, MessageContent, MessageFooter, MessageHeader } from "@/components/ui/message"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Bookmark, CircleCheck, FileText } from "@/lib/icons"

const actionClass = "h-auto min-h-11 max-w-full gap-1.5 py-2 text-start whitespace-normal"
const feedback = {
  idle: "",
  saved: "Message saved to matter notes.",
  removed: "Message removed from saved notes.",
}

function CaseMessage({ outgoing = false, sender, initials, time, children }: {
  outgoing?: boolean
  sender: string
  initials: string
  time: string
  children: ReactNode
}) {
  const senderId = useId()

  return (
    <Message role="article" aria-labelledby={senderId} align={outgoing ? "end" : "start"}>
      <MessageAvatar
        aria-hidden="true"
        className="self-start @max-[200px]:hidden group-has-data-[slot=message-footer]/message:translate-y-0"
      >
        <Avatar>
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      </MessageAvatar>
      <MessageContent className="gap-1.5">
        <MessageHeader className="items-baseline gap-x-2 gap-y-0.5 px-0 group-data-[align=end]/message:justify-end">
          <bdi id={senderId} className="min-w-0 font-semibold text-foreground wrap-break-word">{sender}</bdi>
          <time dateTime={`2026-12-10T${time}:00+04:00`} className="min-w-0 tabular-nums wrap-break-word">
            <bdi dir="ltr">{time} GST</bdi>
          </time>
        </MessageHeader>
        {children}
      </MessageContent>
    </Message>
  )
}

function ClauseExcerpt() {
  const titleId = useId()

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" className={actionClass}>
          <FileText aria-hidden="true" />
          <bdi className="min-w-0 wrap-anywhere">View clause</bdi>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={8}
        collisionPadding={12}
        aria-labelledby={titleId}
        className="w-80 max-h-(--radix-popover-content-available-height) max-w-(--radix-popover-content-available-width) overflow-auto border border-border p-4"
      >
        <div>
          <p className="text-xs text-muted-foreground"><bdi>Settlement release · Draft v3</bdi></p>
          <h4 id={titleId} className="mt-1 font-semibold"><bdi>4.2 Payment and release</bdi></h4>
        </div>
        <blockquote className="border-s-2 border-border ps-3 leading-relaxed">
          <bdi>On receipt of the final invoice payment, the contractor releases all claims arising from that invoice.</bdi>
        </blockquote>
        <PopoverPrimitive.Close asChild>
          <Button type="button" variant="ghost" className={`self-end ${actionClass}`}>Close</Button>
        </PopoverPrimitive.Close>
      </PopoverContent>
    </Popover>
  )
}

export default function MessageSpecimen() {
  const titleId = useId()
  const [saveState, setSaveState] = useState<keyof typeof feedback>("idle")
  const saved = saveState === "saved"

  return (
    <section aria-labelledby={titleId} className="@container mx-auto max-w-2xl rounded-xl border border-border bg-background text-start text-foreground">
      <header className="flex items-start gap-3 rounded-t-xl border-b border-border bg-muted/40 px-[12px] py-3 sm:p-5">
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-background @max-[200px]:hidden">
          <FileText className="size-5" weight="duotone" />
        </span>
        <div className="min-w-0">
          <h3 id={titleId} className="text-sm font-semibold wrap-break-word">
            <bdi>Al Noor fit-out dispute</bdi>
          </h3>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs text-muted-foreground wrap-break-word">
            <bdi dir="ltr" className="font-mono">MAT-0418</bdi>
            <time dateTime="2026-12-10"><bdi>10 Dec 2026</bdi></time>
          </p>
        </div>
      </header>

      <div className="grid gap-6 px-[12px] py-3 sm:p-5">
        <CaseMessage outgoing sender="Daniel Lee (you)" initials="DL" time="10:24">
          <Bubble align="end" variant="outline" className="max-w-full">
            <BubbleContent className="rounded-se-sm">
              <bdi>Does the revised settlement release cover the retention balance?</bdi>
            </BubbleContent>
          </Bubble>
        </CaseMessage>

        <CaseMessage sender="Mariam Al Mansouri" initials="MA" time="10:31">
          <Bubble variant="muted" className="max-w-full sm:max-w-md">
            <BubbleContent className="rounded-ss-sm">
              <bdi>
                Clause <bdi dir="ltr">4.2</bdi> covers the final invoice only. The Arabic schedule lists <bdi dir="ltr">AED 80,000</bdi> as <bdi lang="ar" dir="rtl">المبلغ المحتجز</bdi> (retention). Ask opposing counsel to include that amount in the release before we approve it.
              </bdi>
            </BubbleContent>
          </Bubble>
          <MessageFooter className="mt-0.5 gap-x-1.5 gap-y-1.5 px-0">
            <ClauseExcerpt />
            <Button
              type="button"
              variant="ghost"
              aria-label="Save message"
              aria-pressed={saved}
              className={`${actionClass} focus-visible:border-transparent`}
              onClick={() => setSaveState((current) => current === "saved" ? "removed" : "saved")}
            >
              <IconTransition active={saved} inactiveIcon={<Bookmark />} activeIcon={<Bookmark weight="fill" />} />
              Save
            </Button>
            <div className="grid min-w-0 basis-full">
              <span role="status" className="sr-only">{feedback[saveState]}</span>
              {(["saved", "removed"] as const).map((state) => {
                const Icon = state === "saved" ? CircleCheck : Bookmark
                return (
                  <span
                    key={state}
                    aria-hidden="true"
                    data-visible={saveState === state}
                    className="col-start-1 row-start-1 flex items-start gap-1.5 opacity-0 data-[visible=true]:opacity-100 motion-safe:translate-y-0.5 motion-safe:transition-[opacity,translate] motion-safe:duration-(--siui-duration-normal) motion-safe:ease-siui-in-out motion-safe:data-[visible=true]:translate-y-0 motion-reduce:transition-none"
                  >
                    <Icon className="size-4 shrink-0" />
                    <bdi className="min-w-0 wrap-break-word">{feedback[state]}</bdi>
                  </span>
                )
              })}
            </div>
          </MessageFooter>
        </CaseMessage>
      </div>
    </section>
  )
}
