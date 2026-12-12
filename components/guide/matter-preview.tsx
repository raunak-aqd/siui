"use client"

import { Check, CircleCheck, Clock3, FileCheck2, FileText, FolderOpen, ShieldCheck } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function MatterPreview() {
  const [reviewed, setReviewed] = useState(false)

  return (
    <section className="folio-matter-stage" aria-label="Interactive matter preview">
      <div className="folio-matter-caption">
        <span><FolderOpen size={15} aria-hidden="true" /> Matter workspace</span>
        <span><span className="folio-live-dot" aria-hidden="true" /> Live preview</span>
      </div>
      <Card className="folio-matter-card">
        <div className="folio-matter-heading">
          <p className="folio-matter-id"><bdi>MAT-0248</bdi></p>
          <h2>Northstar renewal</h2>
          <p>Commercial · Vendor agreement</p>
        </div>
        <Badge className="folio-matter-state" data-reviewed={reviewed} role="status">
          {reviewed ? <CircleCheck aria-hidden="true" /> : <Clock3 aria-hidden="true" />}
          {reviewed ? "Reviewed" : "In review"}
        </Badge>
        <Tabs defaultValue="summary" className="folio-matter-tabs">
          <TabsList variant="line" aria-label="Matter details">
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>
          <TabsContent value="summary" className="folio-matter-content">
            <div className="folio-document">
              <div className="folio-document-icon"><FileText size={17} aria-hidden="true" /></div>
              <div><strong>Master services agreement</strong><small>Version 3 · Updated 12 Dec</small></div>
            </div>
            <div className="folio-matter-bottom">
              <span><ShieldCheck size={14} aria-hidden="true" /> {reviewed ? "Review complete" : "Legal review"}</span>
              <Button size="sm" variant={reviewed ? "outline" : "default"} onClick={() => setReviewed(!reviewed)}>
                {reviewed ? "Reopen review" : <><Check aria-hidden="true" /> Mark reviewed</>}
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="activity" className="folio-matter-content">
            <div className="folio-document">
              <div className="folio-document-icon"><FileCheck2 size={17} aria-hidden="true" /></div>
              <div><strong>{reviewed ? "Legal review completed" : "Version 3 uploaded"}</strong><small>{reviewed ? "Just now · Legal team" : "12 Dec · Priya Shah"}</small></div>
            </div>
            <div className="folio-matter-bottom"><span><Clock3 size={14} aria-hidden="true" /> Latest activity</span></div>
          </TabsContent>
        </Tabs>
      </Card>
      <div className="folio-matter-footnote"><span>Commercial contracts</span><span>Review workflow</span></div>
    </section>
  )
}
