"use client"

import { ArrowRight } from "@/lib/icons"
import { useState } from "react"

import { Button } from "@/components/ui/button"

const timings = [
  { name: "Fast", value: 120, token: "--siui-duration-fast", purpose: "Control feedback" },
  { name: "Normal", value: 200, token: "--siui-duration-normal", purpose: "Menus and panels" },
  { name: "Slow", value: 280, token: "--siui-duration-slow", purpose: "Larger surface changes" },
]

export function MotionExample() {
  const [playing, setPlaying] = useState(false)

  return (
    <>
      <div className="siui-motion-list" data-playing={playing}>
        {timings.map(({ name, value, token, purpose }) => (
          <div key={token}>
            <div><h3>{name}</h3><p>{purpose}</p></div>
            <div className="siui-motion-track" aria-hidden="true"><span style={{ transitionDuration: `var(${token})` }} /></div>
            <code>{value} ms</code>
          </div>
        ))}
      </div>
      <Button className="siui-motion-button" variant="outline" onClick={() => setPlaying(!playing)}>
        {playing ? "Reset transitions" : "Play transitions"} <ArrowRight className="siui-forward" aria-hidden="true" />
      </Button>
      <p className="siui-panel-note">With reduced motion enabled, the controls move immediately to their final states.</p>
    </>
  )
}
