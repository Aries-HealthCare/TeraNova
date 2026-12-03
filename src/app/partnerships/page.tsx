import type { Metadata } from "next";
import { CheckCircle2, Handshake, Lock, Layers } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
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
      "Your Clients. Your Brand. Our Engineering. Fixed-scope, written-first white-label development for agencies.",
    url: `${siteConfig.url}/partnerships`,
  },
};

export default function PartnershipsPage() {
  return (
    <div className="bg-hero-cosmos pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              as="h1"
              eyebrow="White-Label Agency Programme"
              title={
                <>
                  Your Clients. Your Brand.{" "}
                  <span className="text-gradient-brand">Our Engineering.</span>
                </>
              }
              description="Scale your agency's technical delivery without adding full-time payroll. We partner quietly behind your brand to deliver custom Next.js websites, 3D visual builds, e-commerce and automation workflows."
            />

            <div className="mt-8 space-y-4">
              <div className="glass-panel rounded-2xl p-5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-[#F5F7FF]">
                  <Lock className="h-4 w-4 text-[#00D9FF]" />
                  Strict Confidentiality &amp; Brand Isolation
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#A4AEC4]">
                  Every build, staging link and repository handover respects
                  your agency&apos;s NDA and client ownership boundaries.
                </p>
              </div>

              <div className="glass-panel rounded-2xl p-5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-[#F5F7FF]">
                  <Layers className="h-4 w-4 text-[#7957FF]" />
                  Fixed-Scope Quotes &amp; Clean Code Handoffs
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#A4AEC4]">
                  Send us Figma files, wireframes or a written brief and receive
                  a predictable fixed-scope technical quotation and milestone
                  calendar.
                </p>
              </div>

              <div className="glass-panel rounded-2xl p-5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-[#F5F7FF]">
                  <Handshake className="h-4 w-4 text-[#3478F6]" />
                  Written-First Async Collaboration
                </div>
                <ul className="mt-2.5 space-y-1.5 text-xs text-[#A4AEC4]">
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
            </div>
          </div>

          <div className="lg:col-span-7">
            <PartnershipForm />
          </div>
        </div>
      </div>
    </div>
  );
}
