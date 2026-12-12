"use client"

import { useId, useState, type ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import { DirectionProvider, useDirection } from "@/components/ui/direction"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileText } from "@/lib/icons"

const languages = ["en", "ar"] as const
type Language = (typeof languages)[number]

const directions = { en: "ltr", ar: "rtl" } as const
const sections = [
  { value: "clause", reference: "§ 12.4" },
  { value: "delivery", reference: "notices@cedar.example" },
  { value: "deadline", reference: "2027-02-15" },
] as const

const notice = {
  en: {
    title: "Renewal notice",
    status: "Draft",
    sectionLabel: "Notice details",
    clause: {
      label: "Clause",
      summary: "The Cedar House supplier agreement renews for one year unless either party gives written notice of non-renewal.",
      referenceLabel: "Governing clause",
    },
    delivery: {
      label: "Delivery",
      summary: "Send the signed notice as a PDF to the counterparty’s designated notices address and retain proof of delivery in the matter file.",
      referenceLabel: "Notices address",
    },
    deadline: {
      label: "Deadline",
      summary: "The counterparty must receive the notice at least 45 days before the renewal date of 1 April 2027.",
      referenceLabel: "Last day for receipt",
    },
  },
  ar: {
    title: "إشعار التجديد",
    status: "مسودة",
    sectionLabel: "تفاصيل الإشعار",
    clause: {
      label: "البند",
      summary: "تتجدد اتفاقية التوريد مع سيدار هاوس لمدة سنة ما لم يرسل أحد الطرفين إشعارًا كتابيًا بعدم التجديد.",
      referenceLabel: "البند المنظّم للتجديد",
    },
    delivery: {
      label: "التبليغ",
      summary: "أرسل الإشعار الموقّع بصيغة PDF إلى عنوان الإشعارات المعتمد لدى الطرف المقابل، واحتفظ بإثبات التسليم في ملف المعاملة.",
      referenceLabel: "عنوان الإشعارات",
    },
    deadline: {
      label: "المهلة",
      summary: "يجب أن يتسلّم الطرف المقابل الإشعار قبل موعد التجديد في ١ أبريل ٢٠٢٧ بخمسة وأربعين يومًا على الأقل.",
      referenceLabel: "آخر يوم لاستلام الإشعار",
    },
  },
}

export default function DirectionSpecimen() {
  const [language, setLanguage] = useState<Language>("en")
  const languageId = useId()

  return (
    <div className="mx-auto grid max-w-2xl min-w-0 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
        <div>
          <p id={languageId} className="text-sm font-semibold">Preview language</p>
          <p className="text-sm text-muted-foreground">Applies to the notice below.</p>
        </div>
        <RadioGroup
          aria-labelledby={languageId}
          value={language}
          orientation="horizontal"
          onValueChange={(value) => setLanguage(value as Language)}
          className="flex w-auto max-w-full flex-wrap"
        >
          {languages.map((option) => (
            <label
              key={option}
              htmlFor={`${languageId}-${option}`}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-input px-3 text-sm font-medium has-[[aria-checked=true]]:bg-accent transition-colors duration-(--siui-duration-normal) ease-siui motion-reduce:transition-none"
            >
              <RadioGroupItem value={option} id={`${languageId}-${option}`} className="cursor-pointer" />
              <span lang={option} dir={directions[option]}>
                {option === "en" ? "English" : "العربية"}
              </span>
            </label>
          ))}
        </RadioGroup>
      </div>

      <DirectionProvider direction={directions[language]}>
        <NoticePreview />
      </DirectionProvider>
    </div>
  )
}

function NoticePreview() {
  const direction = useDirection()
  const language = direction === "rtl" ? "ar" : "en"
  const [section, setSection] = useState<string>("clause")
  const titleId = useId()

  return (
    <section
      aria-labelledby={titleId}
      lang={language}
      dir={direction}
      className="min-w-0 rounded-lg border border-border bg-background text-start text-foreground"
    >
      <header className="flex items-start gap-3 rounded-t-lg bg-muted/40 p-3 sm:p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-md border border-border bg-background">
          <FileText aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-xs text-muted-foreground"><bdi dir="ltr">MAT-2026-0142</bdi></p>
          <h3 id={titleId} className="mt-1 grid text-lg font-semibold">
            {languages.map((locale) => (
              <span key={locale} lang={locale} dir={directions[locale]} aria-hidden={locale !== language} className="col-start-1 row-start-1 aria-hidden:invisible">
                {notice[locale].title}
              </span>
            ))}
          </h3>
          <LocalizedCopy language={language} className="mt-1.5">
            {(locale) => <Badge variant="secondary">{notice[locale].status}</Badge>}
          </LocalizedCopy>
        </div>
      </header>

      <Tabs value={section} onValueChange={setSection} className="gap-0">
        <div className="border-y border-border px-3 sm:px-5">
          <TabsList
            aria-label={notice[language].sectionLabel}
            variant="line"
            indicator="slide"
            className="grid w-full grid-cols-3 p-0 group-data-horizontal/tabs:h-auto"
          >
            {sections.map(({ value }) => (
              <TabsTrigger
                key={value}
                value={value}
                className="grid h-full min-h-11 min-w-0 px-1 text-muted-foreground wrap-anywhere whitespace-normal"
              >
                {languages.map((locale) => (
                  <span key={locale} lang={locale} dir={directions[locale]} aria-hidden={locale !== language} className="col-start-1 row-start-1 aria-hidden:invisible">
                    {notice[locale][value].label}
                  </span>
                ))}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {/* Inert panels still size the grid for the longest wrapped translation. */}
        <div className="grid">
          {sections.map(({ value, reference }) => (
            <TabsContent
              key={value}
              value={value}
              forceMount
              inert={section !== value}
              aria-hidden={section !== value}
              className="col-start-1 row-start-1 min-w-0 rounded-b-lg p-3 transition-none data-[state=inactive]:invisible focus-visible:-outline-offset-2 sm:p-5"
            >
              <LocalizedCopy language={language}>
                {(locale) => (
                  <>
                    <p className="max-w-prose leading-relaxed">{notice[locale][value].summary}</p>
                    <dl className="mt-3 rounded-e-md border-s-2 border-border bg-muted/40 py-2 ps-3 pe-2">
                      <dt className="text-xs font-medium text-muted-foreground">{notice[locale][value].referenceLabel}</dt>
                      <dd className="mt-0.5 font-mono text-xs wrap-anywhere"><bdi dir="ltr">{reference}</bdi></dd>
                    </dl>
                  </>
                )}
              </LocalizedCopy>
            </TabsContent>
          ))}
        </div>
      </Tabs>
    </section>
  )
}

function LocalizedCopy({ language, className = "", children }: {
  language: Language
  className?: string
  children: (locale: Language) => ReactNode
}) {
  return (
    <div className={`grid ${className}`}>
      {languages.map((locale) => (
        <div
          key={locale}
          lang={locale}
          dir={directions[locale]}
          aria-hidden={locale !== language}
          className="col-start-1 row-start-1 min-w-0 aria-hidden:invisible aria-hidden:opacity-70 transition-opacity duration-(--siui-duration-normal) ease-siui motion-reduce:transition-none"
        >
          {children(locale)}
        </div>
      ))}
    </div>
  )
}
