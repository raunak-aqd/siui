"use client"

import { useId, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import { ArrowDown, FolderOpen } from "@/lib/icons"

import styles from "./message-scroller.module.css"

const team = {
  maya: { name: "Maya Chen", initials: "MC", role: "Closing counsel" },
  omar: { name: "Omar Haddad", initials: "OH", role: "Legal operations" },
  leila: { name: "Leila Mansour", initials: "LM", role: "Treasury" },
}

type Message = {
  author: keyof typeof team
  time: string
  text: string
}

const openingMessages: Message[] = [
  { author: "maya", time: "09:12", text: "The seller’s signature pages are in escrow. We can release them once Treasury verifies the beneficiary account against the signed funds flow." },
  { author: "omar", time: "09:25", text: "Both sets of signature pages are indexed in the closing binder. I’ll leave the release notice in draft until Treasury clears the callback." },
  { author: "leila", time: "09:38", text: "The bank has the funds flow. I’m calling the agent on the number from our verified contact list before we authorize the wire." },
  { author: "maya", time: "10:04", text: "Please save the callback record in the binder so the release decision has a clear audit trail." },
  { author: "omar", time: "10:16", text: "The release notice is ready. I’ll send it to both counsel teams once we have Treasury’s confirmation." },
]

const incomingMessages: Message[] = [
  { author: "leila", time: "10:24", text: "Callback complete. The beneficiary account matches the signed funds flow, and the verification record is in the binder." },
  { author: "maya", time: "10:31", text: "Release approved. Omar, please send the notice to both counsel teams and file the sent copy with the closing record." },
]

function ConversationMessage({ message, incoming }: { message: Message; incoming: boolean }) {
  const { name, initials, role } = team[message.author]

  return (
    <MessageScrollerItem className="[content-visibility:visible]" messageId={message.time}>
      <article className={`flex min-w-0 gap-2.5 rounded-lg p-2 sm:gap-3 ${incoming ? styles.arrival : ""}`}>
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-foreground">
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <p className="text-sm font-semibold"><bdi>{name}</bdi></p>
            <time dateTime={`2026-09-18T${message.time}:00+04:00`} dir="ltr" className="font-mono text-xs text-muted-foreground">{message.time}</time>
          </div>
          <p className="text-xs text-muted-foreground"><bdi>{role}</bdi></p>
          <p className="mt-1.5 text-sm sm:leading-relaxed"><bdi>{message.text}</bdi></p>
        </div>
      </article>
    </MessageScrollerItem>
  )
}

export default function MessageScrollerSpecimen() {
  const viewportId = useId()
  const viewport = useRef<HTMLDivElement>(null)
  const [received, setReceived] = useState(0)
  const allReceived = received === incomingMessages.length
  const messages = [...openingMessages, ...incomingMessages.slice(0, received)]

  return (
    <div className="mx-auto max-w-xl min-w-0 overflow-hidden rounded-xl border bg-background">
      <header className="flex items-center gap-3 border-b bg-muted/30 px-3 py-3 sm:px-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg border bg-background">
          <FolderOpen aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground"><bdi className="font-mono">MAT-2416</bdi> · Closing team</p>
          <h3 className="text-base font-semibold">Harbor Point escrow release</h3>
        </div>
      </header>
      <div className="h-88">
        <MessageScrollerProvider autoScroll>
          <MessageScroller>
            <MessageScrollerViewport
              aria-label="Harbor Point closing conversation"
              className="flex-1"
              id={viewportId}
              ref={viewport}
            >
              <MessageScrollerContent className="gap-2 px-2 py-3 sm:px-4">
                <MessageScrollerItem className="flex items-center gap-2 px-2 text-xs font-medium text-muted-foreground [content-visibility:visible]">
                  <span aria-hidden="true" className="h-px flex-1 bg-border" />
                  <time dateTime="2026-09-18"><bdi>18 September 2026 · GST</bdi></time>
                  <span aria-hidden="true" className="h-px flex-1 bg-border" />
                </MessageScrollerItem>
                {messages.map((message, index) => (
                  <ConversationMessage key={message.time} message={message} incoming={index >= openingMessages.length} />
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <footer className="grid shrink-0 grid-cols-2 gap-2 border-t bg-muted/40 px-3 py-2 sm:flex sm:justify-between sm:px-5">
              <MessageScrollerButton
                aria-controls={viewportId}
                behavior="instant"
                className="static h-auto min-h-9 min-w-0 translate-x-0 whitespace-normal px-2 py-1.5 rtl:translate-x-0"
                onClick={() => viewport.current?.focus({ preventScroll: true })}
                size="default"
              >
                <ArrowDown aria-hidden="true" />
                Jump to latest
              </MessageScrollerButton>
              <Button
                aria-controls={viewportId}
                aria-disabled={allReceived}
                className="h-auto min-h-9 min-w-0 whitespace-normal px-2 py-1.5 aria-disabled:opacity-60"
                onClick={() => setReceived((count) => Math.min(count + 1, incomingMessages.length))}
                type="button"
                variant="outline"
              >
                Simulate update
              </Button>
            </footer>
          </MessageScroller>
        </MessageScrollerProvider>
      </div>
    </div>
  )
}
