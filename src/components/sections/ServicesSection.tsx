"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Box,
  Gauge,
  Globe,
  Layers,
  Palette,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Workflow,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PerspectiveCard, Reveal } from "@/components/ui/MotionPrimitives";
import { servicesData, type ServiceIconKey } from "@/data/services";
import { cn } from "@/lib/utils";

const iconMap: Record<ServiceIconKey, React.ComponentType<{ className?: string }>> = {
  globe: Globe,
  box: Box,
  shoppingBag: ShoppingBag,
  layers: Layers,
  smartphone: Smartphone,
  sparkles: Sparkles,
  workflow: Workflow,
  palette: Palette,
  gauge: Gauge,
  shieldCheck: ShieldCheck,
};

const accentStyles = {
  blue: {
    badge: "border-[#3478F6]/30 bg-[#3478F6]/12 text-[#7CB0FF]",
    glow: "from-[#3478F6]/20",
  },
  violet: {
    badge: "border-[#7957FF]/30 bg-[#7957FF]/12 text-[#B79FFF]",
    glow: "from-[#7957FF]/20",
  },
  cyan: {
    badge: "border-[#00D9FF]/30 bg-[#00D9FF]/12 text-[#6CEBFF]",
    glow: "from-[#00D9FF]/20",
  },
};

export function ServicesSection() {
  return (
    <section
      id="services"
      className="relative overflow-hidden bg-[#05070D] py-24 sm:py-28 lg:py-32"
    >
      {/* Distinct vertical hairline & ambient aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_40%_at_50%_0%,rgba(52,120,246,0.14),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal>
            <SectionHeading
              eyebrow="Core Capabilities"
              title={
                <>
                  Ten Focused Engineering &amp;{" "}
                  <span className="text-gradient-brand">Design Disciplines.</span>
                </>
              }
              description="From flagship marketing sites and real-time 3D experiences to full-stack applications and AI workflow automation — every capability is delivered with transparent scope and clean source ownership."
            />
          </Reveal>

          <Reveal delay={0.08}>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl border border-[#F5F7FF]/14 bg-[#0B1224]/80 px-5 py-3 text-sm font-medium text-[#F5F7FF] transition-colors hover:border-[#00D9FF]/45 hover:text-[#00D9FF]"
            >
              View All Services
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {servicesData.map((service, index) => {
            const Icon = iconMap[service.icon];
            const style = accentStyles[service.accent];

            return (
              <Reveal
                key={service.slug}
                delay={(index % 5) * 0.05}
                className={cn(
                  index === 0 || index === 1 || index === 5 || index === 7 || index === 8
                    ? "xl:col-span-2"
                    : "xl:col-span-1"
                )}
              >
                <PerspectiveCard className="h-full">
                  <div className="flex h-full flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between">
                        <div
                          className={cn(
                            "inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105",
                            style.badge
                          )}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="font-mono text-xs tracking-[0.18em] text-[#A4AEC4]/65">
                          {service.number}
                        </span>
                      </div>

                      <h3 className="mt-5 font-display text-lg font-semibold leading-snug text-[#F5F7FF] transition-colors group-hover:text-[#00D9FF]">
                        {service.title}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-[#A4AEC4]">
                        {service.summary}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#F5F7FF]/8">
                      <Link
                        href={`/services/${service.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F5F7FF] transition-colors hover:text-[#00D9FF]"
                      >
                        Learn More
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    </div>
                  </div>
                </PerspectiveCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
