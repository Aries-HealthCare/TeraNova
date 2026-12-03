import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { servicesData } from "@/data/services";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Services — Custom Web, 3D, Full-Stack & AI Engineering",
  description:
    "Explore TeraNova Infotech's ten core capabilities spanning bespoke website development, real-time 3D web experiences, e-commerce, full-stack software, AI solutions and technical SEO.",
  alternates: {
    canonical: "/services",
  },
  openGraph: {
    title: `Services | ${siteConfig.brandName}`,
    description:
      "Bespoke website development, 3D interactive websites, full-stack web apps, mobile apps, AI solutions and business automation.",
    url: `${siteConfig.url}/services`,
  },
};

export default function ServicesIndexPage() {
  return (
    <div className="bg-hero-cosmos pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          as="h1"
          eyebrow="Capabilities"
          title={
            <>
              Digital Engineering Built for{" "}
              <span className="text-gradient-brand">Long-Term Value.</span>
            </>
          }
          description="Select any discipline below to inspect deliverables, technical architecture, ideal project profiles and frequently asked questions."
        />

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {servicesData.map((service) => (
            <article
              key={service.slug}
              className="glass-panel group flex flex-col justify-between rounded-3xl p-7 transition-all duration-300 hover:border-[#00D9FF]/40"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs tracking-[0.22em] text-[#7957FF]">
                    SERVICE {service.number}
                  </span>
                  <span className="h-2 w-2 rounded-full bg-[#00D9FF]/60" />
                </div>
                <h2 className="mt-3 font-display text-2xl font-semibold text-[#F5F7FF] transition-colors group-hover:text-[#00D9FF]">
                  {service.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#A4AEC4]">
                  {service.heroDescription}
                </p>

                <ul className="mt-5 space-y-1.5 border-t border-[#F5F7FF]/10 pt-4">
                  {service.deliverables.slice(0, 3).map((del) => (
                    <li
                      key={del}
                      className="flex items-center gap-2 text-xs text-[#F5F7FF]/85"
                    >
                      <span className="h-1 w-1 rounded-full bg-[#00D9FF]" />
                      {del}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex items-center justify-between border-t border-[#F5F7FF]/10 pt-4">
                <Link
                  href={`/services/${service.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00D9FF] hover:underline"
                >
                  Explore {service.shortTitle}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href={`/contact?service=${encodeURIComponent(service.title)}`}
                  className="text-xs text-[#A4AEC4] hover:text-[#F5F7FF]"
                >
                  Request Scope →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
