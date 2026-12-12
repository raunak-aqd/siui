import { FileText } from "@/lib/icons"

import "@/components/ui/typeset.css"
import styles from "./typography.module.css"

export default function TypographySpecimen() {
  return (
    <article aria-labelledby="typeset-review-title" className={`typeset ${styles.review}`} lang="en">
      <header>
        <p className={styles.metadata}>
          <span className={styles.document}>
            <FileText aria-hidden="true" />
            <bdi>Settlement review</bdi>
          </span>
          <code><bdi dir="ltr">MAT-0427</bdi></code>
        </p>
        <h3 className={styles.title} dir="ltr" id="typeset-review-title">Check the payment window</h3>
        <p className={styles.lead} dir="ltr">
          Confirm the payment deadline with Finance before routing the Meridian Logistics settlement for signature.
        </p>
      </header>

      <section className={styles.checklist} dir="ltr">
        <h4>Approval checklist</h4>
        <ol>
          <li>Verify when the buyer received the signed delivery receipt.</li>
          <li>
            Confirm the transfer can clear within the period in{" "}
            <a className={styles.destination} href="#typeset-payment-clause" id="typeset-clause-citation">clause 7.2</a>.
          </li>
        </ol>
      </section>

      <section aria-labelledby="typeset-payment-clause" className={styles.source} dir="ltr">
        <h4 className={styles.destination} id="typeset-payment-clause" tabIndex={-1}>Clause 7.2 · Final payment</h4>
        <p className={styles.reference}><code><bdi dir="ltr">SETTLEMENT-DRAFT-04/CLAUSE-7.2</bdi></code></p>
        <figure>
          <figcaption>English working translation</figcaption>
          <blockquote><p>The final payment is due within ten business days after the buyer receives the signed delivery receipt.</p></blockquote>
        </figure>
        <figure dir="rtl" lang="ar">
          <figcaption>النص الأصلي</figcaption>
          <blockquote><p>تُستحق الدفعة النهائية خلال عشرة أيام عمل من تاريخ تسلّم المشتري إيصال التسليم الموقّع.</p></blockquote>
        </figure>
        <p className={styles.returnLink}><a href="#typeset-clause-citation">Back to the citation</a></p>
      </section>
    </article>
  )
}
