import type { Metadata } from "next";
import Image from "next/image";
import { Gauge, Layers, Search, Smartphone, Sparkles } from "lucide-react";
import { AuditLeadSection } from "@/components/sections/AuditLeadSection";
import { AuditDiagnostic3D } from "@/components/three/SceneWrappers";
import { Interactive3DCard } from "@/components/ui/Interactive3DCard";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Free Website Audit — Precision Digital Diagnostic",
  description:
    "Request a practical written website diagnostic from TeraNova Infotech covering visual hierarchy, mobile usability, technical SEO, Core Web Vitals and enquiry flow.",
  alternates: {
    canonical: "/audit",
  },
  openGraph: {
    title: `Free Website Audit | ${siteConfig.brandName}`,
    description:
      "Discover what your website could do better with a clear, written diagnostic report — no mandatory phone calls.",
    url: `${siteConfig.url}/audit`,
  },
};

const diagnosticAxes = [
  {
    icon: Layers,
    code: "AXIS 01",
    title: "Visual Authority & Hierarchy",
    detail:
      "Above-the-fold positioning, brand perception, typography cadence and primary call-to-action clarity.",
  },
  {
    icon: Smartphone,
    code: "AXIS 02",
    title: "Mobile & Responsive Usability",
    detail:
      "Navigation clarity, touch targets, viewport overflow checks and mobile enquiry friction.",
  },
  {
    icon: Gauge,
    code: "AXIS 03",
    title: "Speed & Rendering Efficiency",
    detail:
      "Image compression, layout stability, script overhead and perceived loading velocity.",
  },
  {
    icon: Search,
    code: "AXIS 04",
    title: "Technical SEO & Conversion Path",
    detail:
      "Metadata structure, heading hierarchy, schema readiness and enquiry-form completion flow.",
  },
];

export default function AuditPage() {
  return (
    <div className="bg-[#05070D]">
      {/* Optical-Glass Golden-Laser Digital Diagnostic Laboratory */}
      <section className="relative overflow-hidden pt-28 pb-16 lg:pt-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        >
          <Image
            src="/images/scenes/audit-diagnostic-gold.webp"
            alt="Floating optical-glass website wireframe layers scanned by a precision metallic gold laser beam in an obsidian diagnostic laboratory"
            fill
            priority
            fetchPriority="high"
            unoptimized
            sizes="100vw"
            className="hidden object-cover object-right md:block"
          />
          <Image
            src="/images/scenes/mobile/audit-diagnostic-gold.webp"
            alt="Optical-glass website diagnostic scanner illuminated in gold"
            fill
            priority
            fetchPriority="high"
            unoptimized
            sizes="100vw"
            className="object-cover object-center md:hidden"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#05070D]/92 via-[#05070D]/55 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#05070D] to-transparent" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="max-w-2xl lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/55 bg-[#081326]/82 px-4 py-1.5 shadow-[0_0_24px_-6px_rgba(255,211,106,0.45)] backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-[#FFD36A]" />
                <span className="font-mono text-[11px] font-semibold tracking-[0.24em] text-[#F5D58A] uppercase">
                  Digital Diagnostic Laboratory
                </span>
              </div>

              <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.03em] text-[#F5F7FF] sm:text-5xl lg:text-[3.65rem] lg:leading-[1.05]">
                Precision Evaluation of Your{" "}
                <span className="text-gradient-signature block">
                  Digital Presence.
                </span>
              </h1>

              <p className="mt-5 text-base leading-relaxed text-[#D8DEE8]/92 sm:text-lg">
                Submit your URL below for an honest, senior-level written review
                pinpointing exactly where design clarity, mobile usability or
                technical foundations can be elevated — with zero pressure calls.
              </p>
            </div>

            {/* Real 3D Optical-Glass Diagnostic Laser Scanner Stage */}
            <div className="lg:col-span-5">
              <div className="gold-hero-panel relative overflow-hidden rounded-3xl p-4 sm:p-5">
                <div className="flex items-center justify-between border-b border-[#D4AF37]/20 px-2 pb-2.5">
                  <span className="font-mono text-[10px] tracking-[0.22em] text-[#FFD36A] uppercase">
                    3D Optical Diagnostic Rig // Drag to Inspect
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00D9FF] shadow-[0_0_8px_#00D9FF]" />
                </div>
                <div className="h-[290px] w-full sm:h-[330px]">
                  <AuditDiagnostic3D />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {diagnosticAxes.map((axis) => {
              const Icon = axis.icon;
              return (
                <Interactive3DCard
                  key={axis.code}
                  maxTilt={6}
                  className="rounded-2xl"
                >
                  <div className="gold-glass-card gold-star-flare h-full rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <span className="gold-icon-tile inline-flex h-10 w-10 items-center justify-center rounded-xl">
                        <Icon className="h-5 w-5 text-[#FFD36A]" />
                      </span>
                      <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#F5D58A]">
                        {axis.code}
                      </span>
                    </div>
                    <h2 className="mt-4 font-display text-base font-bold text-[#F5F7FF]">
                      {axis.title}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#D8DEE8]/85">
                      {axis.detail}
                    </p>
                  </div>
                </Interactive3DCard>
              );
            })}
          </div>
        </div>
      </section>

      <AuditLeadSection />
    </div>
  );
}
