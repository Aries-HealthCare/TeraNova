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
import { Reveal } from "@/components/ui/MotionPrimitives";
import { Interactive3DCard } from "@/components/ui/Interactive3DCard";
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

export function ServicesSection() {
  return (
    <section
      id="services"
      className="relative overflow-hidden border-t border-[#D4AF37]/20 bg-[#05070D] py-24 sm:py-28 lg:py-32"
    >
      {/* Distinct warm-gold & sapphire ambient aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_40%_at_50%_0%,rgba(212,175,55,0.12),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal>
            <SectionHeading
              eyebrow="Core Capabilities"
              title={
                <>
                  Ten Focused Engineering &amp;{" "}
                  <span className="text-gradient-signature">
                    Design Disciplines.
                  </span>
                </>
              }
              description="From flagship marketing sites and photorealistic 3D experiences to full-stack applications and AI workflow automation — every capability is delivered with transparent scope and clean source ownership."
            />
          </Reveal>

          <Reveal delay={0.08}>
            <Link
              href="/services"
              className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium"
            >
              View All Services
              <ArrowUpRight className="h-4 w-4 text-[#FFD36A]" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {servicesData.map((service, index) => {
            const Icon = iconMap[service.icon];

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
                <Interactive3DCard maxTilt={6} className="h-full rounded-2xl">
                  <div className="gold-glass-card gold-light-sweep group flex h-full flex-col justify-between rounded-2xl p-6">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="gold-icon-tile inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#FFD36A] transition-transform duration-300 group-hover:scale-105">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="font-mono text-xs font-semibold tracking-[0.18em] text-[#F5D58A]/75">
                          {service.number}
                        </span>
                      </div>

                      <h3 className="mt-5 font-display text-lg font-semibold leading-snug text-[#F5F7FF] transition-colors group-hover:text-[#FFD36A]">
                        {service.title}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-[#D8DEE8]/82">
                        {service.summary}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-[#D4AF37]/20 pt-4">
                      <Link
                        href={`/services/${service.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FFD36A] transition-colors hover:text-[#00D9FF]"
                      >
                        Learn More
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    </div>
                  </div>
                </Interactive3DCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
