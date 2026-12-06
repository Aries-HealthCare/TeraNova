"use client";

import React, { useCallback, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Bot,
  Code2,
  Cpu,
  Globe2,
  Layers,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { Ambient3DParticles } from "@/components/three/SceneWrappers";
import { usePricing } from "@/components/pricing/PricingProvider";
import { cn } from "@/lib/utils";

interface DisciplineSpotlight {
  id: string;
  code: string;
  label: string;
  title: string;
  summary: string;
  href: string;
  stack: string[];
  startingScope: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DISCIPLINE_SPOTLIGHTS: DisciplineSpotlight[] = [
  {
    id: "web-3d",
    code: "01",
    label: "Web & 3D",
    title: "Bespoke Websites & Interactive WebGL",
    summary:
      "Architectural editorial websites and real-time Three.js / WebGL scenes engineered for sub-second load speed and luxury brand authority.",
    href: "/services/3d-interactive-websites",
    stack: ["Next.js 16", "Three.js / WebGL", "GSAP Motion"],
    startingScope: "From $999 USD",
    icon: Sparkles,
  },
  {
    id: "full-stack",
    code: "02",
    label: "Full-Stack",
    title: "Custom Web Apps & E-commerce Platforms",
    summary:
      "Type-safe client portals, multi-tenant SaaS architectures, headless storefronts and secure API ecosystems built to scale cleanly.",
    href: "/services/full-stack-web-applications",
    stack: ["TypeScript", "PostgreSQL", "Stripe & APIs"],
    startingScope: "From $2,499 USD",
    icon: Code2,
  },
  {
    id: "ai-automation",
    code: "03",
    label: "AI Systems",
    title: "AI Assistants & Business Process Pipelines",
    summary:
      "Privacy-first AI lead qualification, document workflows and CRM webhooks that eliminate manual bottlenecks and accelerate daily conversions.",
    href: "/services/ai-solutions",
    stack: ["LLM Agents", "CRM Webhooks", "Workflow Engines"],
    startingScope: "Custom Scoped",
    icon: Bot,
  },
  {
    id: "mobile-ux",
    code: "04",
    label: "Mobile & UX",
    title: "Cross-Platform Mobile Apps & Design Systems",
    summary:
      "Tactile iOS & Android applications paired with cohesive Figma-to-code component systems and technical SEO performance tuning.",
    href: "/services/mobile-app-development",
    stack: ["iOS & Android", "Design Systems", "Technical SEO"],
    startingScope: "From $2,499 USD",
    icon: Smartphone,
  },
];

const HERO_PILLARS = [
  {
    icon: Layers,
    title: "10 Core Disciplines",
    subtitle: "End-to-End Digital Craft",
  },
  {
    icon: ShieldCheck,
    title: "Fixed USD Scope",
    subtitle: "Transparent Packages $999+",
  },
  {
    icon: Globe2,
    title: "Global Delivery",
    subtitle: "UK · USA · Canada & Worldwide",
  },
  {
    icon: Cpu,
    title: "100% Ownership",
    subtitle: "Clean Git Repo & IP Handover",
  },
];

export function ServicesPremiumHero() {
  const { pricing, formatMoney } = usePricing();
  const [activeId, setActiveId] = useState<string>(DISCIPLINE_SPOTLIGHTS[0].id);
  const heroRef = useRef<HTMLElement>(null);

  const localizedSpotlights = DISCIPLINE_SPOTLIGHTS.map((item) => {
    if (item.id === "web-3d") {
      return {
        ...item,
        startingScope: `From ${formatMoney(pricing.packages.businessLaunch, {
          includeCode: true,
        })}`,
      };
    }
    if (item.id === "full-stack" || item.id === "mobile-ux") {
      return {
        ...item,
        startingScope: `From ${formatMoney(
          pricing.packages.businessAccelerator,
          { includeCode: true }
        )}`,
      };
    }
    return item;
  });

  const localizedHeroPillars = HERO_PILLARS.map((pillar) =>
    pillar.title === "Fixed USD Scope"
      ? {
          ...pillar,
          title: `Fixed ${pricing.currencyCode} Scope`,
          subtitle: `Packages ${formatMoney(pricing.packages.businessLaunch)}+`,
        }
      : pillar
  );

  const active =
    localizedSpotlights.find((d) => d.id === activeId) ??
    localizedSpotlights[0];

  // Zero-rerender silky spring parallax reacting to pointer movement across the hardware stage
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 90, damping: 24, mass: 0.8 });
  const smoothY = useSpring(pointerY, { stiffness: 90, damping: 24, mass: 0.8 });

  const bgX = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const bgY = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const floatTagX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const floatTagY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);

  const handlePointerMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      const el = heroRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
      pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
    },
    [pointerX, pointerY]
  );

  const handlePointerLeave = useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  return (
    <section
      ref={heroRef}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#04060E] pt-24 pb-6 lg:pt-26"
    >
      {/* Layer 1: Full-Bleed Unobstructed Photorealistic Hardware & Optical-Glass Sanctuary */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <motion.div
          style={{ x: bgX, y: bgY }}
          initial={{ scale: 1.08, opacity: 0.88 }}
          animate={{ scale: 1.03, opacity: 1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="absolute -inset-4 will-change-transform"
        >
          <Image
            src="/images/scenes/services-engineering-gold.webp"
            alt="Floating brushed-titanium laptop, gold-bezel smartphone and transparent optical-glass UI architecture panels suspended above a dark marble podium"
            fill
            priority
            fetchPriority="high"
            quality={95}
            sizes="100vw"
            className="hidden object-cover object-[76%_50%] contrast-[1.08] saturate-[1.12] md:block"
          />
          <Image
            src="/images/scenes/mobile/services-engineering-gold.webp"
            alt="Floating brushed-titanium laptop and optical-glass architecture panels"
            fill
            priority
            fetchPriority="high"
            quality={92}
            sizes="100vw"
            className="object-cover object-center contrast-[1.08] saturate-[1.12] md:hidden"
          />
        </motion.div>

        {/* Surgical left-only editorial scrim so right-hand hardware podium shines at 100% purity */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#04060E]/95 via-[#04060E]/68 via-[48%] to-[#04060E]/12" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#04060E]/82 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#04060E] via-[#04060E]/55 to-transparent" />

        {/* Subtle champagne-gold & cyan studio bloom behind the podium */}
        <div className="absolute top-[22%] right-[12%] h-[360px] w-[min(420px,90vw)] rounded-full bg-[radial-gradient(circle,rgba(255,211,106,0.16)_0%,rgba(0,217,255,0.09)_46%,transparent_72%)] blur-3xl sm:h-[420px]" />
      </div>

      {/* Layer 2: Ambient 3D Golden-Cyan Stardust Depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
      >
        <Ambient3DParticles variant="about" />
      </div>

      {/* Layer 3: Asymmetric Luxury Editorial Foreground + Open Unobstructed Right Stage */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1400px] items-center gap-8 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Editorial Column (6 cols) */}
        <div className="lg:col-span-7 xl:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-3 rounded-full border border-[#D4AF37]/40 bg-[#080E22]/80 px-4 py-1.5 shadow-[0_0_24px_-8px_rgba(255,211,106,0.45)] backdrop-blur-md"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#FFD36A] shadow-[0_0_10px_#FFD36A]" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#FFF1C6] uppercase">
              What We Engineer · 10 Specialist Disciplines
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 font-display text-3xl font-bold tracking-[-0.03em] text-white min-[380px]:text-4xl sm:text-5xl lg:text-[3.65rem] lg:leading-[1.04]"
          >
            Precision Digital Engineering{" "}
            <span className="block">
              for{" "}
              <span className="font-editorial font-normal italic text-gradient-signature pr-1">
                Enduring Authority.
              </span>
            </span>
          </motion.h1>

          {/* Delicate Champagne-Gold Calligraphic Hairline */}
          <motion.svg
            initial={{ opacity: 0, scaleX: 0.4 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.85, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
            viewBox="0 0 320 14"
            fill="none"
            className="mt-2.5 h-3 w-56 origin-left sm:w-68"
          >
            <path
              d="M2 10C82 2 204 2 318 9"
              stroke="url(#servicesGoldArc)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="servicesGoldArc" x1="2" y1="8" x2="318" y2="8">
                <stop offset="0%" stopColor="#FFD36A" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#00D9FF" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#8758F5" stopOpacity="0.15" />
              </linearGradient>
            </defs>
          </motion.svg>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 max-w-xl text-sm leading-relaxed text-[#D8DEE8]/92 sm:text-[15.5px]"
          >
            From photorealistic 3D web experiences and bespoke Next.js platforms
            to custom AI automation — every discipline is architected by senior
            engineers with transparent fixed scope for UK, USA, Canada and global
            brands.{" "}
            <Link
              href="/solutions"
              className="font-medium text-[#FFD36A] underline decoration-[#FFD36A]/45 underline-offset-4 transition-colors hover:text-[#00D9FF]"
            >
              Explore Solutions Ecosystem →
            </Link>
          </motion.p>

          {/* Primary Luxury CTA Row (Single Crisp Horizontal Pair) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 flex flex-wrap items-center gap-3"
          >
            <a
              href="#service-directory"
              className="btn-teranova-gradient gold-light-sweep group inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold"
            >
              Explore All 10 Services
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>

            <Link
              href="/contact"
              className="btn-gold-glass gold-light-sweep inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-[#FFF1C6]"
            >
              Request Fixed Scope
            </Link>
          </motion.div>

          {/* Sleek Interactive Architectural Discipline Lens (Zero Hardware Obstruction!) */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.78, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-xl rounded-2xl border border-[#D4AF37]/30 bg-[#060A18]/78 p-3.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl"
          >
            {/* Animated Tab Pills */}
            <div
              role="tablist"
              aria-label="Core engineering discipline preview"
              className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
            >
              {localizedSpotlights.map((item) => {
                const Icon = item.icon;
                const isSelected = item.id === active.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveId(item.id)}
                    className={cn(
                      "relative flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition-colors",
                      isSelected
                        ? "text-[#FFF1C6]"
                        : "text-[#A4AEC4] hover:text-white"
                    )}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="servicesHeroTabPill"
                        transition={{
                          type: "spring",
                          stiffness: 360,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-xl border border-[#FFD36A]/60 bg-gradient-to-r from-[#D4AF37]/20 via-[#8758F5]/20 to-[#00D9FF]/15 shadow-[0_0_20px_-6px_rgba(255,211,106,0.55)]"
                      />
                    )}
                    <Icon
                      className={cn(
                        "relative z-10 h-3.5 w-3.5 shrink-0",
                        isSelected ? "text-[#FFD36A]" : "text-[#A4AEC4]"
                      )}
                    />
                    <span className="relative z-10 truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Discipline Editorial Spec Readout */}
            <div className="mt-3.5 border-t border-[#D4AF37]/18 pt-3.5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#FFD36A]">
                        {active.code} ·
                      </span>
                      <h2 className="font-display text-sm font-semibold text-white sm:text-[15px]">
                        {active.title}
                      </h2>
                    </div>
                    <span className="rounded-full border border-[#00D9FF]/35 bg-[#00D9FF]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#00D9FF]">
                      {active.startingScope}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-[#C5CEE0]">
                    {active.summary}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {active.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-[#F5F7FF]/12 bg-[#0B1226]/90 px-2 py-0.5 font-mono text-[10px] text-[#E2E8F8]/90"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <Link
                      href={active.href}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFD36A] transition-colors hover:text-[#00D9FF]"
                    >
                      Inspect Deliverables
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* Right Open Exhibition Window: Unobstructed Photorealistic Floating Hardware + Subtle Architectural Callouts */}
        <div className="relative hidden min-h-[420px] lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:col-span-6">
          <motion.div
            style={{ x: floatTagX, y: floatTagY }}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="-mt-6 self-end"
          >
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#D4AF37]/35 bg-[#060B1A]/70 px-4 py-2 backdrop-blur-md shadow-[0_12px_36px_-12px_rgba(0,0,0,0.85)]">
              <span className="h-2 w-2 rounded-full bg-[#00D9FF] shadow-[0_0_10px_#00D9FF]" />
              <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#E2E8F8] uppercase">
                Next.js 16 · WebGL · TypeScript
              </span>
            </div>
          </motion.div>

          <motion.div
            style={{ x: floatTagX, y: floatTagY }}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="self-end pb-2"
          >
            <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#060B1A]/72 px-4 py-3 text-right backdrop-blur-md shadow-[0_18px_40px_-14px_rgba(0,0,0,0.85)]">
              <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#FFD36A] uppercase">
                Bespoke Architectural Craft
              </div>
              <div className="mt-1 text-xs text-[#D8DEE8]/90">
                Desktop · Mobile · Interactive 3D · AI Workflows
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Layer 4: Signature Luminous Gold-Rimmed Architectural Trust Bar */}
      <div className="relative z-10 mx-auto mt-4 w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="gold-glass-bar relative overflow-hidden rounded-2xl px-5 py-4"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-center lg:divide-x lg:divide-[#D4AF37]/28">
            {localizedHeroPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="flex items-center gap-3 first:lg:pl-1 lg:px-4"
                >
                  <Icon className="h-5 w-5 shrink-0 text-[#FFD36A]" />
                  <div>
                    <div className="font-display text-sm font-semibold text-[#F5F7FF]">
                      {pillar.title}
                    </div>
                    <div className="text-[11px] text-[#D8DEE8]/78">
                      {pillar.subtitle}
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="flex items-center justify-start gap-2.5 lg:justify-end lg:pl-4">
              <Award className="h-5 w-5 shrink-0 text-[#FFD36A]" />
              <span className="font-editorial text-base italic text-[#F5D58A]">
                Senior Engineering Craft
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
