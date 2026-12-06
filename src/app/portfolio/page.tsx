import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Code2,
  Globe2,
  Layers,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PortfolioShowcaseHub } from "@/components/sections/PortfolioShowcaseHub";
import { PortfolioCarousel3D } from "@/components/sections/PortfolioCarousel3D";
import { ContactEnquiryForm } from "@/components/forms/ContactEnquiryForm";
import { Ambient3DParticles } from "@/components/three/SceneWrappers";
import { getWhatsAppUrl, siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Portfolio — High-Converting Website Showcases & Case Studies",
  description:
    "Inspect TeraNova Infotech's bespoke website showcases, desktop & mobile UI architecture, and lead-generation funnels across healthcare, dental, roofing, HVAC and luxury interior design. Commission a custom build for UK, USA, Canada & global markets.",
  alternates: {
    canonical: "/portfolio",
  },
  openGraph: {
    title: `Portfolio Showcases & Work Studies | ${siteConfig.brandName}`,
    description:
      "Proper desktop & mobile website showcases engineered to generate daily leads across UK, USA, Canada and international markets.",
    url: `${siteConfig.url}/portfolio`,
  },
};

const portfolioPillars = [
  { icon: Layers, value: "5 Showcases", label: "Bespoke Desktop + Mobile UI" },
  { icon: Code2, value: "12 Sectors", label: "Conversion Blueprints" },
  { icon: Globe2, value: "UK · USA · CA", label: "+ Global Remote Delivery" },
  { icon: ShieldCheck, value: "100% Custom", label: "Full Code & IP Ownership" },
];

export default function PortfolioIndexPage() {
  const whatsappHref = getWhatsAppUrl(
    "Hi TeraNova Infotech, I just reviewed your Portfolio showcases and would like to commission a high-converting website for my business."
  );

  return (
    <div className="bg-[#04060E]">
      {/* Section 1: Luxury Editorial Portfolio Hero */}
      <section className="relative overflow-hidden pt-28 pb-14 lg:pt-32 lg:pb-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        >
          <Image
            src="/images/uploaded/portfolio-horizon-backdrop.webp"
            alt="Twilight glowing mountain horizon with luminous violet arc and studio showcase stage"
            fill
            priority
            sizes="100vw"
            className="object-cover object-top contrast-[1.08] saturate-[1.15]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#04060E]/92 via-[#04060E]/58 to-[#04060E]/22" />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#04060E] via-[#04060E]/70 to-transparent" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
        >
          <Ambient3DParticles variant="portfolio" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <header className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#D4AF37]/45 bg-[#080E22]/82 px-4 py-1.5 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-[#FFD36A]" />
                <span className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#FFF1C6] uppercase">
                  Selected Portfolio &amp; Work Studies
                </span>
              </div>

              <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.65rem] lg:leading-[1.04]">
                Websites Engineered to{" "}
                <span className="font-editorial block font-normal italic text-gradient-signature">
                  Generate Daily Leads.
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#E2E8F8]/92 sm:text-[15.5px]">
                Inspect our original studio showcases across high-value
                commercial sectors — each crafted with desktop &amp; mobile UI
                precision, sub-second Next.js architecture, and structured
                conversion funnels designed to turn visitors into enquiries.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#portfolio-gallery"
                  className="btn-teranova-gradient gold-light-sweep inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold"
                >
                  Inspect All Showcases
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#commission-project"
                  className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-[#FFF1C6]"
                >
                  Commission a Similar Build
                </a>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#25D366]/45 bg-[#25D366]/12 px-4 py-3 text-xs font-medium text-[#86EFAC] backdrop-blur-md transition-colors hover:border-[#25D366] hover:bg-[#25D366]/22 hover:text-white"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp {siteConfig.whatsappNumber}
                </a>
              </div>
            </header>

            {/* Right Trust Metrics Strip */}
            <div className="lg:col-span-5">
              <div className="gold-glass-bar grid grid-cols-2 gap-4 rounded-2xl p-5">
                {portfolioPillars.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.value} className="flex items-start gap-3">
                      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#FFD36A]" />
                      <div>
                        <div className="font-display text-base font-bold text-white">
                          {item.value}
                        </div>
                        <div className="text-[11px] text-[#C5CEE0]">
                          {item.label}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Proper Interactive Multi-Device Portfolio Gallery */}
      <section
        id="portfolio-gallery"
        className="relative z-10 border-t border-[#D4AF37]/20 bg-[#05070D] py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <PortfolioShowcaseHub />
        </div>
      </section>

      {/* Section 3: Interactive 3D Hardware Inspector */}
      <section className="relative z-10 border-t border-[#D4AF37]/20 bg-[#04060E] py-16 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold tracking-[0.24em] text-[#FFD36A] uppercase">
                Interactive 3D Hardware Studio
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                Inspect Every Showcase Across 3D Desktop, Tablet &amp; Mobile
              </h2>
            </div>
            <Link
              href="/audit"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#00D9FF] hover:underline"
            >
              Get a Free Written Audit of Your Current Website →
            </Link>
          </div>
          <PortfolioCarousel3D />
        </div>
      </section>

      {/* Section 4: Direct Commission & Lead Capture Section */}
      <section
        id="commission-project"
        className="relative z-10 border-t border-[#D4AF37]/25 bg-[#05070D] py-20"
      >
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="font-mono text-xs font-semibold tracking-[0.24em] text-[#00D9FF] uppercase">
                Commission Your Flagship Website
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
                Ready for a Website That{" "}
                <span className="text-gradient-signature">
                  Converts Every Day?
                </span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#D8DEE8]/88">
                Tell us which portfolio style fits your business — or share your
                current website URL. Start with a complimentary personalised
                homepage concept and receive a written fixed-scope regional
                quotation for UK, USA, Canada, Europe, UAE, Australia, India and
                global markets.
              </p>

              <div className="mt-6 space-y-3">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gold-glass-card flex items-center gap-3.5 rounded-2xl p-4 transition-colors hover:border-[#25D366]/70"
                >
                  <div className="gold-icon-tile inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                    <MessageCircle className="h-5 w-5 text-[#25D366]" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-white">
                      WhatsApp Direct (Fastest Response)
                    </div>
                    <div className="text-xs font-medium text-[#86EFAC]">
                      {siteConfig.whatsappNumber}
                    </div>
                  </div>
                </a>

                <a
                  href={siteConfig.contactPhoneHref}
                  className="gold-glass-card flex items-center gap-3.5 rounded-2xl p-4 transition-colors hover:border-[#00D9FF]/60"
                >
                  <div className="gold-icon-tile inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                    <Phone className="h-5 w-5 text-[#00D9FF]" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-white">
                      Call Our Studio Directly
                    </div>
                    <div className="text-xs text-[#E2E8F8]">
                      {siteConfig.contactPhone}
                    </div>
                  </div>
                </a>

                <a
                  href={`mailto:${siteConfig.contactEmail}?subject=Custom%20Portfolio%20Build%20Enquiry`}
                  className="gold-glass-card flex items-center gap-3.5 rounded-2xl p-4 transition-colors hover:border-[#FFD36A]/65"
                >
                  <div className="gold-icon-tile inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                    <Mail className="h-5 w-5 text-[#FFD36A]" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-white">
                      Email Written Scope
                    </div>
                    <div className="text-xs text-[#E2E8F8]">
                      {siteConfig.contactEmail}
                    </div>
                  </div>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="gold-hero-panel rounded-3xl p-1">
                <div className="px-5 pt-5 pb-1 sm:px-6">
                  <h3 className="font-display text-2xl font-bold text-white">
                    Request Your{" "}
                    <span className="text-gradient-signature">
                      Custom Build Quote
                    </span>
                  </h3>
                  <p className="mt-1 text-xs text-[#C5CEE0]">
                    Fixed-scope proposals for UK, USA, Canada, Australia, UAE,
                    Singapore &amp; India.
                  </p>
                </div>
                <ContactEnquiryForm compact />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
