import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Cpu } from "lucide-react";
import { Interactive3DCard } from "@/components/ui/Interactive3DCard";
import {
  Ambient3DParticles,
  PrecisionHardwareVisual,
} from "@/components/three/SceneWrappers";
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
      {/* Photorealistic Hardware & Optical-Glass Engineering Sanctuary Hero */}
      <section className="relative flex min-h-[86svh] flex-col justify-center overflow-hidden pt-28 pb-16 lg:pt-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        >
          <Image
            src="/images/scenes/services-engineering-gold.webp"
            alt="Floating brushed-titanium laptop, gold-bezel smartphone and transparent optical-glass UI architecture panels suspended above a dark marble stage"
            fill
            priority
            fetchPriority="high"
            unoptimized
            sizes="100vw"
            className="hidden object-cover object-right md:block"
          />
          <Image
            src="/images/scenes/mobile/services-engineering-gold.webp"
            alt="Floating brushed-titanium laptop and optical-glass architecture panels"
            fill
            priority
            fetchPriority="high"
            unoptimized
            sizes="100vw"
            className="object-cover object-center md:hidden"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#05070D]/92 via-[#05070D]/45 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#05070D] to-transparent" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
        >
          <Ambient3DParticles variant="about" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="max-w-xl lg:col-span-6">
              <div className="inline-flex items-center gap-3">
                <span className="gold-icon-tile inline-flex h-7 w-7 items-center justify-center rounded-lg">
                  <Cpu className="h-3.5 w-3.5 text-[#FFD36A]" />
                </span>
                <span className="font-mono text-xs font-semibold tracking-[0.26em] text-[#F5D58A] uppercase">
                  What We Develop · 10 Disciplines
                </span>
              </div>

              <h1 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-[#F5F7FF] sm:text-5xl lg:text-[3.55rem] lg:leading-[1.05]">
                Digital Engineering Built for{" "}
                <span className="text-gradient-signature block">
                  Long-Term Value.
                </span>
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-[#D8DEE8]/92 sm:text-base">
                Every service below represents a dedicated engineering discipline
                delivered with clean TypeScript architecture, photorealistic craft
                and clear written scope. Looking for business-outcome ecosystems?{" "}
                <Link href="/solutions" className="text-[#FFD36A] underline">
                  Explore Solutions →
                </Link>
              </p>

              <div className="mt-7 flex flex-wrap gap-3.5">
                <a
                  href="#service-directory"
                  className="btn-teranova-gradient gold-light-sweep inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold"
                >
                  Explore All 10 Services
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  href="/contact"
                  className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium"
                >
                  Request Fixed Scope
                </Link>
              </div>
            </div>

            {/* Interactive 3D Exhibition Stage (circular-podium.glb + optical-crystal.glb) */}
            <div className="lg:col-span-6">
              <div className="gold-hero-panel relative overflow-hidden rounded-3xl p-4 sm:p-5">
                <div className="flex items-center justify-between border-b border-[#D4AF37]/20 px-2 pb-3">
                  <span className="font-mono text-[10px] tracking-[0.22em] text-[#FFD36A] uppercase">
                    3D Architectural Podium &amp; Crystal // Drag to Orbit
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#00D9FF]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00D9FF] shadow-[0_0_8px_#00D9FF]" />
                    Real-Time PBR
                  </span>
                </div>
                <div className="h-[320px] w-full sm:h-[380px]">
                  <PrecisionHardwareVisual />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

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
