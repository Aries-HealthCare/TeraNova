import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Code2,
  Globe2,
  Info,
  Layers,
  Mail,
  MessageCircle,
  Palette,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PortfolioInteractivePreview } from "@/components/sections/PortfolioInteractivePreview";
import { ContactEnquiryForm } from "@/components/forms/ContactEnquiryForm";
import { getPortfolioBySlug, portfolioProjects } from "@/data/portfolio";
import { getWhatsAppUrl, siteConfig } from "@/config/site";
import { absoluteUrl, buildBreadcrumbJsonLd, ENTITY_IDS } from "@/lib/seo";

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
    title: `${project.name} — Interactive Website Showcase & Conversion Architecture`,
    description: `${project.tagline} ${project.summary}`,
    alternates: {
      canonical: `/portfolio/${project.slug}`,
    },
    openGraph: {
      title: `${project.name} (Original Studio Showcase) | ${siteConfig.brandName}`,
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
  const index = portfolioProjects.findIndex((p) => p.slug === slug);
  const project =
    index >= 0 ? portfolioProjects[index] : getPortfolioBySlug(slug);
  if (!project) notFound();

  const prevProject =
    portfolioProjects[
      (index - 1 + portfolioProjects.length) % portfolioProjects.length
    ];
  const nextProject =
    portfolioProjects[(index + 1) % portfolioProjects.length];

  const whatsappHref = getWhatsAppUrl(
    `Hi TeraNova Infotech, I just inspected the ${project.name} work study and want a custom website built to this standard (${project.startingPackage}).`
  );

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Portfolio", path: "/portfolio" },
    { name: project.name, path: `/portfolio/${project.slug}` },
  ]);

  const creativeWorkJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: `${project.name} (Original Studio Concept)`,
    description: project.summary,
    url: absoluteUrl(`/portfolio/${project.slug}`),
    image: absoluteUrl(project.image),
    creator: {
      "@id": ENTITY_IDS.organization,
    },
    about: project.industry,
  };

  return (
    <div className="relative overflow-hidden bg-[#05070D] pt-28 pb-24 lg:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(creativeWorkJsonLd) }}
      />
      {/* Subtle Architectural Radiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(ellipse_68%_50%_at_35%_0%,rgba(212,175,55,0.14),rgba(0,217,255,0.08)_46%,transparent_76%)]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/portfolio"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#FFD36A] transition-colors hover:text-[#00D9FF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to All Portfolio Showcases
        </Link>

        {/* Executive Case Study Header */}
        <header className="mt-6 grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD36A]/50 bg-[#D4AF37]/15 px-3.5 py-1 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#FFF1C6] uppercase">
                <Sparkles className="h-3 w-3 text-[#FFD36A]" />
                {project.conceptBadge}
              </span>
              <span className="rounded-full border border-[#00D9FF]/35 bg-[#00D9FF]/10 px-3.5 py-1 font-mono text-[10px] tracking-[0.16em] text-[#00D9FF] uppercase">
                {project.industry}
              </span>
            </div>

            <h1 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
              {project.name}
            </h1>
            <p className="mt-3 text-lg font-medium text-[#F5F7FF]/92">
              {project.tagline}
            </p>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#D8DEE8]/86 sm:text-base">
              {project.summary}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href={`/portfolio/${project.slug}/live`}
                className="btn-teranova-gradient gold-light-sweep inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              >
                Launch Live Interactive Website
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <a
                href="#commission-this-style"
                className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-medium text-[#FFF1C6] sm:text-sm"
              >
                Build a Website Like This
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#25D366]/55 bg-[#25D366]/14 px-5 py-3 text-xs font-semibold text-[#86EFAC] transition-colors hover:border-[#25D366] hover:bg-[#25D366]/24 hover:text-white sm:text-sm"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp {siteConfig.whatsappNumber}
              </a>
            </div>
          </div>

          {/* Right: Structured Spec Summary Card */}
          <div className="lg:col-span-4">
            <div className="gold-glass-card space-y-3 rounded-2xl p-5">
              <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#A4AEC4]">
                  <Clock className="h-3.5 w-3.5 text-[#FFD36A]" />
                  Delivery Timeline
                </span>
                <span className="font-semibold text-white">
                  {project.timeline}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#A4AEC4]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#00D9FF]" />
                  Target Package
                </span>
                <span className="font-semibold text-[#00D9FF]">
                  {project.startingPackage}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#A4AEC4]">
                  <Globe2 className="h-3.5 w-3.5 text-[#FFD36A]" />
                  Key Markets
                </span>
                <span className="font-medium text-[#F5F7FF]">
                  {project.targetMarkets}
                </span>
              </div>
              <div className="flex items-start gap-2 pt-0.5 text-[11px] leading-relaxed text-[#A4AEC4]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFD36A]" />
                <span>
                  Original TeraNova studio showcase demonstrating UX, conversion
                  architecture &amp; code standards.
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Interactive Multi-Device Live Prototype Viewer */}
        <section className="mt-10" aria-label="Interactive Multi-Device Preview">
          <PortfolioInteractivePreview project={project} />
        </section>

        {/* How This Design Generates Daily Leads */}
        <section className="mt-14">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[#FFD36A] uppercase">
                Conversion Engineering
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                How This Architecture Converts Visitors Into Daily Leads
              </h2>
            </div>
            <span className="font-mono text-[11px] text-[#00D9FF]">
              Built for UK · USA · Canada &amp; Global Buyers
            </span>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {project.conversionBlueprint.map((step) => (
              <div
                key={step.step}
                className="gold-glass-card rounded-2xl p-6"
              >
                <div className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#00D9FF] uppercase">
                  {step.step}
                </div>
                <h3 className="mt-2.5 font-display text-lg font-bold text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#D8DEE8]/85 sm:text-sm">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4 Core Breakdown Pillars */}
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <section className="gold-glass-card rounded-3xl p-7">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.2em] text-[#FFD36A] uppercase">
              <Layers className="h-4 w-4" />
              01 · Design Objectives
            </div>
            <ul className="mt-5 space-y-3">
              {project.designObjectives.map((obj) => (
                <li
                  key={obj}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[#D8DEE8]/88"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="gold-glass-card rounded-3xl p-7">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.2em] text-[#00D9FF] uppercase">
              <Code2 className="h-4 w-4" />
              02 · Proposed Functionality
            </div>
            <ul className="mt-5 space-y-3">
              {project.proposedFunctionality.map((fn) => (
                <li
                  key={fn}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[#D8DEE8]/88"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FFD36A]" />
                  <span>{fn}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="gold-glass-card rounded-3xl p-7">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.2em] text-[#C084FC] uppercase">
              <Palette className="h-4 w-4" />
              03 · Visual Direction &amp; Brand Palette
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#D8DEE8]/88">
              {project.visualDirection}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {project.palette.map((hex) => (
                <span
                  key={hex}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#F5F7FF]/14 bg-[#05070D] px-3 py-1 font-mono text-[11px] text-[#F5F7FF]"
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-white/25"
                    style={{ backgroundColor: hex }}
                  />
                  {hex}
                </span>
              ))}
            </div>
          </section>

          <section className="gold-glass-card rounded-3xl p-7">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.2em] text-[#00D9FF] uppercase">
              <Code2 className="h-4 w-4" />
              04 · Technical Engineering Stack
            </div>
            <ul className="mt-5 space-y-3">
              {project.technicalApproach.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[#D8DEE8]/88"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD36A]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Embedded Direct Lead Conversion Desk */}
        <section
          id="commission-this-style"
          className="mt-14 grid items-start gap-8 border-t border-[#D4AF37]/20 pt-14 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[#FFD36A] uppercase">
              Commission This Standard
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-white">
              Want a Custom Build Inspired by{" "}
              <span className="text-gradient-signature">{project.name}?</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#D8DEE8]/86">
              Share your website goals or current URL and receive a clear,
              itemized written scope and fixed USD quote — or message our
              engineering desk directly on WhatsApp.
            </p>

            <div className="mt-6 space-y-2.5">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="gold-glass-card flex items-center gap-3 rounded-2xl p-3.5 hover:border-[#25D366]/70"
              >
                <MessageCircle className="h-5 w-5 shrink-0 text-[#25D366]" />
                <div>
                  <div className="text-xs font-bold text-white">
                    WhatsApp Direct
                  </div>
                  <div className="text-xs text-[#86EFAC]">
                    {siteConfig.whatsappNumber}
                  </div>
                </div>
              </a>
              <a
                href={siteConfig.contactPhoneHref}
                className="gold-glass-card flex items-center gap-3 rounded-2xl p-3.5 hover:border-[#00D9FF]/65"
              >
                <Phone className="h-5 w-5 shrink-0 text-[#00D9FF]" />
                <div>
                  <div className="text-xs font-bold text-white">
                    Direct Phone
                  </div>
                  <div className="text-xs text-[#E2E8F8]">
                    {siteConfig.contactPhone}
                  </div>
                </div>
              </a>
              <a
                href={`mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(
                  `Project Enquiry Inspired by ${project.name}`
                )}`}
                className="gold-glass-card flex items-center gap-3 rounded-2xl p-3.5 hover:border-[#FFD36A]/65"
              >
                <Mail className="h-5 w-5 shrink-0 text-[#FFD36A]" />
                <div>
                  <div className="text-xs font-bold text-white">
                    Direct Email
                  </div>
                  <div className="text-xs text-[#E2E8F8]">
                    {siteConfig.contactEmail}
                  </div>
                </div>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="gold-hero-panel rounded-3xl p-1">
              <div className="px-5 pt-5 pb-1 sm:px-6">
                <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                  Get Your Fixed Scope &amp; Timeline
                </h3>
                <p className="mt-1 text-xs text-[#C5CEE0]">
                  Pre-selected reference: {project.name} ({project.startingPackage})
                </p>
              </div>
              <ContactEnquiryForm
                initialPackage={`Custom build inspired by ${project.name} (${project.startingPackage})`}
                compact
              />
            </div>
          </div>
        </section>

        {/* Smooth Prev / Next Portfolio Navigation */}
        <nav
          aria-label="Adjacent portfolio showcases"
          className="mt-14 grid gap-4 border-t border-[#D4AF37]/20 pt-8 sm:grid-cols-2"
        >
          <Link
            href={`/portfolio/${prevProject.slug}`}
            className="gold-glass-card group flex items-center justify-between rounded-2xl p-5"
          >
            <div>
              <div className="font-mono text-[10px] text-[#A4AEC4] uppercase">
                ← Previous Showcase
              </div>
              <div className="mt-1 font-display text-base font-semibold text-white group-hover:text-[#FFD36A]">
                {prevProject.name}
              </div>
              <div className="text-xs text-[#A4AEC4]">
                {prevProject.industry}
              </div>
            </div>
            <ArrowLeft className="h-4 w-4 text-[#FFD36A] transition-transform group-hover:-translate-x-1" />
          </Link>

          <Link
            href={`/portfolio/${nextProject.slug}`}
            className="gold-glass-card group flex items-center justify-between rounded-2xl p-5"
          >
            <div>
              <div className="font-mono text-[10px] text-[#A4AEC4] uppercase">
                Next Showcase →
              </div>
              <div className="mt-1 font-display text-base font-semibold text-white group-hover:text-[#00D9FF]">
                {nextProject.name}
              </div>
              <div className="text-xs text-[#A4AEC4]">
                {nextProject.industry}
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[#00D9FF] transition-transform group-hover:translate-x-1" />
          </Link>
        </nav>
      </div>
    </div>
  );
}
