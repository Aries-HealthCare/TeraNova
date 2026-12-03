import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Info } from "lucide-react";
import { CinematicStage } from "@/components/ui/CinematicStage";
import { portfolioProjects } from "@/data/portfolio";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Portfolio — Luxury Digital Exhibition Gallery",
  description:
    "Explore TeraNova Infotech's digital exhibition gallery showcasing five original studio concept builds across healthcare, dental, roofing, HVAC and luxury interior architecture.",
  alternates: {
    canonical: "/portfolio",
  },
  openGraph: {
    title: `Digital Exhibition Gallery | ${siteConfig.brandName}`,
    description:
      "Original studio concepts demonstrating visual direction, multi-device UX and Next.js engineering standards.",
    url: `${siteConfig.url}/portfolio`,
  },
};

export default function PortfolioIndexPage() {
  return (
    <div className="bg-[#03050A]">
      {/* Luxury Obsidian Digital Exhibition Gallery Hero */}
      <CinematicStage
        desktopImage="/images/scenes/portfolio-gallery.jpg"
        mobileImage="/images/scenes/mobile/portfolio-gallery.jpg"
        imageAlt="Luxury dark obsidian marble digital exhibition gallery with titanium louvers and frosted glass plinths"
        priority
        className="flex min-h-[76svh] items-center pt-32 pb-16"
        overlayClassName="bg-gradient-to-b from-[#03050A]/80 via-[#03050A]/48 to-[#03050A]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F7F8FC]/15 bg-[#060A15]/78 px-4 py-1.5 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#38D9FF]" />
              <span className="font-mono text-[11px] tracking-[0.24em] text-[#C5CEE0] uppercase">
                Digital Exhibition Gallery
              </span>
            </div>

            <h1 className="mt-6 font-display text-4xl font-semibold tracking-[-0.03em] text-[#F7F8FC] sm:text-5xl lg:text-[3.9rem] lg:leading-[1.05]">
              Curated Architectural{" "}
              <span className="font-editorial italic font-normal text-gradient-brand">
                Concept Exhibitions.
              </span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-[#C5CEE0] sm:text-lg">
              Each exhibition piece below is an original in-house TeraNova
              Infotech concept exploring how high-trust industries can command
              authority across desktop, tablet and mobile viewports.
            </p>

            <div className="mt-7 inline-flex items-start gap-2.5 rounded-2xl border border-[#38D9FF]/25 bg-[#060A15]/82 px-4 py-3 text-xs text-[#C5CEE0] backdrop-blur-md">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38D9FF]" />
              <span>
                <strong className="text-[#F7F8FC]">
                  Original Concepts vs. Client Engagements:
                </strong>{" "}
                All five exhibitions below are clearly labelled original studio
                concepts created to demonstrate craft and technical architecture
                — not represented as paying client case studies.
              </span>
            </div>
          </div>
        </div>
      </CinematicStage>

      {/* Exhibition Grid */}
      <section className="relative border-t border-[#F7F8FC]/10 bg-[#050812] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            {portfolioProjects.map((project, idx) => (
              <article
                key={project.slug}
                className={`optical-card group overflow-hidden rounded-[2rem] transition-all duration-300 hover:border-[#38D9FF]/45 ${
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
                        ? "aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:min-h-[380px]"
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
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#03050A]/85 via-transparent to-transparent" />
                    <span className="absolute top-4 left-4 rounded-full border border-[#F7F8FC]/22 bg-[#03050A]/80 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#F7F8FC] uppercase backdrop-blur-md">
                      {project.conceptBadge}
                    </span>
                  </div>

                  <div
                    className={`flex flex-col justify-between p-6 sm:p-8 ${
                      idx === 0 ? "lg:col-span-5" : ""
                    }`}
                  >
                    <div>
                      <span className="font-mono text-[10px] tracking-[0.2em] text-[#9B82FF] uppercase">
                        {project.industry}
                      </span>
                      <h2 className="mt-2 font-display text-2xl font-semibold text-[#F7F8FC] group-hover:text-[#38D9FF]">
                        {project.name}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-[#98A4BE]">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#F7F8FC]/10 pt-4">
                      <Link
                        href={`/portfolio/${project.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F7F8FC] hover:text-[#38D9FF]"
                      >
                        Inspect Exhibition Study
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                      <div className="flex gap-1.5">
                        {project.palette.map((hex) => (
                          <span
                            key={hex}
                            className="h-3.5 w-3.5 rounded-full border border-[#F7F8FC]/25"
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
      </section>
    </div>
  );
}
