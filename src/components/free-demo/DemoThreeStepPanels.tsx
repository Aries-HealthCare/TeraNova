"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  FileText,
  Image as ImageIcon,
  Layers,
  Lock,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import {
  WEBSITE_PAGE_CATALOG,
  type DemoSelectablePackageId,
  type PackageCapabilityFeatureId,
  type WebsitePageTypeId,
} from "@/config/package-capabilities";
import {
  BUSINESS_GOALS_OPTIONS,
  DEMO_INDUSTRIES,
  type DemoAssetCategory,
  type DemoIndustryId,
  type DemoPackageChoiceId,
  type DemoProjectBrief,
  type DemoUploadedAssetSummary,
} from "@/lib/demo-types";
import {
  getAuthoritativeDemoPackageSnapshot,
  isHealthcareIndustry,
} from "@/lib/demo-validation";
import { usePricing } from "@/components/pricing/PricingProvider";

const INPUT_CLASS =
  "w-full rounded-xl border border-white/15 bg-[#05070D]/85 px-3.5 py-2.5 text-sm text-[#F5F7FF] placeholder:text-[#7F8BA3] focus:border-[#FFD36A] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30";
const LABEL_CLASS = "block text-xs font-semibold tracking-wide text-[#E5EBF7] mb-1.5";
const OPTIONAL_BADGE = (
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
}

interface ThreeStepPanelsProps {
  step: 1 | 2 | 3;
  brief: DemoProjectBrief;
  fieldErrors: Record<string, string>;
  uploadedAssets: DemoUploadedAssetSummary[];
  onChangeBrief: (updater: (prev: DemoProjectBrief) => DemoProjectBrief) => void;
  onSelectPackage: (pkgId: DemoPackageChoiceId) => void;
  onUploadFile: (
    file: File,
    category: DemoAssetCategory
  ) => Promise<{ ok: true; asset: DemoUploadedAssetSummary } | { ok: false; error: string }>;
  onRemoveAsset: (assetId: string) => void;
}

function detectUpgradeSignal(
  packageId: DemoSelectablePackageId,
  text: string
): { targetId: PackageCapabilityTier; targetName: string; reason: string } | null {
  const lower = text.toLowerCase();
  if (!lower.trim()) return null;

  const needsTransformation =
    /\b(ecommerce|e-commerce|online store|shop|cart|checkout|dashboard|portal|login|ai chatbot|ai|automation|erp|3d|webgl|custom software|saas)\b/.test(
      lower
    );
  const needsAccelerator =
    /\b(booking|appointment|calendar|blog|cms|crm|hubspot|calculator|quotation|quote|portfolio|6 pages|8 pages|10 pages)\b/.test(
      lower
    );

  if (needsTransformation && packageId !== "digital-transformation") {
    return {
      targetId: "digital-transformation",
      targetName: "Digital Transformation",
      reason:
        "Features like e-commerce checkout, authenticated portals, AI automation, ERP APIs, or interactive 3D are scoped under Digital Transformation.",
    };
  }
  if (
    needsAccelerator &&
    (packageId === "business-launch" || packageId === "not-sure")
  ) {
    return {
      targetId: "business-accelerator",
      targetName: "Business Accelerator",
      reason:
        "Booking flows, CRM webhooks, dynamic blog/portfolio, and up to 10 pages are built directly into Business Accelerator.",
    };
  }
  return null;
}

type PackageCapabilityTier = "business-launch" | "business-accelerator" | "digital-transformation";

export function DemoThreeStepPanels({
  step,
  brief,
  fieldErrors,
  uploadedAssets,
  onChangeBrief,
  onSelectPackage,
  onUploadFile,
  onRemoveAsset,
}: ThreeStepPanelsProps) {
  const { pricing: activePricing } = usePricing();
  const snapshot = getAuthoritativeDemoPackageSnapshot(
    activePricing.isoCode,
    brief.selectedPackageId
  );

  const [customPageInput, setCustomPageInput] = useState("");
  const [uploadCategory, setUploadCategory] = useState<DemoAssetCategory>("company_logo");
  const [uploadsQueue, setUploadsQueue] = useState<UploadingFileState[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isHealthcare = isHealthcareIndustry(brief.company.industry);
  const reqs = brief.packageRequirements;
  const maxPages = snapshot.maxIncludedPages;
  const includedCount = reqs.includedPages.length;
  const remainingPages =
    maxPages !== null ? Math.max(0, maxPages - includedCount) : null;
  const atLimit = maxPages !== null && includedCount >= maxPages;

  // =========================================================================
  // STEP 1 — YOUR BUSINESS
  // =========================================================================
  if (step === 1) {
    return (
      <div data-testid="wizard-step-1" className="space-y-5">
        <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#05070D]/75 px-4 py-3 text-xs text-[#D8DEE8]">
          Selected package{" "}
          <strong className="text-[#FFD36A]">{snapshot.packageName}</strong> (
          <strong className="text-white">{snapshot.formattedStartingPrice}</strong> ·{" "}
          {snapshot.countryName}) is retained automatically alongside your country and currency.
        </div>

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
              <p className="mt-1 text-xs text-rose-400">{fieldErrors["company.companyName"]}</p>
            )}
          </div>

          <div>
            <label htmlFor="fd-email" className={LABEL_CLASS}>
              Business Email <span className="text-[#FFD36A]">*</span>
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
              Phone / WhatsApp {OPTIONAL_BADGE}
            </label>
            <div className="flex gap-2">
              <input
                aria-label="Dial code"
                type="text"
                value={brief.contact.phoneDialCode}
                onChange={(e) =>
                  onChangeBrief((p) => ({
                    ...p,
                    contact: { ...p.contact, phoneDialCode: e.target.value },
                  }))
                }
                placeholder="+44"
                className={`${INPUT_CLASS} w-20 shrink-0`}
              />
              <input
                id="fd-phone"
                type="tel"
                value={brief.contact.phoneNumber}
                onChange={(e) =>
                  onChangeBrief((p) => ({
                    ...p,
                    contact: {
                      ...p.contact,
                      phoneNumber: e.target.value,
                      whatsappNumber: e.target.value,
                    },
                  }))
                }
                placeholder="Phone or WhatsApp number"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label htmlFor="fd-industry" className={LABEL_CLASS}>
              Industry <span className="text-[#FFD36A]">*</span>
            </label>
            <select
              id="fd-industry"
              value={brief.company.industry}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, industry: e.target.value as DemoIndustryId },
                }))
              }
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
            <label htmlFor="fd-existingUrl" className={LABEL_CLASS}>
              Existing Website {OPTIONAL_BADGE}
            </label>
            <input
              id="fd-existingUrl"
              type="url"
              value={brief.company.existingWebsiteUrl}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, existingWebsiteUrl: e.target.value },
                  technical: {
                    ...p.technical,
                    hasExistingWebsite: Boolean(e.target.value.trim()),
                  },
                }))
              }
              placeholder="https://yourcurrentwebsite.com"
              className={INPUT_CLASS}
            />
            {fieldErrors["company.existingWebsiteUrl"] && (
              <p className="mt-1 text-xs text-rose-400">
                {fieldErrors["company.existingWebsiteUrl"]}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="fd-desc" className={LABEL_CLASS}>
              Short Company Description, Products & Services <span className="text-[#FFD36A]">*</span>
            </label>
            <textarea
              id="fd-desc"
              rows={3}
              value={brief.company.description}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  company: { ...p.company, description: e.target.value },
                }))
              }
              placeholder="Briefly describe what your business does, your primary products or services, and your ideal customer..."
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

        {isHealthcare && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-3.5 text-xs text-amber-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <span>
              <strong>Healthcare Privacy Safeguard:</strong> Please never submit identifiable patient
              records or clinical health information (PHI) anywhere in this brief or uploads.
            </span>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // STEP 2 — DYNAMIC PACKAGE-SPECIFIC WEBSITE REQUIREMENTS
  // =========================================================================
  if (step === 2) {
    const togglePageType = (pageId: WebsitePageTypeId, label: string) => {
      if (pageId === "home") return; // Home is mandatory & always included in count

      const inIncluded = reqs.includedPages.some(
        (p) => p.pageId === pageId && !p.customName
      );
      const inAdditional = reqs.additionalPages.some(
        (p) => p.pageId === pageId && !p.customName
      );

      if (inIncluded) {
        onChangeBrief((p) => ({
          ...p,
          packageRequirements: {
            ...p.packageRequirements,
            includedPages: p.packageRequirements.includedPages.filter(
              (item) => !(item.pageId === pageId && !item.customName)
            ),
          },
        }));
        return;
      }

      if (inAdditional) {
        onChangeBrief((p) => ({
          ...p,
          packageRequirements: {
            ...p.packageRequirements,
            additionalPages: p.packageRequirements.additionalPages.filter(
              (item) => !(item.pageId === pageId && !item.customName)
            ),
          },
        }));
        return;
      }

      // Adding new page: check remaining allowance strictly
      const hasRoom = maxPages === null || reqs.includedPages.length < maxPages;
      if (hasRoom) {
        onChangeBrief((p) => ({
          ...p,
          packageRequirements: {
            ...p.packageRequirements,
            includedPages: [...p.packageRequirements.includedPages, { pageId, label }],
          },
        }));
      } else {
        onChangeBrief((p) => ({
          ...p,
          packageRequirements: {
            ...p.packageRequirements,
            additionalPages: [
              ...p.packageRequirements.additionalPages,
              {
                pageId,
                label,
                classification: "optional_paid_addon",
                reason: `Beyond the ${maxPages}-page inclusion in ${snapshot.packageName}`,
              },
            ],
          },
        }));
      }
    };

    const handleAddCustomPage = () => {
      const cleanName = customPageInput.trim();
      if (!cleanName) return;

      const duplicate =
        reqs.includedPages.some(
          (p) => (p.customName || p.label).toLowerCase() === cleanName.toLowerCase()
        ) ||
        reqs.additionalPages.some(
          (p) => (p.customName || p.label).toLowerCase() === cleanName.toLowerCase()
        );
      if (duplicate) {
        setCustomPageInput("");
        return;
      }

      const hasRoom = maxPages === null || reqs.includedPages.length < maxPages;
      if (hasRoom) {
        onChangeBrief((p) => ({
          ...p,
          packageRequirements: {
            ...p.packageRequirements,
            includedPages: [
              ...p.packageRequirements.includedPages,
              { pageId: "custom", label: "Custom Page", customName: cleanName },
            ],
          },
        }));
      } else {
        onChangeBrief((p) => ({
          ...p,
          packageRequirements: {
            ...p.packageRequirements,
            additionalPages: [
              ...p.packageRequirements.additionalPages,
              {
                pageId: "custom",
                label: "Custom Page",
                customName: cleanName,
                classification: "optional_paid_addon",
                reason: `Additional custom page beyond ${maxPages}-page ${snapshot.packageName} allowance`,
              },
            ],
          },
        }));
      }
      setCustomPageInput("");
    };

    const toggleIncludedFeature = (fid: PackageCapabilityFeatureId) => {
      const exists = reqs.includedFunctionality.includes(fid);
      onChangeBrief((p) => ({
        ...p,
        packageRequirements: {
          ...p.packageRequirements,
          includedFunctionality: exists
            ? p.packageRequirements.includedFunctionality.filter((x) => x !== fid)
            : [...p.packageRequirements.includedFunctionality, fid],
        },
      }));
    };

    const upgradeSignal = detectUpgradeSignal(
      brief.selectedPackageId,
      reqs.additionalFunctionalityRequest
    );
    const upgradeTarget = snapshot.upgradeRecommendation;
    const extraPageAddOn = snapshot.availableAddOns.find(
      (a) => a.pricingKey === "extraPageRate"
    );

    return (
      <div data-testid="wizard-step-2" className="space-y-6">
        {/* Dynamic Package Header Banner */}
        <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#050814]/90 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#FFD36A] uppercase">
                Package-Specific Requirements
              </span>
              <h3 className="mt-0.5 font-display text-lg font-bold text-[#F5F7FF]">
                {snapshot.packageName} — {snapshot.maxPagesLabel}
              </h3>
            </div>
            <div className="text-right">
              <div className="font-mono text-lg font-bold text-[#FFD36A]">
                {snapshot.formattedStartingPrice}
              </div>
              <div className="text-[11px] text-[#94A3B8]">
                {snapshot.requiresCustomQuotationDisclosure
                  ? "Starting scope — final price per approved quotation"
                  : "Fixed base package architecture"}
              </div>
            </div>
          </div>

          {snapshot.packageId === "digital-transformation" && (
            <p className="mt-2.5 rounded-xl border border-[#00D9FF]/30 bg-[#00D9FF]/8 px-3 py-2 text-xs text-[#D8DEE8]">
              <strong className="text-[#00D9FF]">Digital Transformation Notice:</strong> Flexible
              architecture — final pricing depends on the approved written scope for custom
              pages, 3D/WebGL scenes, portals, e-commerce, AI workflows, and integrations.
            </p>
          )}
        </div>

        {/* Intelligent Website Page Selection + Real-Time Counter */}
        <div className="space-y-3 rounded-2xl border border-white/12 bg-[#070D1D]/85 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F7FF]">
                <Layers className="h-4 w-4 text-[#FFD36A]" />
                Required Website Pages (Not Homepage Sections)
              </div>
              <p className="mt-0.5 text-xs text-[#9FAAC0]">
                The Home page is automatically included and counted toward your page allowance.
              </p>
            </div>

            {/* Real-Time Page Counter */}
            <div
              data-testid="realtime-page-counter"
              className="rounded-xl border border-[#D4AF37]/35 bg-[#05070D] px-3.5 py-2 text-right font-mono text-xs"
            >
              {maxPages !== null ? (
                <>
                  <div className="font-bold text-[#FFD36A]">
                    Selected pages: {includedCount} of {maxPages}
                  </div>
                  <div className="text-[11px] text-[#C8D1E3]">
                    Remaining pages: {remainingPages}
                  </div>
                </>
              ) : (
                <>
                  <div className="font-bold text-[#FFD36A]">
                    Selected pages: {includedCount} (Flexible Architecture)
                  </div>
                  <div className="text-[11px] text-[#C8D1E3]">Unlimited / scoped per brief</div>
                </>
              )}
            </div>
          </div>

          {/* Compatible Page Type Checkboxes */}
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {WEBSITE_PAGE_CATALOG.filter(
              (p) =>
                p.id !== "custom" &&
                snapshot.supportedPageTypes.some((sp) => sp.id === p.id)
            ).map((page) => {
              const isHome = page.id === "home";
              const isIncluded = reqs.includedPages.some(
                (sel) => sel.pageId === page.id && !sel.customName
              );
              const isAdditional = reqs.additionalPages.some(
                (sel) => sel.pageId === page.id && !sel.customName
              );

              return (
                <button
                  key={page.id}
                  type="button"
                  data-testid={`page-option-${page.id}`}
                  onClick={() => togglePageType(page.id, page.label)}
                  disabled={isHome}
                  className={`flex flex-col justify-between rounded-xl border p-3 text-left transition-all ${
                    isHome
                      ? "border-emerald-400/45 bg-emerald-500/12 cursor-default"
                      : isIncluded
                        ? "border-[#FFD36A] bg-[#D4AF37]/16"
                        : isAdditional
                          ? "border-amber-400/50 bg-amber-500/12"
                          : "border-white/10 bg-white/[0.02] hover:border-[#D4AF37]/40"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#F5F7FF]">{page.label}</span>
                    {isHome ? (
                      <span className="rounded bg-emerald-500/25 px-1.5 py-0.5 font-mono text-[10px] text-emerald-200">
                        Included (1)
                      </span>
                    ) : isIncluded ? (
                      <Check className="h-3.5 w-3.5 text-[#FFD36A]" />
                    ) : isAdditional ? (
                      <span className="rounded bg-amber-500/25 px-1.5 py-0.5 font-mono text-[10px] text-amber-200">
                        + Add-on
                      </span>
                    ) : atLimit ? (
                      <span className="font-mono text-[10px] text-amber-200/80">+ Extra</span>
                    ) : null}
                  </div>
                  <span className="mt-1 text-[11px] leading-snug text-[#9FAAC0]">
                    {page.description}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Add Custom Named Page */}
          <div className="flex flex-wrap gap-2 pt-1">
            <input
              type="text"
              data-testid="custom-page-input"
              value={customPageInput}
              onChange={(e) => setCustomPageInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCustomPage();
                }
              }}
              placeholder={
                atLimit
                  ? "Add additional custom page name (recorded separately as optional add-on)..."
                  : "Add a custom page name (e.g., Case Studies, Locations, Treatments)..."
              }
              className={`${INPUT_CLASS} min-w-0 flex-1`}
            />
            <button
              type="button"
              data-testid="add-custom-page-btn"
              onClick={handleAddCustomPage}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-4 py-2.5 text-xs font-semibold text-[#FFD36A] hover:bg-[#D4AF37]/25"
            >
              <Plus className="h-3.5 w-3.5" /> Add Custom Page
            </button>
          </div>

          {/* Render custom included pages with delete button */}
          {reqs.includedPages.some((p) => Boolean(p.customName)) && (
            <div className="flex flex-wrap gap-2">
              {reqs.includedPages
                .filter((p) => Boolean(p.customName))
                .map((cp) => (
                  <span
                    key={`inc-${cp.customName}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD36A]/45 bg-[#D4AF37]/15 px-3 py-1 text-xs text-[#F5F7FF]"
                  >
                    Custom: {cp.customName}
                    <button
                      type="button"
                      aria-label={`Remove ${cp.customName}`}
                      onClick={() =>
                        onChangeBrief((p) => ({
                          ...p,
                          packageRequirements: {
                            ...p.packageRequirements,
                            includedPages: p.packageRequirements.includedPages.filter(
                              (x) => x.customName !== cp.customName
                            ),
                          },
                        }))
                      }
                      className="text-rose-300 hover:text-white"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                ))}
            </div>
          )}

          {/* Additional / Beyond-Limit Pages Section + Non-Intrusive Upgrade Suggestion */}
          {reqs.additionalPages.length > 0 && (
            <div
              data-testid="additional-pages-box"
              className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-3.5 space-y-2 text-xs"
            >
              <div className="font-semibold text-amber-200">
                Additional Pages Recorded Separately ({reqs.additionalPages.length}) — Not Included
                in {snapshot.packageName}
              </div>
              <p className="text-[11px] text-amber-100/85">
                You will not be auto-charged or upgraded. Additional pages{" "}
                {extraPageAddOn
                  ? `(approx. ${extraPageAddOn.formattedPrice}/page) `
                  : ""}
                may require an optional add-on or a revised quotation.
              </p>
              <div className="flex flex-wrap gap-2">
                {reqs.additionalPages.map((ap, i) => (
                  <span
                    key={`${ap.pageId}-${ap.customName || ap.label}-${i}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-black/30 px-3 py-1 text-[11px] text-amber-100"
                  >
                    {ap.customName ? `Custom: ${ap.customName}` : ap.label} ·{" "}
                    <span className="text-amber-300 uppercase">{ap.classification.replace(/_/g, " ")}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeBrief((p) => ({
                          ...p,
                          packageRequirements: {
                            ...p.packageRequirements,
                            additionalPages: p.packageRequirements.additionalPages.filter(
                              (_, idx) => idx !== i
                            ),
                          },
                        }))
                      }
                      className="text-rose-300 hover:text-white"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {atLimit && upgradeTarget && (
            <div
              data-testid="page-limit-upgrade-banner"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 p-3.5 text-xs"
            >
              <div className="text-[#E5EBF7]">
                <strong className="text-[#FFD36A]">
                  Reached {maxPages}-page {snapshot.packageName} allowance.
                </strong>{" "}
                Extra pages can still be added above as optional add-ons, or you can switch to{" "}
                <strong>{upgradeTarget.targetPackageName}</strong>.
              </div>
              <button
                type="button"
                onClick={() => onSelectPackage(upgradeTarget.targetPackageId)}
                className="inline-flex items-center gap-1 rounded-full border border-[#FFD36A]/60 bg-[#05070D] px-3.5 py-1.5 font-semibold text-[#FFD36A] hover:bg-[#D4AF37]/20"
              >
                Switch to {upgradeTarget.targetPackageName}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Package-Included Functionality ONLY */}
        <div className="space-y-3 rounded-2xl border border-white/12 bg-[#070D1D]/85 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-semibold text-[#F5F7FF]">
                Package-Included Functionality
              </div>
              <p className="text-xs text-[#9FAAC0]">
                Only capabilities genuinely supported in <strong>{snapshot.packageName}</strong>{" "}
                are selectable as included features.
              </p>
            </div>
            <span className="rounded-full border border-emerald-400/35 bg-emerald-500/12 px-3 py-1 font-mono text-[10px] font-semibold text-emerald-200 uppercase">
              {snapshot.packageId === "digital-transformation"
                ? "Scoped in Digital Transformation"
                : "Included in your package"}
            </span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {snapshot.includedFeatures.map((feat) => {
              const active = reqs.includedFunctionality.includes(feat.id);
              return (
                <button
                  key={feat.id}
                  type="button"
                  data-testid={`feature-option-${feat.id}`}
                  onClick={() => toggleIncludedFeature(feat.id)}
                  className={`flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition-all ${
                    active
                      ? "border-[#FFD36A] bg-[#D4AF37]/15"
                      : "border-white/10 bg-white/[0.02] hover:border-[#D4AF37]/35"
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold text-[#F5F7FF]">{feat.label}</div>
                    <div className="mt-0.5 text-[11px] text-[#9FAAC0]">{feat.description}</div>
                    <div className="mt-1 font-mono text-[10px] text-emerald-300">
                      {feat.inclusionType === "scoped_in_starting_plus"
                        ? "Scoped · Final quote per approved spec"
                        : "Included in your package"}
                    </div>
                  </div>
                  <Check
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      active ? "text-[#FFD36A]" : "opacity-25"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Digital Transformation Custom Software & Integrations Prompt */}
        {snapshot.packageId === "digital-transformation" && (
          <div className="rounded-2xl border border-[#00D9FF]/35 bg-[#060E1F] p-4 space-y-2">
            <label htmlFor="fd-customSoftware" className={LABEL_CLASS}>
              Custom Software, 3D/WebGL & Third-Party Integration Requirements {OPTIONAL_BADGE}
            </label>
            <textarea
              id="fd-customSoftware"
              rows={3}
              value={reqs.customSoftwareAndIntegrations}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  packageRequirements: {
                    ...p.packageRequirements,
                    customSoftwareAndIntegrations: e.target.value,
                  },
                }))
              }
              placeholder="Describe portals, user roles, e-commerce checkout rules, ERP/CRM APIs, AI triage, or interactive 3D experiences..."
              className={INPUT_CLASS}
            />
          </div>
        )}

        {/* Primary Website Objective + Compact Optional Additional Functionality Field (Section 8) */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="fd-objective" className={LABEL_CLASS}>
              Primary Website Objective
            </label>
            <select
              id="fd-objective"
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
            <label htmlFor="fd-ctaAction" className={LABEL_CLASS}>
              Single Most Important Visitor Action {OPTIONAL_BADGE}
            </label>
            <input
              id="fd-ctaAction"
              type="text"
              value={brief.audience.singleMostImportantAction}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  audience: { ...p.audience, singleMostImportantAction: e.target.value },
                }))
              }
              placeholder="e.g., Book consultation, Request quote, Call clinic"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        {/* Section 8 Compact Field: Additional Functionality Beyond Selected Package */}
        <div className="rounded-2xl border border-white/15 bg-[#060B18] p-4 space-y-3">
          <div>
            <label htmlFor="fd-extraFunc" className={LABEL_CLASS}>
              Do you need any additional functionality beyond your selected package?{" "}
              {OPTIONAL_BADGE}
            </label>
            <p className="mb-2 text-[11px] text-[#9FAAC0]">
              Any request entered here is recorded separately as an Optional Paid Add-on, Package
              Upgrade, or Custom Quotation item — never misrepresented as free.
            </p>
            <textarea
              id="fd-extraFunc"
              data-testid="additional-functionality-input"
              rows={2}
              value={reqs.additionalFunctionalityRequest}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  packageRequirements: {
                    ...p.packageRequirements,
                    additionalFunctionalityRequest: e.target.value,
                  },
                }))
              }
              placeholder="e.g., Online store checkout, patient portal login, AI chatbot, ERP sync..."
              className={INPUT_CLASS}
            />
          </div>

          {/* Transparent Paid Add-On / Upgrade Tags */}
          {snapshot.availableAddOns.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {snapshot.availableAddOns.map((addon) => (
                <span
                  key={addon.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-3 py-1 text-[11px] text-[#D8DEE8]"
                >
                  <span className="font-mono text-[10px] text-[#FFD36A] uppercase">
                    {addon.type === "optional_paid_addon"
                      ? `Paid Add-on (${addon.formattedPrice})`
                      : addon.type === "requires_upgrade"
                        ? "Requires Upgrade"
                        : "Custom Quote"}
                  </span>
                  <span>· {addon.label}</span>
                </span>
              ))}
            </div>
          )}

          {upgradeSignal && (
            <div
              data-testid="smart-upgrade-recommendation"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/12 p-3 text-xs"
            >
              <div className="text-[#F5F7FF]">
                <strong className="text-[#FFD36A]">
                  Recommended Package: {upgradeSignal.targetName}.
                </strong>{" "}
                {upgradeSignal.reason}
              </div>
              <button
                type="button"
                onClick={() => onSelectPackage(upgradeSignal.targetId)}
                className="inline-flex items-center gap-1 rounded-full border border-[#FFD36A] bg-[#05070D] px-3.5 py-1.5 font-semibold text-[#FFD36A]"
              >
                Switch to {upgradeSignal.targetName}
              </button>
            </div>
          )}

          {reqs.additionalRequestedFeatures.length > 0 && (
            <div className="space-y-1.5 rounded-xl border border-amber-400/30 bg-amber-500/8 p-3 text-xs text-amber-100">
              <div className="font-semibold text-amber-200">
                Preserved Out-of-Package Feature Requests:
              </div>
              {reqs.additionalRequestedFeatures.map((af) => (
                <div key={af.featureId} className="text-[11px]">
                  • <strong>{af.label}</strong> ({af.classification.replace(/_/g, " ")}) —{" "}
                  {af.reason}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // STEP 3 — DESIGN & BRANDING (Filtered strictly by selected package!)
  // =========================================================================
  async function runUploadAttempt(
    tempId: string,
    file: File,
    category: DemoAssetCategory
  ) {
    const res = await onUploadFile(file, category);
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

  async function processFiles(files: FileList | File[]) {
    for (const file of Array.from(files)) {
      const tempId = `up-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setUploadsQueue((prev) => [
        ...prev,
        { tempId, file, category: uploadCategory, progress: 40 },
      ]);
      await runUploadAttempt(tempId, file, uploadCategory);
    }
  }

  async function retryUploadItem(item: UploadingFileState) {
    setUploadsQueue((prev) =>
      prev.map((entry) =>
        entry.tempId === item.tempId ? { ...entry, progress: 40, error: undefined } : entry
      )
    );
    await runUploadAttempt(item.tempId, item.file, item.category);
  }

  const refUrl = brief.references.referenceSites[0]?.url || "";

  return (
    <div data-testid="wizard-step-3" className="space-y-6">
      {/* Package-Supported Design Styles + Let TeraNova Recommend */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className={LABEL_CLASS.replace(" mb-1.5", "")}>
            Preferred Design Style ({snapshot.packageName})
          </div>
          <span className="font-mono text-[10px] text-[#FFD36A] uppercase">
            {snapshot.supportedDesignStyles.length} package-compatible options
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {snapshot.supportedDesignStyles.map((card) => {
            const active = brief.design.preferredStyles.includes(card.id);
            return (
              <button
                key={card.id}
                type="button"
                data-testid={`design-style-${card.id}`}
                onClick={() =>
                  onChangeBrief((p) => ({
                    ...p,
                    design: {
                      ...p.design,
                      preferredStyles: active
                        ? p.design.preferredStyles.filter((x) => x !== card.id)
                        : [...p.design.preferredStyles.filter((x) => x !== "recommend"), card.id],
                    },
                  }))
                }
                className={`rounded-2xl border p-3 text-left transition-all ${
                  active
                    ? "border-[#FFD36A] bg-[#D4AF37]/16 shadow-[0_0_20px_-8px_rgba(212,175,55,0.65)]"
                    : "border-white/12 bg-[#070D1D]/85 hover:border-[#D4AF37]/40"
                }`}
              >
                <div
                  className="mb-2 flex h-10 items-center justify-between rounded-xl border border-white/10 px-2.5"
                  style={{
                    background: `linear-gradient(135deg, ${card.palette[0]} 0%, ${card.palette[0]} 65%, ${card.palette[1]} 100%)`,
                  }}
                >
                  <div className="flex gap-1">
                    {card.palette.map((hex) => (
                      <span
                        key={hex}
                        className="h-2.5 w-2.5 rounded-full border border-white/25"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  {card.isRecommendation ? (
                    <Sparkles className="h-3.5 w-3.5 text-[#FFD36A]" />
                  ) : active ? (
                    <Check className="h-3.5 w-3.5 text-[#FFD36A]" />
                  ) : null}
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

      {/* Supported Animation Level + Brand Colours */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="fd-animLevel" className={LABEL_CLASS}>
            Supported Animation Level ({snapshot.packageName})
          </label>
          <select
            id="fd-animLevel"
            value={brief.design.animationPreference}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                design: { ...p.design, animationPreference: e.target.value },
              }))
            }
            className={INPUT_CLASS}
          >
            {snapshot.supportedAnimationLevels.map((anim) => (
              <option key={anim} value={anim}>
                {anim}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="fd-refWebsite" className={LABEL_CLASS}>
            Reference Website {OPTIONAL_BADGE}
          </label>
          <input
            id="fd-refWebsite"
            type="url"
            value={refUrl}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                references: {
                  ...p.references,
                  referenceSites: e.target.value
                    ? [
                        {
                          id: "ref-1",
                          url: e.target.value,
                          likes: "",
                          dislikes: "",
                          preferredSections: "",
                          preferredAnimations: "",
                          preferredColors: "",
                          preferredFunctionality: "",
                        },
                      ]
                    : [],
                },
              }))
            }
            placeholder="https://siteyouadmire.com"
            className={INPUT_CLASS}
          />
          {fieldErrors["references.referenceSites"] && (
            <p className="mt-1 text-xs text-rose-400">
              {fieldErrors["references.referenceSites"]}
            </p>
          )}
        </div>
      </div>

      {/* Optional Brand Colours */}
      <div className="grid gap-4 sm:grid-cols-3">
        {(
          [
            ["primaryColor", "Primary Colour"],
            ["secondaryColor", "Secondary Colour"],
            ["accentColor", "Accent Colour"],
          ] as const
        ).map(([field, label]) => (
          <div key={field}>
            <label className={LABEL_CLASS}>
              {label} {OPTIONAL_BADGE}
            </label>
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
                className="h-10 w-11 cursor-pointer rounded-lg border border-white/20 bg-transparent"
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
                className={`${INPUT_CLASS} font-mono`}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Optional Logo & Company/Product Image Uploader */}
      <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#070C1B]/90 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-semibold text-[#F5F7FF]">
              Company Logo & Company / Product Images {OPTIONAL_BADGE}
            </div>
            <p className="text-[11px] text-[#94A3B8]">
              PNG, JPG, WebP, GIF, safe SVG, PDF (≤10MB images / ≤15MB PDF). Stored privately.
            </p>
          </div>
          <select
            aria-label="Upload type"
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value as DemoAssetCategory)}
            className="rounded-xl border border-white/15 bg-[#05070D] px-3 py-2 text-xs text-white"
          >
            <option value="company_logo">Company Logo</option>
            <option value="company_photo">Company Image</option>
            <option value="product_photo">Product / Service Image</option>
            <option value="brand_guidelines">Brand Guidelines PDF</option>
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
            I confirm I hold permission to share any uploaded logo or brand images with TeraNova.
          </span>
        </label>
        {fieldErrors["branding.assetOwnershipConfirmed"] && (
          <p className="text-xs text-rose-400">
            {fieldErrors["branding.assetOwnershipConfirmed"]}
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
            if (e.dataTransfer.files?.length) void processFiles(e.dataTransfer.files);
          }}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition-all ${
            isDragging
              ? "border-[#FFD36A] bg-[#D4AF37]/15"
              : "border-white/20 bg-white/[0.02] hover:border-[#D4AF37]/45"
          }`}
        >
          <Upload className="h-6 w-6 text-[#FFD36A]" />
          <p className="mt-1.5 text-xs text-[#E5EBF7]">
            Drag & drop logo or product images, or browse files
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
            className="mt-2.5 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-4 py-1.5 text-xs font-semibold text-[#FFD36A]"
          >
            Select Files
          </button>
        </div>

        {uploadsQueue.map((item) => (
          <div
            key={item.tempId}
            className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs"
          >
            <span className="truncate text-white">{item.file.name}</span>
            {item.error ? (
              <span className="inline-flex items-center gap-2 text-rose-300">
                {item.error}
                <button
                  type="button"
                  onClick={() => void retryUploadItem(item)}
                  className="inline-flex items-center gap-1 rounded border border-[#D4AF37]/40 px-2 py-0.5 text-[#FFD36A]"
                >
                  <RefreshCw className="h-3 w-3" /> Retry
                </button>
              </span>
            ) : (
              <span className="text-[#FFD36A]">Uploading...</span>
            )}
          </div>
        ))}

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
                  <span className="truncate text-[#F5F7FF]">{a.originalFilename}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveAsset(a.assetId)}
                  className="text-rose-300 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Additional Design Expectations */}
      <div>
        <label htmlFor="fd-designNotes" className={LABEL_CLASS}>
          Additional Design Expectations {OPTIONAL_BADGE}
        </label>
        <textarea
          id="fd-designNotes"
          rows={3}
          value={brief.design.lookAndFeelDescription}
          onChange={(e) =>
            onChangeBrief((p) => ({
              ...p,
              design: { ...p.design, lookAndFeelDescription: e.target.value },
            }))
          }
          placeholder="Any specific look & feel notes, tone, photography direction, or things to avoid..."
          className={INPUT_CLASS}
        />
      </div>

      {/* Legal & Healthcare Confirmations + Security Notice */}
      <div className="space-y-3 rounded-2xl border border-[#D4AF37]/30 bg-[#0A1124]/90 p-4">
        {isHealthcare && (
          <label className="flex items-start gap-2.5 text-xs text-amber-100 cursor-pointer">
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
              <strong>Required for Healthcare:</strong> I confirm no identifiable patient records
              or confidential clinical PHI are included.
            </span>
          </label>
        )}
        {fieldErrors["branding.healthcareNoPhiConfirmed"] && (
          <p className="text-xs text-rose-400">
            {fieldErrors["branding.healthcareNoPhiConfirmed"]}
          </p>
        )}

        <label className="flex items-start gap-2.5 text-xs text-[#F5F7FF] cursor-pointer">
          <input
            data-testid="demo-terms-checkbox"
            type="checkbox"
            checked={brief.finalNotes.privacyAndDemoTermsAccepted}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                finalNotes: {
                  ...p.finalNotes,
                  privacyAndDemoTermsAccepted: e.target.checked,
                },
              }))
            }
            className="mt-0.5 h-4 w-4 accent-[#D4AF37]"
          />
          <span>
            I acknowledge the{" "}
            <Link href="/privacy-policy" target="_blank" className="text-[#FFD36A] underline">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link
              href="/terms-and-conditions"
              target="_blank"
              className="text-[#FFD36A] underline"
            >
              Free Demo Terms
            </Link>
            : this offer delivers one personalised homepage concept with zero upfront payment or
            obligation. <span className="text-[#FFD36A]">*</span>
          </span>
        </label>
        {fieldErrors["finalNotes.privacyAndDemoTermsAccepted"] && (
          <p className="text-xs text-rose-400">
            {fieldErrors["finalNotes.privacyAndDemoTermsAccepted"]}
          </p>
        )}

        <div className="flex items-center gap-2 text-[11px] text-[#8D9BB5] pt-1">
          <Lock className="h-3.5 w-3.5 text-[#FFD36A]" />
          No payment details or passwords are ever requested here.
        </div>
      </div>
    </div>
  );
}
