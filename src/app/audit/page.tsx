import type { Metadata } from "next";
import { Gauge, Layers, Search, Smartphone } from "lucide-react";
import { CinematicStage } from "@/components/ui/CinematicStage";
import { AuditLeadSection } from "@/components/sections/AuditLeadSection";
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
    <div className="bg-[#03050A]">
      {/* Optical-Glass Precision Diagnostic Environment */}
      <CinematicStage
        desktopImage="/images/scenes/audit-diagnostic.jpg"
        mobileImage="/images/scenes/mobile/audit-diagnostic.jpg"
        imageAlt="Suspended translucent sapphire optical glass prism plates and precision titanium calibration rings in a deep-navy diagnostic environment"
        priority
        className="pt-32 pb-16"
        overlayClassName="bg-gradient-to-b from-[#03050A]/82 via-[#03050A]/54 to-[#03050A]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#38D9FF]/30 bg-[#060A15]/80 px-4 py-1.5 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#38D9FF]" />
              <span className="font-mono text-[11px] tracking-[0.24em] text-[#38D9FF] uppercase">
                Digital Diagnostic Laboratory
              </span>
            </div>

            <h1 className="mt-6 font-display text-4xl font-semibold tracking-[-0.03em] text-[#F7F8FC] sm:text-5xl lg:text-[3.85rem] lg:leading-[1.05]">
              Precision Evaluation of Your{" "}
              <span className="font-editorial italic font-normal text-gradient-brand">
                Digital Presence.
              </span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-[#C5CEE0] sm:text-lg">
              Submit your URL below for an honest, senior-level written review
              pinpointing exactly where design clarity, mobile usability or
              technical foundations can be elevated — with zero pressure calls.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {diagnosticAxes.map((axis) => {
              const Icon = axis.icon;
              return (
                <div
                  key={axis.code}
                  className="optical-card rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="h-5 w-5 text-[#38D9FF]" />
                    <span className="font-mono text-[10px] tracking-[0.2em] text-[#98A4BE]">
                      {axis.code}
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-base font-semibold text-[#F7F8FC]">
                    {axis.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#98A4BE]">
                    {axis.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </CinematicStage>

      <AuditLeadSection />
    </div>
  );
}
