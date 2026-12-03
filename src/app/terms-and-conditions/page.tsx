import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: `Terms governing use of the ${siteConfig.brandName} website, illustrative concepts, ROI estimates and project scoping.`,
  alternates: {
    canonical: "/terms-and-conditions",
  },
};

export default function TermsPage() {
  return (
    <div className="bg-hero-cosmos pt-32 pb-24">
      <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <span className="font-mono text-xs tracking-[0.22em] text-[#00D9FF] uppercase">
          Legal Terms
        </span>
        <h1 className="mt-4 font-display text-4xl font-semibold text-[#F5F7FF]">
          Terms and Conditions
        </h1>
        <p className="mt-3 text-sm text-[#A4AEC4]">
          Effective Year: {new Date().getFullYear()} • {siteConfig.brandName}
        </p>

        <div className="glass-panel mt-10 space-y-8 rounded-3xl p-7 text-sm leading-relaxed text-[#A4AEC4] sm:p-10">
          <section>
            <h2 className="font-display text-xl font-semibold text-[#F5F7FF]">
              1. Informational Purpose &amp; Scoping
            </h2>
            <p className="mt-2.5">
              Content published on this website — including service descriptions,
              starting pricing tiers, illustrative before-and-after examples and
              workflow demonstrations — is provided for general informational
              purposes. All commercial client engagements are governed by a
              separate written scope of work, quotation and service agreement
              approved by both parties before work begins.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-[#F5F7FF]">
              2. Original Concept Portfolio Projects
            </h2>
            <p className="mt-2.5">
              Concept projects displayed in our portfolio section (such as
              MotionPeak Physiotherapy, Ivory Dental Studio, Apex Roofing
              Solutions, PrimeFlow HVAC and Aurelia Interiors) are original
              studio demonstrations created by {siteConfig.brandName} to
              illustrate design and engineering capabilities and are not
              represented as endorsements by paying customers.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-[#F5F7FF]">
              3. Hypothetical ROI Estimates &amp; No Outcome Guarantees
            </h2>
            <p className="mt-2.5">
              The interactive Website ROI Calculator produces purely
              hypothetical mathematical estimates based on user-supplied
              assumptions. {siteConfig.brandName} does not guarantee specific
              sales volumes, customer acquisition rates, revenue figures or
              search engine rankings.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-[#F5F7FF]">
              4. Pricing &amp; Third-Party Costs
            </h2>
            <p className="mt-2.5">
              Published starting prices in USD indicate entry scope thresholds.
              Final quotations depend on project requirements, technical
              complexity, content readiness and any third-party hosting, domain,
              API, email or software licensing fees, which are itemised clearly
              before engagement.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-[#F5F7FF]">
              5. Intellectual Property
            </h2>
            <p className="mt-2.5">
              All original copy, code, 3D scenes, concept artworks and branding
              on this website belong to {siteConfig.brandName} unless otherwise
              attributed. Client project intellectual property ownership and
              licensing terms are defined explicitly in each client&apos;s
              signed project agreement.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
