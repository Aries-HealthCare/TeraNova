import type { Metadata } from "next";
import { CheckCircle2, Handshake, Layers, Lock } from "lucide-react";
import { PartnershipForm } from "@/components/forms/PartnershipForm";
import { PartnershipBridgeHero } from "@/components/sections/PartnershipBridgeHero";
import { Interactive3DCard } from "@/components/ui/Interactive3DCard";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Partnership — International White-Label Agency Collaboration",
  description:
    "Confidential white-label web development, interactive 3D and full-stack engineering for marketing agencies, consultants and studios across USA, UK, Canada, Australia, UAE and Singapore.",
  alternates: {
    canonical: "/partnership",
  },
  openGraph: {
    title: `White-Label Agency Partnership | ${siteConfig.brandName}`,
    description:
      "Your Clients. Your Brand. Our Engineering. Fixed-scope, written-first white-label development bridging international studios.",
    url: `${siteConfig.url}/partnership`,
  },
};

export default function PartnershipPage() {
  return (
    <div className="bg-[#05070D]">
      {/* Two Futuristic Cliff Pavilions Connected by a Scroll-Illuminated Golden Bridge */}
      <PartnershipBridgeHero />

      {/* Partner Principles & Confidential Application Form */}
      <section className="cv-auto relative border-t border-[#D4AF37]/22 bg-[#05070D] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <Interactive3DCard maxTilt={5} className="rounded-3xl">
                <div className="gold-glass-card rounded-3xl p-6">
                  <div className="flex items-center gap-2.5 text-sm font-bold text-[#F5F7FF]">
                    <Lock className="h-4 w-4 text-[#FFD36A]" />
                    Strict Confidentiality &amp; Brand Isolation
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#D8DEE8]/85">
                    Every build, staging link and repository handover respects
                    your agency&apos;s NDA and client ownership boundaries.
                  </p>
                </div>
              </Interactive3DCard>

              <Interactive3DCard maxTilt={5} className="rounded-3xl">
                <div className="gold-glass-card rounded-3xl p-6">
                  <div className="flex items-center gap-2.5 text-sm font-bold text-[#F5F7FF]">
                    <Layers className="h-4 w-4 text-[#00D9FF]" />
                    Fixed-Scope Quotes &amp; Clean Code Handoffs
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#D8DEE8]/85">
                    Send Figma files, wireframes or a written brief and receive
                    a predictable fixed-scope technical quotation and milestone
                    calendar.
                  </p>
                </div>
              </Interactive3DCard>

              <Interactive3DCard maxTilt={5} className="rounded-3xl">
                <div className="gold-glass-card rounded-3xl p-6">
                  <div className="flex items-center gap-2.5 text-sm font-bold text-[#F5F7FF]">
                    <Handshake className="h-4 w-4 text-[#8758F5]" />
                    Written-First Async Collaboration
                  </div>
                  <ul className="mt-3 space-y-2 text-xs text-[#D8DEE8]/92">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#00D9FF]" />
                      Staging preview links at every milestone
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#00D9FF]" />
                      Zero unsolicited contact with your end clients
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#00D9FF]" />
                      Optional ongoing white-label maintenance support
                    </li>
                  </ul>
                </div>
              </Interactive3DCard>
            </div>

            <div className="lg:col-span-7">
              <div className="gold-hero-panel gold-star-flare rounded-3xl p-1">
                <PartnershipForm />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
