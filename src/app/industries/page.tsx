import type { Metadata } from "next";
import Image from "next/image";
import {
  Cpu,
  Gauge,
  Layers,
  Rocket,
  TrendingUp,
} from "lucide-react";
import { industriesData } from "@/data/industries";
import { siteConfig } from "@/config/site";
import { Ambient3DParticles } from "@/components/three/SceneWrappers";
import { IndustryCardsGrid } from "@/components/sections/IndustryCardsGrid";

export const metadata: Metadata = {
  title: "Industry Website & Digital Solutions (12 Sectors)",
  description:
    "Tailored websites, booking systems and AI workflows for healthcare, dental clinics, real estate, roofing, HVAC, SaaS and B2B industries worldwide.",
  alternates: {
    canonical: "/industries",
  },
  openGraph: {
    title: `Digital Solutions for Every Industry | ${siteConfig.brandName}`,
    description:
      "Explore tailored digital architecture across healthcare, dental, real estate, roofing, HVAC, hospitality, e-commerce, interior design and technology startups.",
    url: `${siteConfig.url}/industries`,
  },
};

const bottomPillars = [
  { icon: Layers, label: "Industry-Specific Expertise" },
  { icon: Gauge, label: "Conversion-Focused Design" },
  { icon: Cpu, label: "Scalable & Future-Ready" },
  { icon: Rocket, label: "Faster Time to Market" },
  { icon: TrendingUp, label: "Built for Business Growth" },
];

export default function IndustriesIndexPage() {
  return (
    <div className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#04060E] pt-24 pb-8 lg:pt-28">
      {/* Ultra-HD Blazing Golden-Violet Earth Globe & Reflective Stage Floor Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        <Image
          src="/images/uploaded/industries-globe-backdrop.webp"
          alt="Illuminated Earth globe with golden and violet global network arcs above a reflective obsidian stage floor"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center contrast-[1.08] saturate-[1.16]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#04060E]/82 via-[#04060E]/26 to-transparent" />
        <div className="gold-stage-floor absolute inset-x-0 bottom-0 h-44" />
      </div>

      {/* Live 3D Orbital Arcs & Stardust over the Glowing Globe */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
      >
        <Ambient3DParticles variant="industries" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
        {/* Top Hero Header positioned cleanly beside the blazing golden-violet Earth globe */}
        <header className="relative max-w-2xl lg:pl-2">
          <div className="inline-flex items-center gap-3">
            <span className="h-[1.5px] w-10 bg-gradient-to-r from-transparent to-[#F5C76B]" />
            <span className="font-mono text-xs font-semibold tracking-[0.26em] text-[#FFF1C6] uppercase">
              Industries We Serve
            </span>
            <span className="h-[1.5px] w-12 bg-gradient-to-r from-[#F5C76B] to-transparent" />
          </div>

          <h1 className="mt-3 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.05]">
            Digital Solutions for{" "}
            <span className="text-gradient-signature block">
              Every Industry
            </span>
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#E2E8F8]/92 sm:text-[15px]">
            Tailored websites, web applications and automation solutions built
            for real business needs across diverse industries worldwide.
          </p>
        </header>

        {/* 6x2 Ultra-HD Gold-Flared Visual Photo Grid of ALL 12 Industries with Spring 3D Depth & Specular Motion */}
        <IndustryCardsGrid industries={industriesData} />

        {/* Bottom Luminous Gold-Rimmed 5-Pillar Bar above Reflective Floor */}
        <div className="gold-glass-bar mt-7 grid grid-cols-2 gap-4 rounded-2xl px-6 py-4 sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-[#F5C76B]/28">
          {bottomPillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-center gap-2.5 lg:px-3"
              >
                <Icon className="h-5 w-5 shrink-0 text-[#F5C76B] drop-shadow-[0_0_10px_rgba(245,199,107,0.78)]" />
                <span className="font-display text-xs font-semibold text-white sm:text-sm">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
