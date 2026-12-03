import { describe, expect, it } from "vitest";
import {
  auditFormSchema,
  contactFormSchema,
  partnershipFormSchema,
} from "@/lib/validation";

describe("validation schemas", () => {
  it("validates and normalizes a valid website audit payload", () => {
    const result = auditFormSchema.safeParse({
      name: "Alex Morgan",
      businessName: "Northstar Advisory",
      country: "United Kingdom",
      email: "alex@northstar.co.uk",
      websiteUrl: "northstar.co.uk",
      industry: "Professional Services",
      primaryObjective: "Generate more qualified website enquiries",
      phone: "",
      consent: true,
      honeypot: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.websiteUrl).toBe("https://northstar.co.uk");
    }
  });

  it("rejects audit payload when consent is false or honeypot is filled", () => {
    const noConsent = auditFormSchema.safeParse({
      name: "Alex",
      businessName: "Northstar",
      country: "USA",
      email: "alex@northstar.com",
      websiteUrl: "https://northstar.com",
      industry: "Real Estate",
      primaryObjective: "Improve mobile usability",
      consent: false,
      honeypot: "bot-value",
    });

    expect(noConsent.success).toBe(false);
  });

  it("validates a complete project enquiry without requiring a phone number", () => {
    const result = contactFormSchema.safeParse({
      name: "Jordan Taylor",
      email: "jordan@horizon.com",
      company: "Horizon Labs",
      country: "Canada",
      websiteUrl: "",
      requiredServices: ["Website Development", "3D and Interactive Websites"],
      estimatedBudget: "$2,500 – $4,999 USD",
      projectDeadline: "1 – 2 months",
      requirements:
        "We need a modern 8-page website with an interactive 3D hero and CRM form integration.",
      preferredCommunication: "Email",
      consent: true,
    });

    expect(result.success).toBe(true);
  });

  it("validates a white-label partnership submission", () => {
    const result = partnershipFormSchema.safeParse({
      name: "Samira Patel",
      email: "samira@meridianagency.co.uk",
      agencyName: "Meridian Brand Co.",
      country: "United Kingdom",
      agencyWebsite: "https://meridianagency.co.uk",
      typicalMonthlyVolume: "1 – 2 client builds per month",
      capabilitiesNeeded: ["Custom Marketing Websites (Next.js / React)"],
      preferredCommunication: "Email",
      notes: "Looking for a confidential Next.js partner for Figma-to-code builds.",
      consent: true,
    });

    expect(result.success).toBe(true);
  });
});
