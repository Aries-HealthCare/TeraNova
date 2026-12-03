import type { Metadata } from "next";
import Image from "next/image";
import { CheckCircle2, Handshake, Layers, Lock } from "lucide-react";
import { PartnershipForm } from "@/components/forms/PartnershipForm";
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
      {/* Two Futuristic Cliff Pavilions Connected by a Luminous Golden Light Bridge */}
      <section className="relative flex min-h-[82svh] flex-col items-center justify-center overflow-hidden pt-28 pb-16 lg:pt-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        >
          <Image
            src="/images/scenes/partnership-bridge-gold.webp"
            alt="Two futuristic glass and titanium cliff pavilions linked across a twilight alpine valley by a luminous brushed-gold suspension light bridge"
            fill
            priority
            fetchPriority="high"
            unoptimized
            sizes="100vw"
            className="hidden object-cover object-center md:block"
          />
          <Image
            src="/images/scenes/mobile/partnership-bridge-gold.webp"
            alt="Luminous brushed-gold architectural bridge connecting international studio pavilions"
            fill
            priority
            fetchPriority="high"
            unoptimized
            sizes="100vw"
            className="object-cover object-center md:hidden"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#05070D]/80 via-[#05070D]/35 to-[#05070D]" />
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/55 bg-[#081326]/82 px-4 py-1.5 shadow-[0_0_24px_-6px_rgba(255,211,106,0.45)] backdrop-blur-md">
            <Handshake className="h-3.5 w-3.5 text-[#FFD36A]" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.24em] text-[#F5D58A] uppercase">
              International White-Label Bridge
            </span>
          </div>

          <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.03em] text-[#F5F7FF] sm:text-5xl lg:text-[3.75rem] lg:leading-[1.05]">
            Your Clients. Your Brand.{" "}
            <span className="text-gradient-signature block">
              Our Engineering.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#D8DEE8]/92 sm:text-lg">
            A quiet, confidential technical bridge for agencies and
            consultancies across the USA, UK, Canada, Australia, UAE and
            Singapore — delivering custom Next.js, 3D WebGL and full-stack
            builds on fixed written scope.
          </p>
        </div>
      </section>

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
