import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Cpu } from "lucide-react";
import { CinematicStage } from "@/components/ui/CinematicStage";
import { PrecisionHardwareVisual } from "@/components/three/SceneWrappers";
import { AiAutomationSection } from "@/components/sections/AiAutomationSection";
import { servicesData } from "@/data/services";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Solutions — Intelligent Technology Ecosystem & Engineering",
  description:
    "Explore TeraNova Infotech's intelligent technology ecosystem: bespoke websites, 3D WebGL experiences, full-stack software, mobile apps, AI solutions and business process automation.",
  alternates: {
    canonical: "/solutions",
  },
  openGraph: {
    title: `Solutions Ecosystem | ${siteConfig.brandName}`,
    description:
      "Intelligent websites, interactive 3D software demonstrations, full-stack platforms and AI automation engineered for international businesses.",
    url: `${siteConfig.url}/solutions`,
  },
};

export default function SolutionsPage() {
  return (
    <div className="bg-[#03050A]">
      {/* Robotic Companion & Floating Optical Glass Ecosystem Hero */}
      <CinematicStage
        desktopImage="/images/scenes/solutions-ecosystem.jpg"
        mobileImage="/images/scenes/mobile/solutions-ecosystem.jpg"
        imageAlt="Matte-titanium and brushed-ivory robotic companion alongside floating translucent optical glass cubes and machined aluminum modules"
        priority
        className="flex min-h-[88svh] items-center pt-32 pb-20"
        overlayClassName="bg-gradient-to-b from-[#03050A]/78 via-[#03050A]/30 to-[#03050A] md:bg-gradient-to-r md:from-[#03050A]/94 md:via-[#03050A]/48 md:to-transparent"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F7F8FC]/15 bg-[#060A15]/80 px-4 py-1.5 backdrop-blur-md">
              <Cpu className="h-3.5 w-3.5 text-[#38D9FF]" />
              <span className="font-mono text-[11px] tracking-[0.24em] text-[#C5CEE0] uppercase">
                Intelligent Technology Ecosystem
              </span>
            </div>

            <h1 className="mt-6 font-display text-4xl font-semibold tracking-[-0.03em] text-[#F7F8FC] sm:text-5xl lg:text-[3.9rem] lg:leading-[1.04]">
              Precision Software, 3D Web &amp;{" "}
              <span className="font-editorial italic font-normal text-gradient-brand">
                Applied Intelligence.
              </span>
            </h1>

            <p className="mt-6 text-base leading-relaxed text-[#C5CEE0] sm:text-lg">
              Ten modular digital capabilities engineered to work as a unified
              commercial engine — from editorial web flagships and interactive
              3D interfaces to full-stack platforms and automated pipelines.
            </p>

            <div className="mt-9 flex flex-wrap gap-3.5">
              <Link
                href="/contact"
                className="btn-ivory inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold"
              >
                Scope a Custom Solution
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/services"
                className="btn-optical inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium"
              >
                Services Directory
              </Link>
            </div>
          </div>
        </div>
      </CinematicStage>

      {/* Interactive 3D Precision Hardware & Floating Digital Product Architecture Stage */}
      <section className="relative border-t border-[#F7F8FC]/10 bg-[#050813] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="optical-card grid items-center gap-10 overflow-hidden rounded-[2rem] p-6 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="font-mono text-[11px] tracking-[0.22em] text-[#38D9FF] uppercase">
                3D Architecture Showcase
              </span>
              <h2 className="mt-3 font-display text-3xl font-semibold text-[#F7F8FC]">
                Modular Systems Engineered for Longevity
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#98A4BE]">
                Every solution is built on strict TypeScript contracts,
                accessible React interfaces, server-validated APIs and
                GPU-conscious WebGL rendering where 3D elevates product clarity.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-[#C5CEE0]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#38D9FF]" />
                  <span>Full source ownership &amp; documented repository handover</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#38D9FF]" />
                  <span>Separate desktop &amp; mobile media pipelines for speed</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#38D9FF]" />
                  <span>Server-side AI &amp; CRM orchestration with secret isolation</span>
                </li>
              </ul>
            </div>

            <div className="relative h-[300px] sm:h-[360px] lg:col-span-7">
              <div className="pointer-events-none absolute top-2 right-2 z-10 rounded-full border border-[#F7F8FC]/12 bg-[#050811]/80 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#C5CEE0] uppercase">
                Real-Time Titanium Gimbal // WebGL
              </div>
              <PrecisionHardwareVisual />
            </div>
          </div>

          {/* All 10 Dedicated Solutions Linking Cleanly to /services/[slug] */}
          <div className="mt-16 grid gap-5 md:grid-cols-2">
            {servicesData.map((service) => (
              <article
                key={service.slug}
                className="glass-panel group flex flex-col justify-between rounded-3xl p-7 transition-all duration-300 hover:border-[#2E74FF]/45"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs tracking-[0.22em] text-[#9B82FF]">
                      SOLUTION {service.number}
                    </span>
                    <span className="font-mono text-[10px] text-[#98A4BE] uppercase">
                      Dedicated Architecture
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-semibold text-[#F7F8FC] group-hover:text-[#38D9FF]">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#98A4BE]">
                    {service.heroDescription}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#F7F8FC]/10 pt-4">
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F7F8FC] hover:text-[#38D9FF]"
                  >
                    Inspect Full Specification
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={`/contact?service=${encodeURIComponent(service.title)}`}
                    className="text-xs text-[#98A4BE] hover:text-[#F7F8FC]"
                  >
                    Request Quote →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <AiAutomationSection />
    </div>
  );
}
