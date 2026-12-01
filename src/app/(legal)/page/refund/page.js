import { LegalPageLayout } from "@/components/legal-page-layout";

export const metadata = {
  title: "Refund Policy — Pagebuild",
  description: "Pagebuild subscription cancellation and refund policy.",
};

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout title="Refund Policy">
      <p>
        We want you to love building your portfolio on Pagebuild. If something
        isn&apos;t right, this Refund Policy explains how cancellations and
        refunds work for paid Pagebuild subscriptions.
      </p>

      <section>
        <h2>1. 14-Day Money-Back Guarantee</h2>
        <p>
          For first-time upgrades to any paid Pagebuild plan (Melody, Harmony,
          or Crescendo), we offer a full refund within{" "}
          <strong>14 days</strong> of your initial purchase—no questions asked.
        </p>
      </section>

      <section>
        <h2>2. Subscription Cancellations</h2>
        <ul>
          <li>
            You can cancel your subscription anytime from your{" "}
            <strong>Settings</strong> page with one click.
          </li>
          <li>
            When you cancel, your paid features remain active through the end of
            your current monthly or annual billing period, and you will not be
            charged again.
          </li>
          <li>
            Partial-month or unused-period refunds are generally not issued
            after the 14-day window, except in cases of verified billing errors
            or duplicate charges.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Duplicate or Accidental Charges</h2>
        <p>
          If you notice an unexpected renewal, duplicate charge, or technical
          billing issue, reach out to us within 30 days and we will gladly
          investigate and issue a refund where appropriate.
        </p>
      </section>

      <section>
        <h2>4. How to Request a Refund</h2>
        <p>
          Email{" "}
          <a
            href="mailto:support@pagebuild.me?subject=Refund%20Request"
            className="text-white underline hover:text-neutral-300"
          >
            support@pagebuild.me
          </a>{" "}
          from the email address associated with your Pagebuild account and
          include your receipt or invoice number. Approved refunds are processed
          back to your original payment method within 5–10 business days.
        </p>
      </section>
    </LegalPageLayout>
  );
}
