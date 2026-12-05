import { z } from "zod";

const optionalUrlSchema = z
  .string()
  .trim()
  .max(250, "URL must be 250 characters or fewer")
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const normalized = /^https?:\/\//i.test(val) ? val : `https://${val}`;
        const parsed = new URL(normalized);
        return (
          (parsed.protocol === "http:" || parsed.protocol === "https:") &&
          parsed.hostname.includes(".")
        );
      } catch {
        return false;
      }
    },
    { message: "Please enter a valid website URL (e.g. https://yourcompany.com)" }
  )
  .transform((val) => {
    if (!val) return "";
    return /^https?:\/\//i.test(val) ? val : `https://${val}`;
  });

const requiredUrlSchema = z
  .string()
  .trim()
  .min(4, "Please provide your existing website URL")
  .max(250, "URL must be 250 characters or fewer")
  .refine(
    (val) => {
      try {
        const normalized = /^https?:\/\//i.test(val) ? val : `https://${val}`;
        const parsed = new URL(normalized);
        return (
          (parsed.protocol === "http:" || parsed.protocol === "https:") &&
          parsed.hostname.includes(".")
        );
      } catch {
        return false;
      }
    },
    { message: "Please enter a valid website URL (e.g. https://yourcompany.com)" }
  )
  .transform((val) => (/^https?:\/\//i.test(val) ? val : `https://${val}`));

const attributionSchema = z
  .object({
    landingPage: z.string().trim().max(250).optional().default(""),
    referrer: z.string().trim().max(400).optional().default(""),
    utmSource: z.string().trim().max(120).optional().default(""),
    utmMedium: z.string().trim().max(120).optional().default(""),
    utmCampaign: z.string().trim().max(160).optional().default(""),
    utmContent: z.string().trim().max(160).optional().default(""),
    utmTerm: z.string().trim().max(160).optional().default(""),
    capturedAt: z.string().trim().max(60).optional().default(""),
  })
  .optional();

const spamFields = {
  honeypot: z.string().max(0, "Spam submission detected").optional().default(""),
  formRenderedAt: z.number().optional(),
  turnstileToken: z.string().optional(),
  attribution: attributionSchema,
};

export const auditFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(100, "Name is too long"),
  businessName: z
    .string()
    .trim()
    .min(2, "Please enter your business name")
    .max(120, "Business name is too long"),
  country: z
    .string()
    .trim()
    .min(2, "Please select or enter your country")
    .max(80, "Country name is too long"),
  email: z
    .string()
    .trim()
    .email("Please enter a valid business email address")
    .max(150, "Email address is too long"),
  websiteUrl: requiredUrlSchema,
  industry: z
    .string()
    .trim()
    .min(2, "Please select your industry")
    .max(100, "Industry is too long"),
  primaryObjective: z
    .string()
    .trim()
    .min(3, "Please select your primary website objective")
    .max(200, "Objective is too long"),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number is too long")
    .optional()
    .default(""),
  consent: z.boolean().refine((val) => val === true, {
    message: "Please confirm consent so we can review your site and send your written audit.",
  }),
  ...spamFields,
});

export type AuditFormInput = z.infer<typeof auditFormSchema>;

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(100, "Name is too long"),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(150, "Email address is too long"),
  company: z
    .string()
    .trim()
    .min(2, "Please enter your company or studio name")
    .max(120, "Company name is too long"),
  country: z
    .string()
    .trim()
    .min(2, "Please enter your country")
    .max(80, "Country name is too long"),
  websiteUrl: optionalUrlSchema.optional().default(""),
  requiredServices: z
    .array(z.string().trim().min(1))
    .min(1, "Please select at least one service"),
  estimatedBudget: z
    .string()
    .trim()
    .min(2, "Please select an estimated budget range")
    .max(80),
  projectDeadline: z
    .string()
    .trim()
    .min(2, "Please specify a target timeline or deadline")
    .max(100),
  requirements: z
    .string()
    .trim()
    .min(20, "Please share at least 20 characters describing your goals and scope")
    .max(4000, "Requirements must be under 4,000 characters"),
  preferredCommunication: z
    .string()
    .trim()
    .min(2, "Please choose your preferred written communication method")
    .max(80),
  selectedPackage: z.string().trim().max(100).optional().default(""),
  consent: z.boolean().refine((val) => val === true, {
    message: "Please acknowledge our privacy policy before submitting.",
  }),
  ...spamFields,
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;

export const partnershipFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name")
    .max(100),
  email: z
    .string()
    .trim()
    .email("Please enter a valid agency email address")
    .max(150),
  agencyName: z
    .string()
    .trim()
    .min(2, "Please enter your agency or consultancy name")
    .max(120),
  country: z
    .string()
    .trim()
    .min(2, "Please enter your country")
    .max(80),
  agencyWebsite: optionalUrlSchema.optional().default(""),
  typicalMonthlyVolume: z
    .string()
    .trim()
    .min(2, "Please select expected project volume")
    .max(80),
  capabilitiesNeeded: z
    .array(z.string().trim().min(1))
    .min(1, "Please select at least one capability"),
  preferredCommunication: z
    .string()
    .trim()
    .min(2, "Please choose your preferred written channel")
    .max(80),
  notes: z
    .string()
    .trim()
    .min(15, "Please briefly outline your agency workflow or upcoming client brief")
    .max(3000),
  consent: z.boolean().refine((val) => val === true, {
    message: "Please confirm consent to proceed with a confidential written response.",
  }),
  ...spamFields,
});

export type PartnershipFormInput = z.infer<typeof partnershipFormSchema>;
