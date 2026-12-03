"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/MotionPrimitives";
import { PortfolioCarousel3D } from "@/components/sections/PortfolioCarousel3D";

export function PortfolioSection() {
  return (
    <section
      id="portfolio"
      className="relative overflow-hidden border-t border-[#F5C76B]/16 bg-[#04060E] py-24 sm:py-28 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_68%_50%_at_50%_26%,rgba(168,85,247,0.14),transparent_65%),radial-gradient(ellipse_50%_40%_at_50%_82%,rgba(245,199,107,0.12),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal>
            <SectionHeading
              eyebrow="Portfolio Showcase"
              title={
                <>
                  Real Craft.{" "}
                  <span className="text-gradient-signature">
                    3D Exhibition Gallery.
                  </span>
                </>
              }
              description="Explore our five original studio concepts on an interactive 3D exhibition stage — crafted across healthcare, dental, roofing, HVAC and luxury interior architecture."
            />
          </Reveal>

          <Reveal delay={0.08}>
            <Link
              href="/portfolio"
              className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium"
            >
              Open Full Exhibition Gallery
              <ArrowUpRight className="h-4 w-4 text-[#F5C76B]" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-10">
          <PortfolioCarousel3D />
        </div>
      </div>
    </section>
  );
}
