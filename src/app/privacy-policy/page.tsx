import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${siteConfig.brandName} collects, validates, stores and safeguards information submitted through website audit, project enquiry and partnership forms.`,
  alternates: {
    canonical: "/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-hero-cosmos pt-32 pb-24">
      <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <span className="font-mono text-xs tracking-[0.22em] text-[#00D9FF] uppercase">
          Legal &amp; Data Protection
        </span>
        <h1 className="mt-4 font-display text-4xl font-semibold text-[#F5F7FF]">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-[#A4AEC4]">
          Effective Year: {new Date().getFullYear()} • {siteConfig.brandName}
        </p>

        <div className="glass-panel mt-10 space-y-8 rounded-3xl p-7 text-sm leading-relaxed text-[#A4AEC4] sm:p-10">
          <section>
            <h2 className="font-display text-xl font-semibold text-[#F5F7FF]">
              1. Information We Collect
            </h2>
            <p className="mt-2.5">
              When you voluntarily submit a Free Website Audit request, Project
              Enquiry or Agency Partnership application on this website, we
              collect only the information you enter into the form (such as your
              name, business email, organization name, country, website URL,
              project scope details and optional phone number) along with basic
              anti-spam rate-limiting signals.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-[#F5F7FF]">
              2. How We Use Submitted Information
            </h2>
            <p className="mt-2.5">
              We use your submitted details strictly to review your existing
              website when an audit is requested, respond to your written
              enquiry, prepare project quotations or explore confidential
              white-label partnerships. We do not sell, rent or trade personal
              data to third-party lead brokers or advertisers.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-[#F5F7FF]">
              3. Data Security &amp; Retention
            </h2>
            <p className="mt-2.5">
              Form submissions are transmitted over HTTPS, validated on both the
              client and server, protected against automated abuse and delivered
              only to configured studio storage or email infrastructure. We
              retain enquiry records only for as long as reasonably necessary to
              communicate with you, maintain business records or fulfil legal
              obligations.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-[#F5F7FF]">
              4. International Remote Delivery
            </h2>
            <p className="mt-2.5">
              {siteConfig.brandName} works remotely with businesses across
              international jurisdictions including the United States, United
              Kingdom, Canada, Australia, UAE, Singapore and India. By
              submitting an enquiry, you acknowledge that your written
              correspondence may be processed across borders for the sole
              purpose of responding to your request.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-[#F5F7FF]">
              5. Your Rights &amp; Requests
            </h2>
            <p className="mt-2.5">
              You may request access to, correction of or deletion of enquiry
              information you have submitted to us at any time by contacting us
              in writing via our Contact page
              {siteConfig.contactEmail
                ? ` or by emailing ${siteConfig.contactEmail}`
                : ""}
              .
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
