"use client"

import { ArrowRight } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"

const timings = [
  { name: "Fast", value: 120, token: "--folio-duration-fast", purpose: "Control feedback" },
  { name: "Normal", value: 200, token: "--folio-duration-normal", purpose: "Menus and panels" },
  { name: "Slow", value: 280, token: "--folio-duration-slow", purpose: "Larger surface changes" },
]

export function MotionExample() {
  const [playing, setPlaying] = useState(false)

  return (
    <>
      <div className="folio-motion-list" data-playing={playing}>
        {timings.map(({ name, value, token, purpose }) => (
          <div key={token}>
            <div><h3>{name}</h3><p>{purpose}</p></div>
            <div className="folio-motion-track" aria-hidden="true"><span style={{ transitionDuration: `var(${token})` }} /></div>
            <code>{value} ms</code>
          </div>
        ))}
      </div>
      <Button className="folio-motion-button" variant="outline" onClick={() => setPlaying(!playing)}>
        {playing ? "Reset transitions" : "Play transitions"} <ArrowRight className="folio-forward" aria-hidden="true" />
      </Button>
      <p className="folio-panel-note">With reduced motion enabled, the controls move immediately to their final states.</p>
    </>
  )
}
