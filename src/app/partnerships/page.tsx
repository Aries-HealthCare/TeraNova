import type { Metadata } from "next";
import { CheckCircle2, Handshake, Layers, Lock } from "lucide-react";
import { CinematicStage } from "@/components/ui/CinematicStage";
import { PartnershipForm } from "@/components/forms/PartnershipForm";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "White-Label Agency Partnership Programme",
  description:
    "Confidential white-label web development, interactive 3D and full-stack engineering for marketing agencies and digital consultancies worldwide.",
  alternates: {
    canonical: "/partnerships",
  },
  openGraph: {
    title: `White-Label Agency Partnerships | ${siteConfig.brandName}`,
    description:
      "Your Clients. Your Brand. Our Engineering. Fixed-scope, written-first white-label development bridging international studios.",
    url: `${siteConfig.url}/partnerships`,
  },
};

export default function PartnershipsPage() {
  return (
    <div className="bg-[#03050A]">
      {/* Two Architectural Pavilions Connected by Luminous Bridge Hero */}
      <CinematicStage
        desktopImage="/images/scenes/partnerships-bridge.jpg"
        mobileImage="/images/scenes/mobile/partnerships-bridge.jpg"
        imageAlt="Two contemporary glass and titanium architectural pavilions facing across a twilight alpine chasm linked by a luminous optical-glass suspension skybridge"
        priority
        className="flex min-h-[78svh] items-center pt-32 pb-16"
        overlayClassName="bg-gradient-to-b from-[#03050A]/80 via-[#03050A]/42 to-[#03050A]"
      >
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F7F8FC]/15 bg-[#060A15]/80 px-4 py-1.5 backdrop-blur-md">
            <Handshake className="h-3.5 w-3.5 text-[#38D9FF]" />
            <span className="font-mono text-[11px] tracking-[0.24em] text-[#C5CEE0] uppercase">
              International White-Label Bridge
            </span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-semibold tracking-[-0.03em] text-[#F7F8FC] sm:text-5xl lg:text-[4rem] lg:leading-[1.05]">
            Your Clients. Your Brand.{" "}
            <span className="font-editorial italic font-normal text-gradient-brand">
              Our Engineering.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#C5CEE0] sm:text-lg">
            A quiet, confidential technical bridge for agencies and
            consultancies across the USA, UK, Canada, Australia, UAE and
            Singapore — delivering custom Next.js, 3D WebGL and full-stack
            builds on fixed written scope.
          </p>
        </div>
      </CinematicStage>

      {/* Partner Principles & Confidential Application Form */}
      <section className="relative border-t border-[#F7F8FC]/10 bg-[#050812] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div className="optical-card rounded-3xl p-6">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-[#F7F8FC]">
                  <Lock className="h-4 w-4 text-[#38D9FF]" />
                  Strict Confidentiality &amp; Brand Isolation
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#98A4BE]">
                  Every build, staging link and repository handover respects
                  your agency&apos;s NDA and client ownership boundaries.
                </p>
              </div>

              <div className="optical-card rounded-3xl p-6">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-[#F7F8FC]">
                  <Layers className="h-4 w-4 text-[#9B82FF]" />
                  Fixed-Scope Quotes &amp; Clean Code Handoffs
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#98A4BE]">
                  Send Figma files, wireframes or a written brief and receive a
                  predictable fixed-scope technical quotation and milestone
                  calendar.
                </p>
              </div>

              <div className="optical-card rounded-3xl p-6">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-[#F7F8FC]">
                  <Handshake className="h-4 w-4 text-[#2E74FF]" />
                  Written-First Async Collaboration
                </div>
                <ul className="mt-3 space-y-2 text-xs text-[#C5CEE0]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#38D9FF]" />
                    Staging preview links at every milestone
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#38D9FF]" />
                    Zero unsolicited contact with your end clients
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#38D9FF]" />
                    Optional ongoing white-label maintenance support
                  </li>
                </ul>
              </div>
            </div>

            <div className="lg:col-span-7">
              <PartnershipForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
