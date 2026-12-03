import { LegalPageLayout } from "@/components/legal-page-layout";

export const metadata = {
  title: "Privacy Policy — Pagebuild",
  description: "How Pagebuild collects, uses, and protects your information.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout title="Privacy Policy">
      <p>
        At Pagebuild (&ldquo;Pagebuild&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;,
        or &ldquo;us&rdquo;), we respect your privacy and are committed to
        protecting the personal information you share with us when using
        pagebuild.me and our portfolio builder services.
      </p>

      <section>
        <h2>1. Information We Collect</h2>
        <ul>
          <li>
            <strong>Account Information:</strong> Your name, email address,
            username/handle, and authentication credentials when you create an
            account.
          </li>
          <li>
            <strong>Portfolio Content:</strong> Links, project descriptions,
            uploaded images, social profiles, skills, CV details, and custom
            domain settings you publish on your Pagebuild page.
          </li>
          <li>
            <strong>Usage &amp; Analytics Data:</strong> Aggregated page views,
            link clicks, referrer sources, device types, and browser metadata
            used to power your dashboard analytics.
          </li>
          <li>
            <strong>Payment Information:</strong> Billing details are processed
            securely by our payment provider (Stripe). We do not store full
            credit card numbers on our servers.
          </li>
        </ul>
      </section>

      <section>
        <h2>2. How We Use Your Information</h2>
        <ul>
          <li>To provide, maintain, and personalize your Pagebuild workspace.</li>
          <li>To host and serve your public portfolio page and custom domains.</li>
          <li>To deliver real-time analytics and performance insights.</li>
          <li>To process subscriptions, invoices, and customer support requests.</li>
          <li>To detect, prevent, and address fraud, abuse, or security issues.</li>
        </ul>
      </section>

      <section>
        <h2>3. Data Sharing &amp; Third-Party Services</h2>
        <p>
          We never sell your personal data. We only share data with trusted
          infrastructure, analytics, and payment subprocessors (such as hosting
          providers and Stripe) strictly as needed to operate Pagebuild, or when
          required by applicable law.
        </p>
      </section>

      <section>
        <h2>4. Data Retention &amp; Your Rights</h2>
        <p>
          You can update, export, or delete your portfolio content and account
          at any time from your dashboard Settings. Upon account deletion, we
          remove your personal data within 30 days unless retention is required
          by law.
        </p>
      </section>

      <section>
        <h2>5. Contact Us</h2>
        <p>
          If you have any questions about this Privacy Policy, please contact us
          at{" "}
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
