"use client"

import { Check, CircleCheck, Clock3, FileCheck2, FileText, FolderOpen, ShieldCheck } from "@/lib/icons"
import { useState } from "react"

import { IconTransition } from "@/components/motion/icon-transition"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { PendingTabPanel, TabLoadingStatus, TabPanelSkeleton, usePendingTabsDemo } from "@/components/guide/pending-tabs-demo"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

function MatterPanelPlaceholder({ hasAction = false }: { hasAction?: boolean }) {
  return (
    <>
      <div className="siui-document">
        <TabPanelSkeleton className="h-[33px] w-[31px] shrink-0" />
        <div className="min-w-0 flex-1 space-y-1">
          <TabPanelSkeleton className="h-3 w-36 max-w-full" />
          <TabPanelSkeleton className="h-2 w-24 max-w-full" />
        </div>
      </div>
      <div className="siui-matter-bottom">
        <TabPanelSkeleton className="h-3 w-22 max-w-full" />
        {hasAction && <TabPanelSkeleton className="h-7 w-28" />}
      </div>
    </>
  )
}

export function MatterPreview() {
  const [reviewed, setReviewed] = useState(false)
  const { tabs, pendingValue } = usePendingTabsDemo("summary")

  return (
    <section className="siui-matter-stage" aria-label="Interactive matter preview">
      <div className="siui-matter-caption">
        <span><FolderOpen size={15} aria-hidden="true" /> Matter workspace</span>
        <span><span className="siui-live-dot" aria-hidden="true" /> Live preview</span>
      </div>
      <Card className="siui-matter-card">
        <div className="siui-matter-heading">
          <p className="siui-matter-id"><bdi>MAT-0248</bdi></p>
          <h2>Northstar renewal</h2>
          <p>Commercial · Vendor agreement</p>
        </div>
        <Badge variant="outline" className="siui-matter-state h-6" data-reviewed={reviewed} role="status">
          <span className="inline-flex shrink-0">
            <IconTransition
              active={reviewed}
              inactiveIcon={<Clock3 size={16} weight="duotone" />}
              activeIcon={<CircleCheck size={16} weight="duotone" />}
            />
          </span>
          {reviewed ? "Reviewed" : "In review"}
        </Badge>
        <Tabs {...tabs} className="siui-matter-tabs">
          <TabsList variant="line" aria-label="Matter details">
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>
          <TabLoadingStatus label={pendingValue === "summary" ? "Summary" : pendingValue === "activity" ? "Activity" : undefined} />
          <PendingTabPanel
            value="summary"
            pendingValue={pendingValue}
            className="siui-matter-content"
            placeholder={<MatterPanelPlaceholder hasAction />}
          >
            <div className="siui-document">
              <div className="siui-document-icon"><FileText size={17} aria-hidden="true" /></div>
              <div><strong>Master services agreement</strong><small>Version 3 · Updated 12 Dec</small></div>
            </div>
            <div className="siui-matter-bottom">
              <span><ShieldCheck size={14} aria-hidden="true" /> {reviewed ? "Review complete" : "Legal review"}</span>
              <Button size="sm" className="min-w-28" variant={reviewed ? "outline" : "default"} onClick={() => setReviewed(!reviewed)}>
                {reviewed ? "Reopen review" : <><Check aria-hidden="true" /> Mark reviewed</>}
              </Button>
            </div>
          </PendingTabPanel>
          <PendingTabPanel
            value="activity"
            pendingValue={pendingValue}
            className="siui-matter-content"
            placeholder={<MatterPanelPlaceholder />}
          >
            <div className="siui-document">
              <div className="siui-document-icon"><FileCheck2 size={17} aria-hidden="true" /></div>
              <div><strong>{reviewed ? "Legal review completed" : "Version 3 uploaded"}</strong><small>{reviewed ? "Just now · Legal team" : "12 Dec · Priya Shah"}</small></div>
            </div>
            <div className="siui-matter-bottom"><span><Clock3 size={14} aria-hidden="true" /> Latest activity</span></div>
          </PendingTabPanel>
        </Tabs>
      </Card>
      <div className="siui-matter-footnote"><span>Commercial contracts</span><span>Review workflow</span></div>
    </section>
  )
}
