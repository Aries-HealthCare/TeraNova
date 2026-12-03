import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Code2,
  Globe2,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { PortfolioCarousel3D } from "@/components/sections/PortfolioCarousel3D";
import { Ambient3DParticles } from "@/components/three/SceneWrappers";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Portfolio — Original Concept Exhibition Gallery",
  description:
    "Explore TeraNova Infotech's 3D perspective exhibition gallery of five original studio concepts across physiotherapy, dental, roofing, HVAC and luxury interior design.",
  alternates: {
    canonical: "/portfolio",
  },
  openGraph: {
    title: `Portfolio Exhibition | ${siteConfig.brandName}`,
    description:
      "Original studio concepts demonstrating modern, high-performing, business-driven digital experiences.",
    url: `${siteConfig.url}/portfolio`,
  },
};

const portfolioPillars = [
  { icon: Layers, value: "5 Concepts", label: "Original Studio Builds" },
  { icon: Code2, value: "12 Sectors", label: "Dedicated Blueprints" },
  { icon: Globe2, value: "7 Markets", label: "Remote Global Delivery" },
  { icon: ShieldCheck, value: "100% Custom", label: "Clean Code Ownership" },
];

export default function PortfolioIndexPage() {
  return (
    <div className="relative min-h-[100svh] overflow-hidden bg-[#04060E] pt-24 pb-10 lg:pt-28">
      {/* Ultra-HD Glowing Purple Mountains, Golden Laptop & Reflective Floor Stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        <Image
          src="/images/uploaded/portfolio-horizon-backdrop.jpg"
          alt="Twilight glowing mountain range with luminous violet arc, crystals and golden laptop"
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-cover object-top contrast-[1.08] saturate-[1.18]"
        />
        {/* Surgical left-only veil keeping the blazing laptop, ring & mountains at 100% HDR */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#04060E]/86 via-[#04060E]/22 to-transparent" />
        <div className="gold-stage-floor absolute inset-x-0 bottom-0 h-56" />
      </div>

      {/* Live 3D Floating Crystal Prisms & Golden Stardust */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
      >
        <Ambient3DParticles variant="portfolio" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        {/* Top Left Editorial Header matching uploaded Portfolio composition */}
        <header className="max-w-lg">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold tracking-[0.26em] text-[#FFF1C6] uppercase">
              Our Portfolio
            </span>
            <span className="h-[1.5px] w-16 bg-gradient-to-r from-[#F5C76B] via-[#FFF1C6] to-transparent" />
          </div>

          <h1 className="mt-3 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.45rem] lg:leading-[1.04]">
            Real Craft.{" "}
            <span className="text-gradient-signature block">Real Impact.</span>
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-[#E2E8F8]/92 sm:text-[15px]">
            A showcase of our original studio concepts across industries —
            modern, high-performing and business-driven digital experiences.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href="/contact"
              className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold sm:text-sm"
            >
              Commission a Custom Build
              <ArrowRight className="h-4 w-4 text-[#F5C76B]" />
            </Link>
            <Link
              href="/audit"
              className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold sm:text-sm"
            >
              Get Free Website Audit
            </Link>
          </div>
        </header>

        {/* Interactive 3D Perspective 5-Card Floating Monitor Carousel on Illuminated Golden Pedestal */}
        <div className="mt-6">
          <PortfolioCarousel3D />
        </div>

        {/* Bottom Luminous Gold-Rimmed Verification Bar (honest studio facts) */}
        <div className="gold-glass-bar mt-8 grid grid-cols-2 gap-4 rounded-2xl px-6 py-4 lg:grid-cols-4 lg:divide-x lg:divide-[#F5C76B]/28">
          {portfolioPillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.value}
                className="flex items-center justify-center gap-3 lg:px-4"
              >
                <Icon className="h-6 w-6 shrink-0 text-[#F5C76B] drop-shadow-[0_0_12px_rgba(245,199,107,0.75)]" />
                <div>
                  <div className="font-display text-lg font-bold text-white">
                    {item.value}
                  </div>
                  <div className="text-xs text-[#C5CEE0]">{item.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
