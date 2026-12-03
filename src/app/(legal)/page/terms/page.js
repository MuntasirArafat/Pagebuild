import { LegalPageLayout } from "@/components/legal-page-layout";

export const metadata = {
  title: "Terms of Service — Pagebuild",
  description: "Terms and conditions governing your use of Pagebuild.",
};

export default function TermsOfServicePage() {
  return (
    <LegalPageLayout title="Terms of Service">
      <p>
        By accessing or using Pagebuild (pagebuild.me), you agree to be bound
        by these Terms of Service. If you do not agree to these terms, please do
        not use our services.
      </p>

      <section>
        <h2>1. Accounts &amp; Eligibility</h2>
        <p>
          You must provide accurate information when creating a Pagebuild
          account and are responsible for safeguarding your login credentials.
          You are responsible for all activity that occurs under your account.
        </p>
      </section>

      <section>
        <h2>2. User Content &amp; Acceptable Use</h2>
        <p>
          You retain full ownership of all content, images, projects, and links
          you publish on Pagebuild. By publishing content, you grant us a
          limited license to host, display, and deliver that content as part of
          the service. You agree not to use Pagebuild to distribute malware,
          phishing links, spam, illegal content, or material that infringes
          third-party intellectual property rights.
        </p>
      </section>

      <section>
        <h2>3. Subscriptions &amp; Billing</h2>
        <p>
          Pagebuild offers a free Starter/Hum plan as well as paid plans
          (Melody, Harmony, Crescendo) billed monthly or annually in USD.
          Subscriptions renew automatically until cancelled. You may cancel or
          change your plan at any time from your account settings.
        </p>
      </section>

      <section>
        <h2>4. Custom Domains &amp; Availability</h2>
        <p>
          Paid plans allow connecting custom domains. While we strive for high
          uptime and fast global delivery, Pagebuild is provided &ldquo;as
          is&rdquo; without warranties of uninterrupted availability.
        </p>
      </section>

      <section>
        <h2>5. Termination</h2>
        <p>
          We may suspend or terminate accounts that violate these Terms or
          abuse the platform. You may stop using Pagebuild and delete your
          account at any time.
        </p>
      </section>

      <section>
        <h2>6. Contact</h2>
        <p>
          Questions regarding these Terms can be sent to{" "}
          <a
            href="mailto:support@pagebuild.org"
            className="text-white underline hover:text-neutral-300"
          >
            support@pagebuild.org
          </a>
          .
        </p>
      </section>
    </LegalPageLayout>
  );
}
