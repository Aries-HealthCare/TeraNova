import type { Metadata } from "next";
import { CheckCircle2, Globe2, Mail, ShieldCheck } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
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
    <div className="bg-hero-cosmos pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              as="h1"
              eyebrow="Project Enquiry"
              title={
                <>
                  Start Your Build in{" "}
                  <span className="text-gradient-brand">Writing.</span>
                </>
              }
              description="Share your requirements, target timeline and preferred written channel. You never need to book an introductory phone call to receive clear scope feedback."
            />

            <div className="glass-panel mt-8 space-y-4 rounded-2xl p-6">
              <div className="font-mono text-[11px] tracking-[0.2em] text-[#00D9FF] uppercase">
                How We Respond
              </div>
              <ul className="space-y-3 text-sm text-[#A4AEC4]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                  Direct technical review by the engineers executing your build
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                  Written scope clarification, deliverables and milestone plan
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                  Transparent USD fixed-scope quotation before commitment
                </li>
              </ul>

              <div className="space-y-2.5 border-t border-[#F5F7FF]/10 pt-4 text-xs text-[#A4AEC4]">
                <div className="flex items-center gap-2">
                  <Globe2 className="h-4 w-4 text-[#7957FF]" />
                  <span>Remote-first international delivery</span>
                </div>
                {siteConfig.contactEmail && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-[#00D9FF]" />
                    <a
                      href={`mailto:${siteConfig.contactEmail}`}
                      className="text-[#F5F7FF] hover:text-[#00D9FF]"
                    >
                      {siteConfig.contactEmail}
                    </a>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#3478F6]" />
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
    </div>
  );
}
