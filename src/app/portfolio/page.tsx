import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Info } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { portfolioProjects } from "@/data/portfolio";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Concept Portfolio — Original Studio Showcase",
  description:
    "Explore TeraNova Infotech's five original studio concept builds across healthcare, cosmetic dentistry, roofing, HVAC and luxury interior design.",
  alternates: {
    canonical: "/portfolio",
  },
  openGraph: {
    title: `Concept Portfolio | ${siteConfig.brandName}`,
    description:
      "Original studio concepts demonstrating TeraNova Infotech's visual art direction, multi-device UX and technical architecture.",
    url: `${siteConfig.url}/portfolio`,
  },
};

export default function PortfolioIndexPage() {
  return (
    <div className="bg-hero-cosmos pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          as="h1"
          eyebrow="Original Studio Concepts"
          title={
            <>
              Design &amp; Engineering{" "}
              <span className="text-gradient-brand">Concept Showcase.</span>
            </>
          }
          description="Each concept case study below illustrates our visual direction, UX objectives, proposed functionality and Next.js engineering approach across high-value commercial industries."
        />

        <div className="mt-7 inline-flex items-start gap-2.5 rounded-xl border border-[#00D9FF]/25 bg-[#0B1224]/80 px-4 py-3 text-xs text-[#A4AEC4]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
          <span>
            <strong className="text-[#F5F7FF]">Important Disclosure:</strong>{" "}
            All five projects are original concept creations developed in-house
            by TeraNova Infotech and are not presented as paying client
            engagements.
          </span>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {portfolioProjects.map((project, idx) => (
            <article
              key={project.slug}
              className={`glass-panel-elevated group overflow-hidden rounded-3xl transition-all duration-300 hover:border-[#00D9FF]/45 ${
                idx === 0 ? "md:col-span-2" : ""
              }`}
            >
              <div
                className={`grid ${
                  idx === 0 ? "lg:grid-cols-12" : "grid-cols-1"
                }`}
              >
                <div
                  className={`relative overflow-hidden ${
                    idx === 0
                      ? "aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:min-h-[360px]"
                      : "aspect-[16/10]"
                  }`}
                >
                  <Image
                    src={project.image}
                    alt={project.imageAlt}
                    fill
                    sizes={
                      idx === 0
                        ? "(max-width: 1024px) 100vw, 58vw"
                        : "(max-width: 768px) 100vw, 48vw"
                    }
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#05070D]/80 via-transparent to-transparent" />
                  <span className="absolute top-4 left-4 rounded-full border border-[#00D9FF]/40 bg-[#05070D]/80 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-[#00D9FF] uppercase backdrop-blur-md">
                    {project.conceptBadge}
                  </span>
                </div>

                <div
                  className={`flex flex-col justify-between p-6 sm:p-8 ${
                    idx === 0 ? "lg:col-span-5" : ""
                  }`}
                >
                  <div>
                    <span className="font-mono text-[10px] tracking-[0.2em] text-[#7957FF] uppercase">
                      {project.industry}
                    </span>
                    <h2 className="mt-2 font-display text-2xl font-semibold text-[#F5F7FF] group-hover:text-[#00D9FF]">
                      {project.name}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#A4AEC4]">
                      {project.summary}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#F5F7FF]/10 pt-4">
                    <Link
                      href={`/portfolio/${project.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00D9FF] hover:underline"
                    >
                      View Concept Case Study
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    <div className="flex gap-1.5">
                      {project.palette.map((hex) => (
                        <span
                          key={hex}
                          className="h-3.5 w-3.5 rounded-full border border-[#F5F7FF]/25"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
