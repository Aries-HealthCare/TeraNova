import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CinematicStage } from "@/components/ui/CinematicStage";
import { industriesData } from "@/data/industries";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Industries We Serve — Interconnected Business Universe",
  description:
    "Explore how TeraNova Infotech architects bespoke websites, booking systems and automation workflows across twelve commercial industries.",
  alternates: {
    canonical: "/industries",
  },
  openGraph: {
    title: `Industries We Serve | ${siteConfig.brandName}`,
    description:
      "Tailored digital environments for healthcare, dental clinics, real estate, roofing, HVAC, hospitality, e-commerce, interior design and technology startups.",
    url: `${siteConfig.url}/industries`,
  },
};

export default function IndustriesIndexPage() {
  return (
    <div className="bg-[#03050A]">
      {/* Interconnected Miniature Business Universe Hero */}
      <CinematicStage
        desktopImage="/images/scenes/industries-universe.jpg"
        mobileImage="/images/scenes/mobile/industries-universe.jpg"
        imageAlt="Interconnected miniature architectural islands crafted from titanium, travertine and optical glass representing diverse business sectors"
        priority
        className="flex min-h-[78svh] items-center pt-32 pb-16"
        overlayClassName="bg-gradient-to-b from-[#03050A]/80 via-[#03050A]/45 to-[#03050A]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F7F8FC]/15 bg-[#060A15]/78 px-4 py-1.5 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#38D9FF]" />
              <span className="font-mono text-[11px] tracking-[0.24em] text-[#C5CEE0] uppercase">
                Interconnected Business Universe
              </span>
            </div>

            <h1 className="mt-6 font-display text-4xl font-semibold tracking-[-0.03em] text-[#F7F8FC] sm:text-5xl lg:text-[3.9rem] lg:leading-[1.05]">
              Twelve Commercial Worlds,{" "}
              <span className="font-editorial italic font-normal text-gradient-brand">
                Zero Generic Playbooks.
              </span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-[#C5CEE0] sm:text-lg">
              Every industry carries distinct trust cues, buyer friction and
              enquiry mechanics. Explore our sector blueprints to see how each
              digital environment is engineered for commercial performance.
            </p>
          </div>
        </div>
      </CinematicStage>

      {/* 12 Sector Blueprints */}
      <section className="relative border-t border-[#F7F8FC]/10 bg-[#050812] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {industriesData.map((industry, idx) => (
              <article
                key={industry.slug}
                className="optical-card group flex flex-col justify-between rounded-3xl p-6 transition-all duration-300 hover:border-[#2E74FF]/50"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-[#38D9FF] uppercase">
                      {industry.category}
                    </span>
                    <span className="font-mono text-[10px] text-[#98A4BE]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h2 className="mt-3 font-display text-xl font-semibold text-[#F7F8FC] group-hover:text-[#38D9FF]">
                    {industry.name}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#98A4BE]">
                    {industry.summary}
                  </p>
                </div>

                <div className="mt-6 border-t border-[#F7F8FC]/10 pt-4">
                  <Link
                    href={`/industries/${industry.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F7F8FC] group-hover:text-[#38D9FF]"
                  >
                    Explore Sector Blueprint
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
