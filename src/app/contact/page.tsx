import type { Metadata } from "next";
import { CheckCircle2, Globe2, Mail, ShieldCheck } from "lucide-react";
import { CinematicStage } from "@/components/ui/CinematicStage";
import { ContactEnquiryForm } from "@/components/forms/ContactEnquiryForm";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact & Project Enquiry",
  description:
    "Submit a structured written project enquiry to TeraNova Infotech. No mandatory phone calls — receive clear written scope, timeline and quotation details.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: `Contact & Project Enquiry | ${siteConfig.brandName}`,
    description:
      "Share your website, 3D experience, full-stack software or AI automation requirements for a clear written proposal.",
    url: `${siteConfig.url}/contact`,
  },
};

interface ContactPageProps {
  searchParams: Promise<{ package?: string; service?: string }>;
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const params = await searchParams;
  const initialPackage = typeof params.package === "string" ? params.package : "";
  const initialService = typeof params.service === "string" ? params.service : "";

  return (
    <div className="bg-[#03050A]">
      {/* Serene Architectural Studio Lounge Introducing the Enquiry Flow */}
      <CinematicStage
        desktopImage="/images/scenes/contact-studio.jpg"
        mobileImage="/images/scenes/mobile/contact-studio.jpg"
        imageAlt="Serene contemporary luxury architectural studio salon bathed in warm twilight light"
        priority
        className="pt-32 pb-24"
        overlayClassName="bg-gradient-to-b from-[#03050A]/86 via-[#03050A]/76 to-[#03050A]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F7F8FC]/15 bg-[#060A15]/80 px-4 py-1.5 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#38D9FF]" />
                <span className="font-mono text-[11px] tracking-[0.24em] text-[#C5CEE0] uppercase">
                  Studio Desk // Written Enquiry
                </span>
              </div>

              <h1 className="mt-6 font-display text-4xl font-semibold tracking-[-0.03em] text-[#F7F8FC] sm:text-5xl">
                Start Your Build in{" "}
                <span className="font-editorial italic font-normal text-gradient-brand">
                  Writing.
                </span>
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-[#C5CEE0] sm:text-base">
                Share your requirements, target timeline and preferred written
                channel. You never need to schedule a sales call to receive
                clear architectural feedback and a fixed USD quote.
              </p>

              <div className="optical-card mt-8 space-y-4 rounded-3xl p-6">
                <div className="font-mono text-[11px] tracking-[0.2em] text-[#38D9FF] uppercase">
                  How We Respond
                </div>
                <ul className="space-y-3 text-sm text-[#C5CEE0]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#38D9FF]" />
                    Direct technical review by Akshay Patel &amp; engineering team
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#38D9FF]" />
                    Written scope clarification, deliverables and milestone plan
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#38D9FF]" />
                    Transparent USD fixed-scope quotation before commitment
                  </li>
                </ul>

                <div className="space-y-2.5 border-t border-[#F7F8FC]/10 pt-4 text-xs text-[#98A4BE]">
                  <div className="flex items-center gap-2">
                    <Globe2 className="h-4 w-4 text-[#9B82FF]" />
                    <span>Remote-first international delivery</span>
                  </div>
                  {siteConfig.contactEmail && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-[#38D9FF]" />
                      <a
                        href={`mailto:${siteConfig.contactEmail}`}
                        className="text-[#F7F8FC] hover:text-[#38D9FF]"
                      >
                        {siteConfig.contactEmail}
                      </a>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#2E74FF]" />
                    <span>NDA available upon written request</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <ContactEnquiryForm
                initialPackage={initialPackage}
                initialService={initialService}
              />
            </div>
          </div>
        </div>
      </CinematicStage>
    </div>
  );
}
