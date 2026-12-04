import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Interactive3DCard } from "@/components/ui/Interactive3DCard";
import { ServicesPremiumHero } from "@/components/sections/ServicesPremiumHero";
import { servicesData } from "@/data/services";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Services — Custom Web, 3D, Full-Stack & AI Engineering",
  description:
    "Explore TeraNova Infotech's ten core engineering capabilities: bespoke websites, cinematic 3D web experiences, e-commerce, full-stack web apps, mobile apps, AI solutions, UI/UX and technical SEO.",
  alternates: {
    canonical: "/services",
  },
  openGraph: {
    title: `Digital Engineering Services | ${siteConfig.brandName}`,
    description:
      "What we develop: custom websites, interactive 3D WebGL, full-stack applications, mobile apps, AI automation and SEO performance engineering.",
    url: `${siteConfig.url}/services`,
  },
};

export default function ServicesIndexPage() {
  return (
    <div className="bg-[#05070D]">
      {/* Redesigned Luxury Editorial Hardware Sanctuary Hero */}
      <ServicesPremiumHero />

      {/* Ten Gold-Rimmed Engineering Discipline Cards */}
      <section
        id="service-directory"
        className="cv-auto relative border-t border-[#D4AF37]/20 bg-[#05070D] py-20"
      >
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            {servicesData.map((service) => (
              <Interactive3DCard
                key={service.slug}
                maxTilt={5}
                className="rounded-3xl"
              >
                <article className="gold-glass-card gold-star-flare gold-light-sweep group flex h-full flex-col justify-between rounded-3xl p-7">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[#FFD36A]">
                        SERVICE {service.number}
                      </span>
                      <span className="h-2 w-2 rounded-full bg-[#00D9FF] shadow-[0_0_10px_#00D9FF]" />
                    </div>
                    <h2 className="mt-3 font-display text-2xl font-bold text-[#F5F7FF] transition-colors group-hover:text-[#FFD36A]">
                      {service.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#D8DEE8]/86">
                      {service.heroDescription}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-[#D4AF37]/20 pt-4">
                      {service.deliverables.slice(0, 3).map((del) => (
                        <li
                          key={del}
                          className="flex items-center gap-2 text-xs text-[#F5F7FF]/90"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#00D9FF]" />
                          {del}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 flex items-center justify-between border-t border-[#D4AF37]/20 pt-4">
                    <Link
                      href={`/services/${service.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FFD36A] hover:text-[#00D9FF]"
                    >
                      Explore {service.shortTitle}
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href={`/contact?service=${encodeURIComponent(service.title)}`}
                      className="text-xs font-medium text-[#D8DEE8] hover:text-[#F5F7FF]"
                    >
                      Request Scope →
                    </Link>
                  </div>
                </article>
              </Interactive3DCard>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
