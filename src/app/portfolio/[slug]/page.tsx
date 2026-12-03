import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Info,
  Layers,
  Palette,
} from "lucide-react";
import { getPortfolioBySlug, portfolioProjects } from "@/data/portfolio";
import { siteConfig } from "@/config/site";

interface PortfolioDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return portfolioProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PortfolioDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getPortfolioBySlug(slug);
  if (!project) return {};

  return {
    title: `${project.name} — Original Studio Concept`,
    description: project.summary,
    alternates: {
      canonical: `/portfolio/${project.slug}`,
    },
    openGraph: {
      title: `${project.name} (Original Concept) | ${siteConfig.brandName}`,
      description: project.summary,
      url: `${siteConfig.url}/portfolio/${project.slug}`,
      images: [
        {
          url: project.image,
          alt: project.imageAlt,
        },
      ],
    },
  };
}

export default async function PortfolioDetailPage({
  params,
}: PortfolioDetailProps) {
  const { slug } = await params;
  const project = getPortfolioBySlug(slug);
  if (!project) notFound();

  return (
    <div className="bg-hero-cosmos pt-32 pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/portfolio"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A4AEC4] hover:text-[#00D9FF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Concept Projects
        </Link>

        {/* Concept Header */}
        <header className="mt-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-[#00D9FF]/40 bg-[#00D9FF]/10 px-3.5 py-1 font-mono text-[10px] tracking-[0.2em] text-[#00D9FF] uppercase">
              {project.conceptBadge}
            </span>
            <span className="rounded-full border border-[#F5F7FF]/12 bg-[#0B1224] px-3.5 py-1 font-mono text-[10px] tracking-[0.16em] text-[#A4AEC4] uppercase">
              {project.industry}
            </span>
          </div>

          <h1 className="mt-5 font-display text-4xl font-semibold tracking-[-0.03em] text-[#F5F7FF] sm:text-5xl">
            {project.name}
          </h1>
          <p className="mt-4 max-w-3xl text-lg text-[#A4AEC4]">
            {project.summary}
          </p>

          <div className="mt-5 inline-flex items-start gap-2.5 rounded-xl border border-[#7957FF]/30 bg-[#0B1224]/80 px-4 py-2.5 text-xs text-[#A4AEC4]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#7957FF]" />
            <span>
              Original TeraNova Infotech studio concept — created to demonstrate
              design objectives, proposed functionality and technical
              architecture. No external live deployment is claimed.
            </span>
          </div>
        </header>

        {/* Hero Concept Visual */}
        <div className="glass-panel-elevated mt-10 overflow-hidden rounded-3xl border border-[#F5F7FF]/14">
          <div className="flex items-center justify-between border-b border-[#F5F7FF]/10 bg-[#070C18] px-5 py-3">
            <span className="font-mono text-[11px] text-[#A4AEC4]">
              {project.previewDomain}
            </span>
            <span className="font-mono text-[10px] tracking-[0.18em] text-[#00D9FF] uppercase">
              Editorial Art Direction Preview
            </span>
          </div>
          <div className="relative aspect-[16/9] w-full">
            <Image
              src={project.image}
              alt={project.imageAlt}
              fill
              priority
              sizes="(max-width: 1200px) 100vw, 1152px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#05070D]/90 via-[#05070D]/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
              <div className="max-w-2xl">
                <p className="font-display text-2xl font-semibold text-[#F5F7FF] sm:text-3xl">
                  {project.previewHeadline}
                </p>
                <p className="mt-2 text-sm text-[#E2E8F0]/85">
                  {project.previewSubheadline}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Core Breakdown Pillars */}
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {/* Design Objectives */}
          <section className="glass-panel rounded-3xl p-7">
            <div className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[#00D9FF] uppercase">
              <Layers className="h-4 w-4" />
              01 // Design Objectives
            </div>
            <ul className="mt-5 space-y-3">
              {project.designObjectives.map((obj) => (
                <li
                  key={obj}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[#A4AEC4]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Proposed Functionality */}
          <section className="glass-panel rounded-3xl p-7">
            <div className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[#7957FF] uppercase">
              <Code2 className="h-4 w-4" />
              02 // Proposed Functionality
            </div>
            <ul className="mt-5 space-y-3">
              {project.proposedFunctionality.map((fn) => (
                <li
                  key={fn}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[#A4AEC4]"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7957FF]" />
                  <span>{fn}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Visual Direction */}
          <section className="glass-panel rounded-3xl p-7">
            <div className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[#3478F6] uppercase">
              <Palette className="h-4 w-4" />
              03 // Visual Direction
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#A4AEC4]">
              {project.visualDirection}
            </p>
            <div className="mt-5 flex items-center gap-3">
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#A4AEC4] uppercase">
                Colour Palette
              </span>
              <div className="flex items-center gap-2">
                {project.palette.map((hex) => (
                  <span
                    key={hex}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#F5F7FF]/12 bg-[#05070D] px-2.5 py-1 font-mono text-[10px] text-[#F5F7FF]"
                  >
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: hex }}
                    />
                    {hex}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Technical Approach */}
          <section className="glass-panel rounded-3xl p-7">
            <div className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[#00D9FF] uppercase">
              <Code2 className="h-4 w-4" />
              04 // Technical Approach
            </div>
            <ul className="mt-5 space-y-3">
              {project.technicalApproach.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[#A4AEC4]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3478F6]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Bottom CTA */}
        <div className="glass-panel-elevated mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F5F7FF]">
              Want a Custom Build Engineered to This Standard?
            </h2>
            <p className="mt-2 text-sm text-[#A4AEC4]">
              Share your business objectives and we&apos;ll prepare a clear
              written scope and fixed quotation.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/contact?package=${encodeURIComponent(
                `Custom build inspired by ${project.name}`
              )}`}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3478F6] to-[#7957FF] px-6 py-3.5 text-sm font-semibold text-[#F5F7FF] hover:brightness-110"
            >
              Start a Project Enquiry
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/industries/${project.industrySlug}`}
              className="inline-flex items-center rounded-xl border border-[#F5F7FF]/15 bg-[#05070D] px-5 py-3.5 text-sm font-medium text-[#F5F7FF]"
            >
              Explore Industry Page
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
