import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPortfolioBySlug, portfolioProjects } from "@/data/portfolio";
import { siteConfig } from "@/config/site";
import { LiveDemoRibbon } from "@/components/portfolio-demos/LiveDemoRibbon";
import { MotionPeakDemoSite } from "@/components/portfolio-demos/MotionPeakDemoSite";
import { IvoryDentalDemoSite } from "@/components/portfolio-demos/IvoryDentalDemoSite";
import { ApexRoofingDemoSite } from "@/components/portfolio-demos/ApexRoofingDemoSite";
import { PrimeFlowHvacDemoSite } from "@/components/portfolio-demos/PrimeFlowHvacDemoSite";
import { AureliaInteriorsDemoSite } from "@/components/portfolio-demos/AureliaInteriorsDemoSite";

interface LiveDemoPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return portfolioProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: LiveDemoPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getPortfolioBySlug(slug);
  if (!project) return {};

  return {
    title: `${project.name} — Live Interactive Website Demo`,
    description: `Experience the interactive ${project.name} concept website demo engineered by ${siteConfig.brandName} for ${project.industry}.`,
    alternates: {
      canonical: `/portfolio/${project.slug}`,
    },
    robots: {
      index: false,
      follow: true,
    },
  };
}

function renderDemoSite(slug: string) {
  switch (slug) {
    case "motionpeak-physiotherapy":
      return <MotionPeakDemoSite />;
    case "ivory-dental-studio":
      return <IvoryDentalDemoSite />;
    case "apex-roofing-solutions":
      return <ApexRoofingDemoSite />;
    case "primeflow-hvac":
      return <PrimeFlowHvacDemoSite />;
    case "aurelia-interiors":
      return <AureliaInteriorsDemoSite />;
    default:
      return null;
  }
}

export default async function PortfolioLiveDemoPage({
  params,
}: LiveDemoPageProps) {
  const { slug } = await params;
  const project = getPortfolioBySlug(slug);
  if (!project) notFound();

  const demoContent = renderDemoSite(project.slug);
  if (!demoContent) notFound();

  return (
    <div className="fixed inset-0 z-[55] overflow-y-auto bg-[#05070D]">
      <LiveDemoRibbon
        activeSlug={project.slug}
        projectName={project.name}
        startingPackage={project.startingPackage}
      />
      {demoContent}
    </div>
  );
}
