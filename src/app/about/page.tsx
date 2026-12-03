import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CinematicStage } from "@/components/ui/CinematicStage";
import { ArchitecturalHelixVisual } from "@/components/three/SceneWrappers";
import { ProcessTimelineSection } from "@/components/sections/ProcessTimelineSection";
import { WhyChooseSection } from "@/components/sections/WhyChooseSection";
import { aboutPillars } from "@/data/site-content";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About TeraNova Infotech — From Imagination to Engineering",
  description:
    "Discover TeraNova Infotech: an independent international digital technology studio crafting architectural websites, 3D web experiences, full-stack software and AI solutions.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: `About ${siteConfig.brandName}`,
    description:
      "From architectural imagination to production TypeScript, WebGL and AI engineering.",
    url: `${siteConfig.url}/about`,
  },
};

export default function AboutPage() {
  return (
    <div className="bg-[#03050A]">
      {/* Architectural Pavilion Hero — Journey From Imagination to Engineering */}
      <CinematicStage
        desktopImage="/images/scenes/about-pavilion.jpg"
        mobileImage="/images/scenes/mobile/about-pavilion.jpg"
        imageAlt="Futuristic minimalist obsidian and brushed-titanium architectural engineering pavilion"
        priority
        className="flex min-h-[86svh] items-center pt-32 pb-20"
        overlayClassName="bg-gradient-to-b from-[#03050A]/80 via-[#03050A]/52 to-[#03050A]"
        sceneSlot={
          <div className="ml-auto hidden h-full w-1/2 opacity-80 lg:block">
            <ArchitecturalHelixVisual />
          </div>
        }
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#F7F8FC]/15 bg-[#060A15]/75 px-4 py-1.5 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#38D9FF]" />
              <span className="font-mono text-[11px] tracking-[0.24em] text-[#C5CEE0] uppercase">
                About TeraNova Infotech
              </span>
            </div>

            <h1 className="mt-6 font-display text-4xl font-semibold tracking-[-0.03em] text-[#F7F8FC] sm:text-5xl lg:text-[3.85rem] lg:leading-[1.05]">
              From Architectural Imagination to{" "}
              <span className="font-editorial italic font-normal text-gradient-brand">
                Production Engineering.
              </span>
            </h1>

            <p className="mt-6 text-base leading-relaxed text-[#C5CEE0] sm:text-lg">
              TeraNova Infotech is an independent international digital studio
              founded by Akshay Patel. We combine visual art direction,
              real-time 3D web craft and disciplined software architecture to
              build digital systems worthy of ambitious global businesses.
            </p>

            <div className="mt-9 flex flex-wrap gap-3.5">
              <Link
                href="/founder"
                className="btn-ivory inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold"
              >
                Meet Founder Akshay Patel
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/solutions"
                className="btn-optical inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium"
              >
                Explore Solutions Ecosystem
              </Link>
            </div>
          </div>
        </div>
      </CinematicStage>

      {/* Six Engineering & Design Pillars */}
      <section className="relative border-t border-[#F7F8FC]/10 bg-[#050812] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="font-mono text-[11px] tracking-[0.24em] text-[#38D9FF] uppercase">
              Studio Foundation
            </span>
            <h2 className="mt-4 font-display text-3xl font-semibold text-[#F7F8FC] sm:text-4xl">
              Six Disciplines That Define Our Craft
            </h2>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {aboutPillars.map((pillar) => (
              <article
                key={pillar.tag}
                className="optical-card flex flex-col justify-between rounded-3xl p-7 transition-colors hover:border-[#2E74FF]/45"
              >
                <div>
                  <span className="font-mono text-[11px] tracking-[0.22em] text-[#9B82FF]">
                    {pillar.tag}
                  </span>
                  <h3 className="mt-3.5 font-display text-xl font-semibold text-[#F7F8FC]">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#98A4BE]">
                    {pillar.description}
                  </p>
                </div>
                <div className="mt-6 h-px bg-gradient-to-r from-[#2E74FF]/40 to-transparent" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <ProcessTimelineSection />
      <WhyChooseSection />
    </div>
  );
}
