import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { industriesData } from "@/data/industries";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Industries We Serve — Sector-Specific Digital Architecture",
  description:
    "Explore how TeraNova Infotech designs and develops custom websites, booking systems and automation workflows across twelve commercial industries.",
  alternates: {
    canonical: "/industries",
  },
  openGraph: {
    title: `Industries We Serve | ${siteConfig.brandName}`,
    description:
      "Tailored websites and digital systems for healthcare, dental clinics, real estate, roofing, HVAC, hospitality, e-commerce, interior design and technology startups.",
    url: `${siteConfig.url}/industries`,
  },
};

export default function IndustriesIndexPage() {
  return (
    <div className="bg-hero-cosmos pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          as="h1"
          eyebrow="Industries We Serve"
          title={
            <>
              Twelve Industries,{" "}
              <span className="text-gradient-brand">
                Zero Generic Playbooks.
              </span>
            </>
          }
          description="Select an industry below to inspect how tailored UX architecture, visual positioning and automated enquiry flows address sector-specific business needs."
        />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {industriesData.map((industry) => (
            <article
              key={industry.slug}
              className="glass-panel group flex flex-col justify-between rounded-3xl p-6 transition-all duration-300 hover:border-[#00D9FF]/40"
            >
              <div>
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#00D9FF] uppercase">
                  {industry.category}
                </span>
                <h2 className="mt-2.5 font-display text-xl font-semibold text-[#F5F7FF] group-hover:text-[#00D9FF]">
                  {industry.name}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A4AEC4]">
                  {industry.summary}
                </p>
              </div>

              <div className="mt-6 border-t border-[#F5F7FF]/10 pt-4">
                <Link
                  href={`/industries/${industry.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F5F7FF] group-hover:text-[#00D9FF]"
                >
                  View Industry Blueprint
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
