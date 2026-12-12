import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

const checks = [
  {
    id: "scope",
    title: "Confirm the matter scope",
    description: "Compare the engagement letter with the intake record. Confirm the client entity, the instructions it gave, and the jurisdictions covered by the engagement. Record any open question and the person responsible for resolving it before the review moves forward.",
  },
  {
    id: "evidence",
    title: "Review the supporting documents",
    description: "Check that the file contains the executed agreement, all referenced schedules, and the latest correspondence. Note any missing signature pages or conflicting dates and identify the source needed to resolve each discrepancy.",
  },
  {
    id: "sign-off",
    title: "Prepare the matter for sign-off",
    description: "Summarize the material findings, list the remaining decisions, and confirm who has authority to approve each one. Include the filing deadline and flag any evidence that may change the recommended next step.",
  },
]

export default function AccordionSpecimen() {
  return (
    <div className="mx-auto max-w-xl rounded-xl border border-border bg-background p-3 text-foreground sm:p-5">
      <h3 className="px-3 pb-3 font-serif text-xl">Matter review checks</h3>
      <Accordion type="single" collapsible defaultValue="scope">
        {checks.map(({ id, title, description }) => (
          <AccordionItem value={id} key={id}>
            <AccordionTrigger>{title}</AccordionTrigger>
            <AccordionContent className="max-w-prose leading-relaxed text-muted-foreground">
              <p>{description}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
