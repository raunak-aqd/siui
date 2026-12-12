import type { Metadata } from "next"
import { cookies } from "next/headers"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"

import { GuideShell } from "@/components/guide/guide-shell"
import { directionCookie, modeCookie } from "@/components/guide/navigation"

import "./globals.css"

export const metadata: Metadata = {
  title: { default: "SIUI Design System", template: "%s | SIUI Design System" },
  description: "Design foundations and interactive components for legal workflows.",
  icons: { icon: { url: "/aqd-circle.png", type: "image/png" } },
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const preferences = await cookies()
  const mode = preferences.get(modeCookie)?.value === "dark" ? "dark" : "light"
  const direction = preferences.get(directionCookie)?.value === "rtl" ? "rtl" : "ltr"

  const sidebarOpen = preferences.get("sidebar_state")?.value !== "false"

  return (
    <html lang="en" dir={direction} className={`${GeistSans.variable} ${GeistMono.variable} ${mode}`} style={{ colorScheme: mode }}>
      <body>
        <GuideShell initialMode={mode} initialDirection={direction} initialSidebarOpen={sidebarOpen}>{children}</GuideShell>
      </body>
    </html>
  )
}
