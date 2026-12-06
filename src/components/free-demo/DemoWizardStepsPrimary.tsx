"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  FileText,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import {
  ANIMATION_PREFERENCE_OPTIONS,
  BRAND_PERSONALITY_OPTIONS,
  BUSINESS_GOALS_OPTIONS,
  DEMO_ASSET_CATEGORY_LABELS,
  DEMO_INDUSTRIES,
  DESIGN_STYLE_CARDS,
  type DemoAssetCategory,
  type DemoIndustryId,
  type DemoProjectBrief,
  type DemoUploadedAssetSummary,
} from "@/lib/demo-types";
import { isHealthcareIndustry } from "@/lib/demo-validation";
import { COUNTRY_PRICING_MATRIX } from "@/config/pricing-engine";

export const INPUT_CLASS =
  "w-full rounded-xl border border-white/15 bg-[#05070D]/80 px-3.5 py-2.5 text-sm text-[#F5F7FF] placeholder:text-[#7F8BA3] focus:border-[#FFD36A] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30";
export const LABEL_CLASS = "block text-xs font-semibold tracking-wide text-[#E5EBF7] mb-1.5";
export const OPTIONAL_BADGE = (
  <span className="ml-1.5 rounded bg-white/8 px-1.5 py-0.5 text-[10px] font-normal text-[#94A3B8]">
    Optional
  </span>
);

interface UploadingFileState {
  tempId: string;
  file: File;
  category: DemoAssetCategory;
  progress: number;
  error?: string;
  previewUrl?: string;
}

interface StepsPrimaryProps {
  step: number;
  brief: DemoProjectBrief;
  fieldErrors: Record<string, string>;
  uploadedAssets: DemoUploadedAssetSummary[];
  onChangeBrief: (updater: (prev: DemoProjectBrief) => DemoProjectBrief) => void;
  onUploadFile: (
    file: File,
    category: DemoAssetCategory
  ) => Promise<{ ok: true; asset: DemoUploadedAssetSummary } | { ok: false; error: string }>;
  onRemoveAsset: (assetId: string) => void;
}

export function DemoWizardStepsPrimary({
  step,
  brief,
  fieldErrors,
  uploadedAssets,
  onChangeBrief,
  onUploadFile,
  onRemoveAsset,
}: StepsPrimaryProps) {
  const [selectedAssetCategory, setSelectedAssetCategory] =
    useState<DemoAssetCategory>("company_logo");
  const [uploadsQueue, setUploadsQueue] = useState<UploadingFileState[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const industryMeta =
    DEMO_INDUSTRIES.find((i) => i.id === brief.company.industry) || DEMO_INDUSTRIES[0];
  const isHealthcare = isHealthcareIndustry(brief.company.industry);

  async function processFiles(files: FileList | File[]) {
    const arr = Array.from(files);
    for (const file of arr) {
      const tempId = `up-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const previewUrl = file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : undefined;
      setUploadsQueue((prev) => [
        ...prev,
        { tempId, file, category: selectedAssetCategory, progress: 35, previewUrl },
      ]);

      const res = await onUploadFile(file, selectedAssetCategory);
      if (res.ok) {
        setUploadsQueue((prev) => prev.filter((item) => item.tempId !== tempId));
      } else {
        setUploadsQueue((prev) =>
          prev.map((item) =>
            item.tempId === tempId ? { ...item, progress: 0, error: res.error } : item
          )
        );
      }
    }
  }

  async function retryUpload(item: UploadingFileState) {
    setUploadsQueue((prev) =>
      prev.map((u) =>
        u.tempId === item.tempId ? { ...u, progress: 40, error: undefined } : u
      )
    );
    const res = await onUploadFile(item.file, item.category);
    if (res.ok) {
      setUploadsQueue((prev) => prev.filter((u) => u.tempId !== item.tempId));
    } else {
      setUploadsQueue((prev) =>
        prev.map((u) =>
          u.tempId === item.tempId ? { ...u, progress: 0, error: res.error } : u
        )
      );
    }
  }

  // STEP 1 — Contact Information
  if (step === 1) {
    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="fd-fullName" className={LABEL_CLASS}>
              Full Name <span className="text-[#FFD36A]">*</span>
            </label>
            <input
              id="fd-fullName"
              type="text"
              value={brief.contact.fullName}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  contact: { ...p.contact, fullName: e.target.value },
                }))
              }
              placeholder="e.g., Dr. Elena Vance"
              className={INPUT_CLASS}
              required
            />
            {fieldErrors["contact.fullName"] && (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors["contact.fullName"]}</p>
            )}
          </div>

          <div>
            <label htmlFor="fd-email" className={LABEL_CLASS}>
              Business Email Address <span className="text-[#FFD36A]">*</span>
            </label>
            <input
              id="fd-email"
              type="email"
              value={brief.contact.businessEmail}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  contact: { ...p.contact, businessEmail: e.target.value },
                }))
              }
              placeholder="you@yourcompany.com"
              className={INPUT_CLASS}
              required
            />
            {fieldErrors["contact.businessEmail"] && (
              <p className="mt-1 text-xs text-rose-400">
                {fieldErrors["contact.businessEmail"]}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="fd-phone" className={LABEL_CLASS}>
              Phone Number (with international code) {OPTIONAL_BADGE}
            </label>
            <div className="flex gap-2">
              <input
                aria-label="International dialling code"
                type="text"
                value={brief.contact.phoneDialCode}
                onChange={(e) =>
                  onChangeBrief((p) => ({
                    ...p,
                    contact: { ...p.contact, phoneDialCode: e.target.value },
                  }))
                }
                placeholder="+44"
                className={`${INPUT_CLASS} w-24 shrink-0`}
              />
              <input
                id="fd-phone"
                type="tel"
                value={brief.contact.phoneNumber}
                onChange={(e) =>
                  onChangeBrief((p) => ({
                    ...p,
                    contact: { ...p.contact, phoneNumber: e.target.value },
                  }))
                }
                placeholder="7700 900123"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label htmlFor="fd-whatsapp" className={LABEL_CLASS}>
              WhatsApp Number {OPTIONAL_BADGE}
            </label>
            <input
              id="fd-whatsapp"
              type="tel"
              value={brief.contact.whatsappNumber}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  contact: { ...p.contact, whatsappNumber: e.target.value },
                }))
              }
              placeholder="+971 50 123 4567"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="fd-designation" className={LABEL_CLASS}>
              Designation / Role {OPTIONAL_BADGE}
            </label>
            <input
              id="fd-designation"
              type="text"
              value={brief.contact.designation}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  contact: { ...p.contact, designation: e.target.value },
                }))
              }
              placeholder="Founder, Managing Director, Marketing Head"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="fd-channel" className={LABEL_CLASS}>
              Preferred Communication Channel
            </label>
            <select
              id="fd-channel"
              value={brief.contact.preferredChannel}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  contact: {
                    ...p.contact,
                    preferredChannel: e.target
                      .value as DemoProjectBrief["contact"]["preferredChannel"],
                  },
                }))
              }
              className={INPUT_CLASS}
            >
              <option value="email">Email</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="phone">Phone Call</option>
              <option value="video_call">Video Call</option>
            </select>
          </div>

          <div>
            <label htmlFor="fd-country" className={LABEL_CLASS}>
              Country <span className="text-[#FFD36A]">*</span>
            </label>
            <input
              id="fd-country"
              list="teranova-countries-list"
              type="text"
              value={brief.contact.country}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  contact: { ...p.contact, country: e.target.value },
                }))
              }
              placeholder="United Kingdom, United States, India..."
              className={INPUT_CLASS}
              required
            />
            <datalist id="teranova-countries-list">
              {COUNTRY_PRICING_MATRIX.map((c) => (
                <option key={c.isoCode} value={c.countryName} />
              ))}
            </datalist>
            {fieldErrors["contact.country"] && (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors["contact.country"]}</p>
            )}
          </div>

          <div>
            <label htmlFor="fd-city" className={LABEL_CLASS}>
              City {OPTIONAL_BADGE}
            </label>
            <input
              id="fd-city"
              type="text"
              value={brief.contact.city}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  contact: { ...p.contact, city: e.target.value },
                }))
              }
              placeholder="London, Dubai, Mumbai, Austin..."
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="fd-tz" className={LABEL_CLASS}>
              Time Zone {OPTIONAL_BADGE}
            </label>
            <input
              id="fd-tz"
              type="text"
              value={brief.contact.timeZone}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  contact: { ...p.contact, timeZone: e.target.value },
                }))
              }
              placeholder="GMT, EST, GST (UTC+4), IST"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="fd-lang" className={LABEL_CLASS}>
              Preferred Communication Language {OPTIONAL_BADGE}
            </label>
            <input
              id="fd-lang"
              type="text"
              value={brief.contact.preferredLanguage}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  contact: { ...p.contact, preferredLanguage: e.target.value },
                }))
              }
              placeholder="English"
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="fd-time" className={LABEL_CLASS}>
              Preferred Contact Time {OPTIONAL_BADGE}
            </label>
            <input
              id="fd-time"
              type="text"
              value={brief.contact.preferredContactTime}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  contact: { ...p.contact, preferredContactTime: e.target.value },
                }))
              }
              placeholder="e.g., Weekdays 10:00 AM – 4:00 PM local time"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        {/* Separate Communication Permissions */}
        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
          <div className="text-xs font-semibold text-[#F5D58A]">
            Communication Permissions (Optional & Separate)
          </div>
          <label className="flex items-start gap-2.5 text-xs text-[#C8D1E3] cursor-pointer">
            <input
              type="checkbox"
              checked={brief.contact.whatsappConsent}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  contact: { ...p.contact, whatsappConsent: e.target.checked },
                }))
              }
              className="mt-0.5 h-4 w-4 rounded border-white/30 accent-[#D4AF37]"
            />
            <span>
              I give permission for TeraNova Infotech to send project updates regarding this demo
              via WhatsApp.
            </span>
          </label>
          <label className="flex items-start gap-2.5 text-xs text-[#C8D1E3] cursor-pointer">
            <input
              type="checkbox"
              checked={brief.contact.promotionalConsent}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  contact: { ...p.contact, promotionalConsent: e.target.checked },
                }))
              }
              className="mt-0.5 h-4 w-4 rounded border-white/30 accent-[#D4AF37]"
            />
            <span>
              I would like to receive occasional digital growth insights and promotional offers
              (optional — not required for your free demo).
            </span>
          </label>
        </div>
      </div>
    );
  }

  // STEP 2 — About Your Company
  if (step === 2) {
    return (
      <div className="space-y-5">
        <label className="flex items-center gap-3 rounded-2xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 p-4 text-sm text-[#F5F7FF] cursor-pointer">
          <input
            type="checkbox"
            checked={brief.company.isNewBusiness}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                company: { ...p.company, isNewBusiness: e.target.checked },
              }))
            }
            className="h-4 w-4 accent-[#D4AF37]"
          />
          <span>
            <strong>I am starting a new business and do not have all these details yet.</strong>
            <span className="block text-xs text-[#C8D1E3]">
              We will simplify non-essential fields and structure your homepage cleanly for launch.
            </span>
          </span>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="fd-companyName" className={LABEL_CLASS}>
              Company or Brand Name <span className="text-[#FFD36A]">*</span>
            </label>
            <input
              id="fd-companyName"
              type="text"
              value={brief.company.companyName}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, companyName: e.target.value },
                }))
              }
              placeholder="e.g., Aurelia Dental Studio"
              className={INPUT_CLASS}
              required
            />
            {fieldErrors["company.companyName"] && (
              <p className="mt-1 text-xs text-rose-400">
                {fieldErrors["company.companyName"]}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="fd-tagline" className={LABEL_CLASS}>
              Business Tagline {OPTIONAL_BADGE}
            </label>
            <input
              id="fd-tagline"
              type="text"
              value={brief.company.tagline}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, tagline: e.target.value },
                }))
              }
              placeholder="e.g., Precision Dentistry for Confident Smiles"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="fd-industry" className={LABEL_CLASS}>
              Industry <span className="text-[#FFD36A]">*</span>
            </label>
            <select
              id="fd-industry"
              value={brief.company.industry}
              onChange={(e) => {
                const nextInd = e.target.value as DemoIndustryId;
                const matched = DEMO_INDUSTRIES.find((i) => i.id === nextInd);
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, industry: nextInd },
                  structure: matched
                    ? { ...p.structure, selectedSections: matched.recommendedSections }
                    : p.structure,
                }));
              }}
              className={INPUT_CLASS}
            >
              {DEMO_INDUSTRIES.map((ind) => (
                <option key={ind.id} value={ind.id}>
                  {ind.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="fd-bizCategory" className={LABEL_CLASS}>
              Business Category / Niche {OPTIONAL_BADGE}
            </label>
            <input
              id="fd-bizCategory"
              type="text"
              value={brief.company.businessCategory}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, businessCategory: e.target.value },
                }))
              }
              placeholder="e.g., Cosmetic Dentistry, Luxury Villas, B2B Robotics"
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="fd-desc" className={LABEL_CLASS}>
              Business Description <span className="text-[#FFD36A]">*</span>
            </label>
            <textarea
              id="fd-desc"
              rows={4}
              value={brief.company.description}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, description: e.target.value },
                }))
              }
              placeholder="Tell us what your business does, who you serve, and what sets your quality apart..."
              className={INPUT_CLASS}
              required
            />
            {fieldErrors["company.description"] && (
              <p className="mt-1 text-xs text-rose-400">
                {fieldErrors["company.description"]}
              </p>
            )}
          </div>
        </div>

        {/* Conditional Industry-Specific Questions */}
        <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#0A1124]/80 p-4 space-y-3">
          <div className="text-xs font-semibold tracking-wide text-[#FFD36A] uppercase">
            Industry-Specific Discovery ({industryMeta.label})
          </div>
          {isHealthcare && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-xs text-amber-100">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>
                <strong>Healthcare Privacy Notice:</strong> Never include identifiable patient
                records, medical histories, or confidential clinical PHI in this form or uploaded
                files.
              </span>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {industryMeta.industryQuestions.map((q) => (
              <div key={q.key} className="sm:col-span-1">
                <label className={LABEL_CLASS}>
                  {q.label} {OPTIONAL_BADGE}
                </label>
                <input
                  type="text"
                  value={brief.company.industrySpecificAnswers[q.key] || ""}
                  onChange={(e) =>
                    onChangeBrief((p) => ({
                      ...p,
                      company: {
                        ...p.company,
                        industrySpecificAnswers: {
                          ...p.company.industrySpecificAnswers,
                          [q.key]: e.target.value,
                        },
                      },
                    }))
                  }
                  placeholder={q.placeholder}
                  className={INPUT_CLASS}
                />
              </div>
            ))}
          </div>
        </div>

        {!brief.company.isNewBusiness && (
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className={LABEL_CLASS}>Year Established {OPTIONAL_BADGE}</label>
              <input
                type="text"
                value={brief.company.yearEstablished}
                onChange={(e) =>
                  onChangeBrief((p) => ({
                    ...p,
                    company: { ...p.company, yearEstablished: e.target.value },
                  }))
                }
                placeholder="e.g., 2018"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Company Size {OPTIONAL_BADGE}</label>
              <select
                value={brief.company.companySize}
                onChange={(e) =>
                  onChangeBrief((p) => ({
                    ...p,
                    company: { ...p.company, companySize: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              >
                <option value="1-10">1–10 team members</option>
                <option value="11-50">11–50 team members</option>
                <option value="51-200">51–200 team members</option>
                <option value="200+">200+ team members</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Number of Locations {OPTIONAL_BADGE}</label>
              <input
                type="text"
                value={brief.company.numberOfLocations}
                onChange={(e) =>
                  onChangeBrief((p) => ({
                    ...p,
                    company: { ...p.company, numberOfLocations: e.target.value },
                  }))
                }
                placeholder="1"
                className={INPUT_CLASS}
              />
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Existing Website URL {OPTIONAL_BADGE}</label>
            <input
              type="url"
              value={brief.company.existingWebsiteUrl}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, existingWebsiteUrl: e.target.value },
                }))
              }
              placeholder="https://yourcurrentsite.com"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Google Business Profile URL {OPTIONAL_BADGE}</label>
            <input
              type="url"
              value={brief.company.googleBusinessProfileUrl}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, googleBusinessProfileUrl: e.target.value },
                }))
              }
              placeholder="https://maps.google.com/..."
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Business Address {OPTIONAL_BADGE}</label>
            <input
              type="text"
              value={brief.company.businessAddress}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, businessAddress: e.target.value },
                }))
              }
              placeholder="Street, City, Postal Code"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Geographic Service Areas {OPTIONAL_BADGE}</label>
            <input
              type="text"
              value={brief.company.geographicServiceAreas}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, geographicServiceAreas: e.target.value },
                }))
              }
              placeholder="e.g., Greater London, UK-wide, GCC & Europe"
              className={INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Social Media Profiles {OPTIONAL_BADGE}</label>
            <input
              type="text"
              value={brief.company.socialProfiles}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, socialProfiles: e.target.value },
                }))
              }
              placeholder="Instagram, LinkedIn, YouTube, X handles or URLs"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Company Mission {OPTIONAL_BADGE}</label>
            <textarea
              rows={2}
              value={brief.company.mission}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, mission: e.target.value },
                }))
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Company Vision {OPTIONAL_BADGE}</label>
            <textarea
              rows={2}
              value={brief.company.vision}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, vision: e.target.value },
                }))
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Core Values {OPTIONAL_BADGE}</label>
            <input
              type="text"
              value={brief.company.coreValues}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, coreValues: e.target.value },
                }))
              }
              placeholder="Precision, transparency, speed, hospitality"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Unique Selling Propositions {OPTIONAL_BADGE}</label>
            <input
              type="text"
              value={brief.company.uniqueSellingPropositions}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, uniqueSellingPropositions: e.target.value },
                }))
              }
              placeholder="What makes clients choose you over alternatives?"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Major Achievements (Verified Only) {OPTIONAL_BADGE}</label>
            <input
              type="text"
              value={brief.company.majorAchievements}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, majorAchievements: e.target.value },
                }))
              }
              placeholder="Only verified milestones — we never invent statistics"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Awards & Certifications {OPTIONAL_BADGE}</label>
            <input
              type="text"
              value={brief.company.awardsAndCertifications}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, awardsAndCertifications: e.target.value },
                }))
              }
              placeholder="ISO 9001, industry awards, regulatory memberships"
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    );
  }

  // STEP 3 — Products and Services
  if (step === 3) {
    const items = brief.offerings.items;

    const addOffering = () => {
      onChangeBrief((p) => ({
        ...p,
        offerings: {
          ...p.offerings,
          items: [
            ...p.offerings.items,
            {
              id: `svc-${Date.now()}`,
              name: "",
              shortDescription: "",
              detailedDescription: "",
              targetCustomer: "",
              keyBenefits: "",
              pricingDisplay: "",
              priority: "medium",
              desiredCta: "Learn More",
            },
          ],
        },
      }));
    };

    const moveOffering = (index: number, delta: -1 | 1) => {
      const target = index + delta;
      if (target < 0 || target >= items.length) return;
      onChangeBrief((p) => {
        const copy = [...p.offerings.items];
        const [moved] = copy.splice(index, 1);
        copy.splice(target, 0, moved);
        return { ...p, offerings: { ...p.offerings, items: copy } };
      });
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-[#B8C2D8]">
            Add, edit, delete, or reorder your core products and services. Skip any fields you
            aren&apos;t ready to finalize.
          </p>
          <button
            type="button"
            onClick={addOffering}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3.5 py-1.5 text-xs font-semibold text-[#FFD36A] hover:bg-[#D4AF37]/25"
          >
            <Plus className="h-3.5 w-3.5" /> Add Product / Service
          </button>
        </div>

        <div className="space-y-4">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-2xl border border-white/12 bg-[#070D1D]/90 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                <span className="font-mono text-xs font-semibold text-[#FFD36A]">
                  OFFERING #{idx + 1}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Move offering up"
                    onClick={() => moveOffering(idx, -1)}
                    disabled={idx === 0}
                    className="rounded-lg border border-white/10 p-1.5 text-[#C8D1E3] hover:text-white disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move offering down"
                    onClick={() => moveOffering(idx, 1)}
                    disabled={idx === items.length - 1}
                    className="rounded-lg border border-white/10 p-1.5 text-[#C8D1E3] hover:text-white disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  {items.length > 1 && (
                    <button
                      type="button"
                      aria-label="Delete offering"
                      onClick={() =>
                        onChangeBrief((p) => ({
                          ...p,
                          offerings: {
                            ...p.offerings,
                            items: p.offerings.items.filter((x) => x.id !== item.id),
                          },
                        }))
                      }
                      className="rounded-lg border border-rose-500/30 p-1.5 text-rose-300 hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Service / Product Name</label>
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) =>
                      onChangeBrief((p) => ({
                        ...p,
                        offerings: {
                          ...p.offerings,
                          items: p.offerings.items.map((x) =>
                            x.id === item.id ? { ...x, name: e.target.value } : x
                          ),
                        },
                      }))
                    }
                    placeholder="e.g., Full-Arch Dental Implants"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Priority Level</label>
                  <select
                    value={item.priority}
                    onChange={(e) =>
                      onChangeBrief((p) => ({
                        ...p,
                        offerings: {
                          ...p.offerings,
                          items: p.offerings.items.map((x) =>
                            x.id === item.id
                              ? {
                                  ...x,
                                  priority: e.target.value as "high" | "medium" | "standard",
                                }
                              : x
                          ),
                        },
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="high">High — Flagship Hero Focus</option>
                    <option value="medium">Medium — Core Homepage Feature</option>
                    <option value="standard">Standard — Supporting Offering</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>Short Description</label>
                  <input
                    type="text"
                    value={item.shortDescription}
                    onChange={(e) =>
                      onChangeBrief((p) => ({
                        ...p,
                        offerings: {
                          ...p.offerings,
                          items: p.offerings.items.map((x) =>
                            x.id === item.id ? { ...x, shortDescription: e.target.value } : x
                          ),
                        },
                      }))
                    }
                    placeholder="One crisp sentence for homepage cards"
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>Detailed Description {OPTIONAL_BADGE}</label>
                  <textarea
                    rows={2}
                    value={item.detailedDescription}
                    onChange={(e) =>
                      onChangeBrief((p) => ({
                        ...p,
                        offerings: {
                          ...p.offerings,
                          items: p.offerings.items.map((x) =>
                            x.id === item.id ? { ...x, detailedDescription: e.target.value } : x
                          ),
                        },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Target Customer {OPTIONAL_BADGE}</label>
                  <input
                    type="text"
                    value={item.targetCustomer}
                    onChange={(e) =>
                      onChangeBrief((p) => ({
                        ...p,
                        offerings: {
                          ...p.offerings,
                          items: p.offerings.items.map((x) =>
                            x.id === item.id ? { ...x, targetCustomer: e.target.value } : x
                          ),
                        },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Key Benefits {OPTIONAL_BADGE}</label>
                  <input
                    type="text"
                    value={item.keyBenefits}
                    onChange={(e) =>
                      onChangeBrief((p) => ({
                        ...p,
                        offerings: {
                          ...p.offerings,
                          items: p.offerings.items.map((x) =>
                            x.id === item.id ? { ...x, keyBenefits: e.target.value } : x
                          ),
                        },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Pricing (if applicable) {OPTIONAL_BADGE}</label>
                  <input
                    type="text"
                    value={item.pricingDisplay}
                    onChange={(e) =>
                      onChangeBrief((p) => ({
                        ...p,
                        offerings: {
                          ...p.offerings,
                          items: p.offerings.items.map((x) =>
                            x.id === item.id ? { ...x, pricingDisplay: e.target.value } : x
                          ),
                        },
                      }))
                    }
                    placeholder="e.g., From £250 / Quote on request"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Desired Call To Action {OPTIONAL_BADGE}</label>
                  <input
                    type="text"
                    value={item.desiredCta}
                    onChange={(e) =>
                      onChangeBrief((p) => ({
                        ...p,
                        offerings: {
                          ...p.offerings,
                          items: p.offerings.items.map((x) =>
                            x.id === item.id ? { ...x, desiredCta: e.target.value } : x
                          ),
                        },
                      }))
                    }
                    placeholder="Book Assessment, Request Quote, Shop Now"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>
              Which services should receive the most attention on your homepage? {OPTIONAL_BADGE}
            </label>
            <textarea
              rows={2}
              value={brief.offerings.homepagePriorityServices}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  offerings: { ...p.offerings, homepagePriorityServices: e.target.value },
                }))
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>
              Which products or services generate the most revenue? {OPTIONAL_BADGE}
            </label>
            <textarea
              rows={2}
              value={brief.offerings.topRevenueOfferings}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  offerings: { ...p.offerings, topRevenueOfferings: e.target.value },
                }))
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>
              What makes your offering different from competitors? {OPTIONAL_BADGE}
            </label>
            <textarea
              rows={2}
              value={brief.offerings.competitorDifferentiator}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  offerings: { ...p.offerings, competitorDifferentiator: e.target.value },
                }))
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>
              Any special offers you want highlighted? {OPTIONAL_BADGE}
            </label>
            <textarea
              rows={2}
              value={brief.offerings.specialOffersToHighlight}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  offerings: { ...p.offerings, specialOffersToHighlight: e.target.value },
                }))
              }
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    );
  }

  // STEP 4 — Target Audience & Business Objectives
  if (step === 4) {
    const toggleGoal = (goal: string) => {
      onChangeBrief((p) => {
        const exists = p.audience.secondaryObjectives.includes(goal);
        return {
          ...p,
          audience: {
            ...p.audience,
            secondaryObjectives: exists
              ? p.audience.secondaryObjectives.filter((g) => g !== goal)
              : [...p.audience.secondaryObjectives, goal],
          },
        };
      });
    };

    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Business Model</label>
            <div className="grid grid-cols-3 gap-2">
              {(["B2B", "B2C", "Both"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() =>
                    onChangeBrief((p) => ({
                      ...p,
                      audience: { ...p.audience, businessModel: m },
                    }))
                  }
                  className={`rounded-xl border py-2 text-xs font-semibold ${
                    brief.audience.businessModel === m
                      ? "border-[#FFD36A] bg-[#D4AF37]/20 text-white"
                      : "border-white/12 bg-white/[0.03] text-[#C8D1E3]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>Target Countries & Cities {OPTIONAL_BADGE}</label>
            <input
              type="text"
              value={brief.audience.targetLocations}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  audience: { ...p.audience, targetLocations: e.target.value },
                }))
              }
              placeholder="e.g., London, Surrey, Dubai, International"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Ideal Customer {OPTIONAL_BADGE}</label>
            <textarea
              rows={2}
              value={brief.audience.idealCustomer}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  audience: { ...p.audience, idealCustomer: e.target.value },
                }))
              }
              placeholder="Describe your highest-value customer profile"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Customer Demographics (where relevant) {OPTIONAL_BADGE}</label>
            <textarea
              rows={2}
              value={brief.audience.demographics}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  audience: { ...p.audience, demographics: e.target.value },
                }))
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Problems Your Customers Face {OPTIONAL_BADGE}</label>
            <textarea
              rows={2}
              value={brief.audience.customerProblems}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  audience: { ...p.audience, customerProblems: e.target.value },
                }))
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Customer Expectations {OPTIONAL_BADGE}</label>
            <textarea
              rows={2}
              value={brief.audience.customerExpectations}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  audience: { ...p.audience, customerExpectations: e.target.value },
                }))
              }
              className={INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Reasons Customers Choose Your Business {OPTIONAL_BADGE}</label>
            <textarea
              rows={2}
              value={brief.audience.whyCustomersChooseUs}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  audience: { ...p.audience, whyCustomersChooseUs: e.target.value },
                }))
              }
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Primary Business Objective</label>
          <select
            value={brief.audience.primaryObjective}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                audience: { ...p.audience, primaryObjective: e.target.value },
              }))
            }
            className={INPUT_CLASS}
          >
            {BUSINESS_GOALS_OPTIONS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className={LABEL_CLASS}>Secondary Business Objectives {OPTIONAL_BADGE}</div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {BUSINESS_GOALS_OPTIONS.map((goal) => {
              const selected = brief.audience.secondaryObjectives.includes(goal);
              return (
                <button
                  key={goal}
                  type="button"
                  onClick={() => toggleGoal(goal)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-all ${
                    selected
                      ? "border-[#FFD36A] bg-[#D4AF37]/16 text-white"
                      : "border-white/10 bg-white/[0.02] text-[#B8C2D8] hover:border-[#D4AF37]/35"
                  }`}
                >
                  <Check
                    className={`h-3.5 w-3.5 shrink-0 ${
                      selected ? "text-[#FFD36A]" : "opacity-25"
                    }`}
                  />
                  <span>{goal}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 p-4">
          <label htmlFor="fd-mostImportantAction" className={LABEL_CLASS}>
            What is the single most important action you want visitors to take on your website?
          </label>
          <input
            id="fd-mostImportantAction"
            type="text"
            value={brief.audience.singleMostImportantAction}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                audience: { ...p.audience, singleMostImportantAction: e.target.value },
              }))
            }
            placeholder="e.g., Book a consultation, request an instant estimate, call our clinic"
            className={INPUT_CLASS}
          />
        </div>
      </div>
    );
  }

  // STEP 5 — Brand Identity & Asset Uploads
  if (step === 5) {
    const togglePersonality = (pName: string) => {
      onChangeBrief((p) => {
        const exists = p.branding.brandPersonalities.includes(pName);
        return {
          ...p,
          branding: {
            ...p.branding,
            brandPersonalities: exists
              ? p.branding.brandPersonalities.filter((x) => x !== pName)
              : [...p.branding.brandPersonalities, pName],
          },
        };
      });
    };

    return (
      <div className="space-y-5">
        {/* Logo & Brand Readiness Options */}
        <div>
          <div className={LABEL_CLASS}>Logo & Visual Identity Readiness</div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {[
              { id: "have_logo", label: "I already have a logo." },
              {
                id: "need_new_logo",
                label: "I need a new logo (quoted separately — not included free).",
              },
              { id: "no_guidelines", label: "I do not have brand guidelines." },
              {
                id: "recommend_identity",
                label: "I would like TeraNova to recommend a visual identity.",
              },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onChangeBrief((p) => ({
                    ...p,
                    branding: {
                      ...p.branding,
                      logoStatus: opt.id as DemoProjectBrief["branding"]["logoStatus"],
                    },
                  }))
                }
                className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium ${
                  brief.branding.logoStatus === opt.id
                    ? "border-[#FFD36A] bg-[#D4AF37]/18 text-white"
                    : "border-white/12 bg-white/[0.02] text-[#C8D1E3]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-[#94A3B8]">
            You can continue even without a logo, brand guidelines, or photography. Custom logo
            creation is an optional paid add-on and is not automatically included in the free demo.
          </p>
        </div>

        {/* Drag-and-Drop Asset Uploader */}
        <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#070C1B]/90 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-semibold text-[#F5F7FF]">
                Upload Brand Assets {OPTIONAL_BADGE}
              </div>
              <p className="text-[11px] text-[#94A3B8]">
                PNG, JPG, WebP, GIF, safe SVG (≤10MB), PDF/DOCX/PPTX (≤15MB), MP4/MOV/WebM
                (≤50MB). Stored in private encrypted storage.
              </p>
            </div>
            <select
              aria-label="Asset category"
              value={selectedAssetCategory}
              onChange={(e) => setSelectedAssetCategory(e.target.value as DemoAssetCategory)}
              className="rounded-xl border border-white/15 bg-[#05070D] px-3 py-2 text-xs text-[#F5F7FF]"
            >
              {(Object.keys(DEMO_ASSET_CATEGORY_LABELS) as DemoAssetCategory[])
                .filter((k) => k !== "feedback_screenshot")
                .map((cat) => (
                  <option key={cat} value={cat}>
                    {DEMO_ASSET_CATEGORY_LABELS[cat]}
                  </option>
                ))}
            </select>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#D8DEE8] cursor-pointer">
            <input
              type="checkbox"
              checked={brief.branding.assetOwnershipConfirmed}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  branding: { ...p.branding, assetOwnershipConfirmed: e.target.checked },
                }))
              }
              className="mt-0.5 h-4 w-4 accent-[#D4AF37]"
            />
            <span>
              I confirm that I own or hold permission to share these files with TeraNova Infotech
              for website concept creation.
            </span>
          </label>
          {fieldErrors["branding.assetOwnershipConfirmed"] && (
            <p className="text-xs text-rose-400">
              {fieldErrors["branding.assetOwnershipConfirmed"]}
            </p>
          )}

          {isHealthcare && (
            <label className="flex items-start gap-2.5 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-xs text-amber-100 cursor-pointer">
              <input
                type="checkbox"
                checked={brief.branding.healthcareNoPhiConfirmed}
                onChange={(e) =>
                  onChangeBrief((p) => ({
                    ...p,
                    branding: { ...p.branding, healthcareNoPhiConfirmed: e.target.checked },
                  }))
                }
                className="mt-0.5 h-4 w-4 accent-amber-400"
              />
              <span>
                <strong>Required for Healthcare:</strong> I confirm no identifiable patient
                records, patient photos without consent, or confidential clinical information are
                included in this submission.
              </span>
            </label>
          )}
          {fieldErrors["branding.healthcareNoPhiConfirmed"] && (
            <p className="text-xs text-rose-400">
              {fieldErrors["branding.healthcareNoPhiConfirmed"]}
            </p>
          )}

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files?.length) {
                void processFiles(e.dataTransfer.files);
              }
            }}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
              isDragging
                ? "border-[#FFD36A] bg-[#D4AF37]/15"
                : "border-white/20 bg-white/[0.02] hover:border-[#D4AF37]/50"
            }`}
          >
            <Upload className="h-7 w-7 text-[#FFD36A]" />
            <p className="mt-2 text-xs font-medium text-[#F5F7FF]">
              Drag & drop files here, or browse from your device
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) {
                  void processFiles(e.target.files);
                  e.target.value = "";
                }
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-4 py-1.5 text-xs font-semibold text-[#FFD36A] hover:bg-[#D4AF37]/25"
            >
              Choose Files
            </button>
          </div>

          {/* Active / Failed Queue with Retry */}
          {uploadsQueue.length > 0 && (
            <div className="space-y-2">
              {uploadsQueue.map((item) => (
                <div
                  key={item.tempId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/12 bg-black/40 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium text-[#F5F7FF]">{item.file.name}</div>
                    {item.error ? (
                      <div className="text-rose-400">{item.error}</div>
                    ) : (
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full bg-[#FFD36A] transition-all"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                  {item.error && (
                    <button
                      type="button"
                      onClick={() => void retryUpload(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/40 px-2.5 py-1 text-[11px] text-[#FFD36A]"
                    >
                      <RefreshCw className="h-3 w-3" /> Retry
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Uploaded Assets List */}
          {uploadedAssets.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2">
              {uploadedAssets.map((a) => (
                <div
                  key={a.assetId}
                  className="flex items-center justify-between gap-2 rounded-xl border border-emerald-400/25 bg-emerald-500/8 px-3 py-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    {a.mimeType.startsWith("image/") ? (
                      <ImageIcon className="h-4 w-4 shrink-0 text-[#FFD36A]" />
                    ) : (
                      <FileText className="h-4 w-4 shrink-0 text-[#FFD36A]" />
                    )}
                    <div className="min-w-0">
                      <div className="truncate font-medium text-[#F5F7FF]">
                        {a.originalFilename}
                      </div>
                      <div className="text-[10px] text-[#A4AEC4]">
                        {DEMO_ASSET_CATEGORY_LABELS[a.category]} · {(a.sizeBytes / 1024).toFixed(1)}{" "}
                        KB
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${a.originalFilename}`}
                    onClick={() => onRemoveAsset(a.assetId)}
                    className="rounded-lg p-1 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Brand Colours with Color Picker + Hex Inputs */}
        <div className="grid gap-4 sm:grid-cols-3">
          {(
            [
              ["primaryColor", "Primary Brand Colour"],
              ["secondaryColor", "Secondary Brand Colour"],
              ["accentColor", "Accent Colour"],
            ] as const
          ).map(([field, label]) => (
            <div key={field}>
              <label className={LABEL_CLASS}>{label}</label>
              <div className="flex items-center gap-2">
                <input
                  aria-label={`${label} picker`}
                  type="color"
                  value={brief.branding[field]}
                  onChange={(e) =>
                    onChangeBrief((p) => ({
                      ...p,
                      branding: { ...p.branding, [field]: e.target.value.toUpperCase() },
                    }))
                  }
                  className="h-10 w-12 cursor-pointer rounded-lg border border-white/20 bg-transparent"
                />
                <input
                  type="text"
                  value={brief.branding[field]}
                  onChange={(e) =>
                    onChangeBrief((p) => ({
                      ...p,
                      branding: { ...p.branding, [field]: e.target.value },
                    }))
                  }
                  placeholder="#D4AF37"
                  className={`${INPUT_CLASS} font-mono`}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Preferred Typography {OPTIONAL_BADGE}</label>
            <input
              type="text"
              value={brief.branding.preferredTypography}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  branding: { ...p.branding, preferredTypography: e.target.value },
                }))
              }
              placeholder="e.g., Playfair Display + Inter, clean geometric sans"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Brand Guidelines Notes {OPTIONAL_BADGE}</label>
            <input
              type="text"
              value={brief.branding.brandGuidelinesNotes}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  branding: { ...p.branding, brandGuidelinesNotes: e.target.value },
                }))
              }
              placeholder="Any tone-of-voice or visual do/don't rules"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <div className={LABEL_CLASS}>Brand Personality (select all that fit)</div>
          <div className="flex flex-wrap gap-2">
            {BRAND_PERSONALITY_OPTIONS.map((trait) => {
              const active = brief.branding.brandPersonalities.includes(trait);
              return (
                <button
                  key={trait}
                  type="button"
                  onClick={() => togglePersonality(trait)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? "border-[#FFD36A] bg-[#D4AF37]/20 text-[#FFD36A]"
                      : "border-white/15 bg-white/[0.03] text-[#C8D1E3] hover:border-[#D4AF37]/40"
                  }`}
                >
                  {trait}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // STEP 6 — Website Design Expectations
  const toggleStyle = (styleId: string) => {
    onChangeBrief((p) => {
      const exists = p.design.preferredStyles.includes(styleId);
      return {
        ...p,
        design: {
          ...p.design,
          preferredStyles: exists
            ? p.design.preferredStyles.filter((s) => s !== styleId)
            : [...p.design.preferredStyles, styleId],
        },
      };
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <div className={LABEL_CLASS}>
          Select Your Preferred Visual Design Styles (choose one or more)
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DESIGN_STYLE_CARDS.map((card) => {
            const active = brief.design.preferredStyles.includes(card.id);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => toggleStyle(card.id)}
                className={`group rounded-2xl border p-3 text-left transition-all ${
                  active
                    ? "border-[#FFD36A] bg-[#D4AF37]/15 shadow-[0_0_24px_-8px_rgba(212,175,55,0.6)]"
                    : "border-white/12 bg-[#070D1D]/80 hover:border-[#D4AF37]/40"
                }`}
              >
                {/* Representative mini visual preview bar */}
                <div
                  className="mb-2.5 flex h-12 items-end justify-between rounded-xl p-2 border border-white/10"
                  style={{
                    background: `linear-gradient(135deg, ${card.palette[0]} 0%, ${card.palette[0]} 65%, ${card.palette[1]} 100%)`,
                  }}
                >
                  <div className="flex gap-1">
                    {card.palette.map((hex) => (
                      <span
                        key={hex}
                        className="h-3 w-3 rounded-full border border-white/25"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  {active && (
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FFD36A] text-[#05070D]">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <div className="text-xs font-semibold text-[#F5F7FF]">{card.label}</div>
                <div className="mt-0.5 text-[11px] leading-snug text-[#9FAAC0]">
                  {card.tagline}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={LABEL_CLASS}>Colour Mode Preference</label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ["light", "Light Mode"],
                ["dark", "Dark Mode"],
                ["both", "Both / Toggle"],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() =>
                  onChangeBrief((p) => ({
                    ...p,
                    design: { ...p.design, colorMode: mode },
                  }))
                }
                className={`rounded-xl border py-2 text-xs font-semibold ${
                  brief.design.colorMode === mode
                    ? "border-[#FFD36A] bg-[#D4AF37]/20 text-white"
                    : "border-white/12 bg-white/[0.03] text-[#C8D1E3]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Animation Preference</label>
          <select
            value={brief.design.animationPreference}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                design: { ...p.design, animationPreference: e.target.value },
              }))
            }
            className={INPUT_CLASS}
          >
            {ANIMATION_PREFERENCE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={LABEL_CLASS}>Preferred Website Theme / Atmosphere {OPTIONAL_BADGE}</label>
          <input
            type="text"
            value={brief.design.preferredTheme}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                design: { ...p.design, preferredTheme: e.target.value },
              }))
            }
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label className={LABEL_CLASS}>Preferred Layout Style {OPTIONAL_BADGE}</label>
          <input
            type="text"
            value={brief.design.preferredLayout}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                design: { ...p.design, preferredLayout: e.target.value },
              }))
            }
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label className={LABEL_CLASS}>Photography Direction {OPTIONAL_BADGE}</label>
          <input
            type="text"
            value={brief.design.photographyPreference}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                design: { ...p.design, photographyPreference: e.target.value },
              }))
            }
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label className={LABEL_CLASS}>Mobile Experience Expectations {OPTIONAL_BADGE}</label>
          <input
            type="text"
            value={brief.design.mobileExpectations}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                design: { ...p.design, mobileExpectations: e.target.value },
              }))
            }
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div>
        <label htmlFor="fd-lookFeel" className={LABEL_CLASS}>
          Describe how you imagine your new website should look and feel. {OPTIONAL_BADGE}
        </label>
        <textarea
          id="fd-lookFeel"
          rows={4}
          value={brief.design.lookAndFeelDescription}
          onChange={(e) =>
            onChangeBrief((p) => ({
              ...p,
              design: { ...p.design, lookAndFeelDescription: e.target.value },
            }))
          }
          placeholder='Example: "When visitors land on our homepage, I want them to immediately feel trust and luxury — bold headline, crisp service cards, subtle golden motion, and a frictionless consultation button."'
          className={INPUT_CLASS}
        />
        <p className="mt-1.5 text-[11px] text-[#94A3B8]">
          Note: Advanced custom 3D scenes, bespoke motion choreography, and production integrations
          in the final build depend on the agreed package and written quotation scope.
        </p>
      </div>
    </div>
  );
}
