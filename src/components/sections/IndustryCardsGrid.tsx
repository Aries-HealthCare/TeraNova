"use client";

import React, { useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Dumbbell,
  GraduationCap,
  HardHat,
  HeartPulse,
  Hotel,
  Rocket,
  ShoppingCart,
  Sofa,
  Sparkles,
  Wind,
} from "lucide-react";
import type { IndustryItem } from "@/data/industries";

const industryIconMap: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  "healthcare-physiotherapy": HeartPulse,
  "dental-clinics": Sparkles,
  "real-estate": Building2,
  "roofing-construction": HardHat,
  "hvac-plumbing": Wind,
  hospitality: Hotel,
  ecommerce: ShoppingCart,
  "professional-services": Briefcase,
  "interior-design": Sofa,
  "fitness-wellness": Dumbbell,
  education: GraduationCap,
  "technology-startups": Rocket,
};

const industryDisplayLabels: Record<string, [string, string]> = {
  "healthcare-physiotherapy": ["Healthcare &", "Physiotherapy"],
  "dental-clinics": ["Dental", "Clinics"],
  "real-estate": ["Real", "Estate"],
  "roofing-construction": ["Roofing &", "Construction"],
  "hvac-plumbing": ["HVAC &", "Plumbing"],
  hospitality: ["Hospitality", "& Travel"],
  ecommerce: ["E-commerce", "& Retail"],
  "professional-services": ["Professional", "Services"],
  "interior-design": ["Interior", "Design"],
  "fitness-wellness": ["Fitness &", "Wellness"],
  education: ["Education", "& E-Learning"],
  "technology-startups": ["Technology", "Startups"],
};

function LuxuryIndustryCard({
  industry,
  index,
}: {
  industry: IndustryItem;
  index: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const borderGlowRef = useRef<HTMLDivElement>(null);

  // Zero-rerender spring-damped 3D magnetic tilt & parallax motion values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 260, damping: 22, mass: 0.55 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const imgX = useTransform(smoothX, [-0.5, 0.5], [7, -7]);
  const imgY = useTransform(smoothY, [-0.5, 0.5], [5, -5]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      mouseX.set(px - 0.5);
      mouseY.set(py - 0.5);

      const pctX = `${(px * 100).toFixed(1)}%`;
      const pctY = `${(py * 100).toFixed(1)}%`;

      if (spotlightRef.current) {
        spotlightRef.current.style.opacity = "1";
        spotlightRef.current.style.background = `radial-gradient(240px circle at ${pctX} ${pctY}, rgba(255, 232, 165, 0.32), rgba(0, 217, 255, 0.14) 45%, transparent 75%)`;
      }
      if (borderGlowRef.current) {
        borderGlowRef.current.style.opacity = "1";
        borderGlowRef.current.style.background = `radial-gradient(200px circle at ${pctX} ${pctY}, rgba(255, 211, 106, 0.92), rgba(135, 88, 245, 0.55) 48%, transparent 78%)`;
      }
    },
    [mouseX, mouseY]
  );

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0);
    mouseY.set(0);
    if (spotlightRef.current) spotlightRef.current.style.opacity = "0";
    if (borderGlowRef.current) borderGlowRef.current.style.opacity = "0";
  }, [mouseX, mouseY]);

  const Icon = industryIconMap[industry.slug] ?? Building2;
  const lines = industryDisplayLabels[industry.slug] ?? [
    industry.shortName,
    "",
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 26, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.62,
        delay: 0.06 + index * 0.045,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ perspective: 1100 }}
      className="h-full"
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        whileHover={{ y: -6, scale: 1.028 }}
        whileTap={{ scale: 0.985 }}
        transition={{ type: "spring", stiffness: 320, damping: 24 }}
        className="group relative h-full rounded-2xl p-[1px] will-change-transform"
      >
        {/* Dynamic Cursor-Tracked Golden-Violet Luminous Rim */}
        <div
          ref={borderGlowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300"
        />

        {/* Ambient Hover Outer Aura Bloom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-[18px] bg-gradient-to-br from-[#FFD36A]/0 via-[#8758F5]/0 to-[#00D9FF]/0 opacity-0 blur-md transition-all duration-500 group-hover:from-[#FFD36A]/35 group-hover:via-[#8758F5]/25 group-hover:to-[#00D9FF]/30 group-hover:opacity-100"
        />

        <Link
          href={`/industries/${industry.slug}`}
          className="gold-glass-card gold-star-flare relative flex h-full flex-col overflow-hidden rounded-2xl bg-[#070B1D]/92 transition-colors duration-300 group-hover:border-[#FFD36A]/80"
        >
          {/* HD Industry Photography Stage with Counter-Parallax Depth & Specular Sweep */}
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#050814]">
            <motion.div
              style={{ x: imgX, y: imgY }}
              className="absolute -inset-2 will-change-transform"
            >
              <Image
                src={`/images/industries/${industry.slug}.jpg`}
                alt={`${industry.name} high-definition showcase`}
                fill
                priority={index < 6}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 640px"
                quality={95}
                className="object-cover object-center contrast-[1.06] saturate-[1.1] transition-transform duration-700 ease-out will-change-transform group-hover:scale-[1.12]"
              />
            </motion.div>

            {/* Diagonal Glass Specular Light Sweep on Hover */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-[130%] skew-x-[-22deg] bg-gradient-to-r from-transparent via-[#FFF1C6]/35 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-[145%]"
            />

            {/* Crisp Bottom Scrim & Floating Category Micro-Badge on Hover */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070B1D] via-[#070B1D]/18 to-transparent" />
            <div className="pointer-events-none absolute top-2 right-2 translate-y-1 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
              <span className="rounded-full border border-[#FFD36A]/55 bg-[#050816]/82 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.12em] text-[#FFF1C6] uppercase backdrop-blur-md">
                Explore
              </span>
            </div>
          </div>

          {/* Cursor-Tracked Surface Specular Highlight */}
          <div
            ref={spotlightRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300"
          />

          {/* Raised 3D Label & Interactive Arrow Row */}
          <div
            style={{ transform: "translateZ(20px)" }}
            className="relative z-10 flex flex-1 items-center justify-between gap-2 px-3 py-2.5"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#D4AF37]/25 bg-[#0C132D]/85 transition-all duration-300 group-hover:scale-110 group-hover:border-[#FFD36A]/70 group-hover:bg-[#D4AF37]/15 group-hover:shadow-[0_0_14px_rgba(255,211,106,0.45)]">
                <Icon className="h-3.5 w-3.5 text-[#C084FC] transition-colors duration-300 group-hover:text-[#FFD36A]" />
              </span>
              <span className="font-display text-[11.5px] font-semibold leading-tight text-white transition-colors duration-300 group-hover:text-[#FFF1C6]">
                {lines[0]}
                {lines[1] && (
                  <>
                    <br />
                    {lines[1]}
                  </>
                )}
              </span>
            </div>
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#F5C76B]/60 bg-[#0A1028]/85 text-[#FFF1C6] shadow-[0_0_12px_rgba(245,199,107,0.35)] transition-all duration-300 group-hover:translate-x-0.5 group-hover:border-[#00D9FF] group-hover:bg-gradient-to-r group-hover:from-[#8758F5] group-hover:to-[#00D9FF] group-hover:text-white group-hover:shadow-[0_0_16px_rgba(0,217,255,0.6)]">
              <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </div>
        </Link>
      </motion.div>
    </motion.div>
  );
}

export function IndustryCardsGrid({
  industries,
}: {
  industries: IndustryItem[];
}) {
  return (
    <section
      aria-label="Twelve Industries Grid"
      className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
    >
      {industries.map((industry, idx) => (
        <LuxuryIndustryCard key={industry.slug} industry={industry} index={idx} />
      ))}
    </section>
  );
}
