"use client";

import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Edit3,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  DEMO_INDUSTRIES,
  EXISTING_TECH_ITEMS,
  FUNCTIONALITY_CATALOG,
  HOMEPAGE_SECTION_CATALOG,
  TIMELINE_OPTIONS,
  type DemoProjectBrief,
  type DemoUploadedAssetSummary,
} from "@/lib/demo-types";
import { buildRegionalBudgetOptions } from "@/lib/demo-validation";
import {
  INPUT_CLASS,
  LABEL_CLASS,
  OPTIONAL_BADGE,
} from "@/components/free-demo/DemoWizardStepsPrimary";

interface StepsSecondaryProps {
  step: number;
  brief: DemoProjectBrief;
  fieldErrors: Record<string, string>;
  uploadedAssets: DemoUploadedAssetSummary[];
  onChangeBrief: (updater: (prev: DemoProjectBrief) => DemoProjectBrief) => void;
  onJumpToStep: (stepNum: number) => void;
}

export function DemoWizardStepsSecondary({
  step,
  brief,
  fieldErrors,
  uploadedAssets,
  onChangeBrief,
  onJumpToStep,
}: StepsSecondaryProps) {
  // STEP 7 — Reference Websites & Competitors
  if (step === 7) {
    const addRef = () => {
      onChangeBrief((p) => ({
        ...p,
        references: {
          ...p.references,
          referenceSites: [
            ...p.references.referenceSites,
            {
              id: `ref-${Date.now()}`,
              url: "",
              likes: "",
              dislikes: "",
              preferredSections: "",
              preferredAnimations: "",
              preferredColors: "",
              preferredFunctionality: "",
            },
          ],
        },
      }));
    };

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/8 p-3.5 text-xs text-[#E5EBF7]">
          Reference websites are used strictly for creative inspiration. TeraNova Infotech builds
          original designs and never copies third-party sites or copyrighted branding.
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#F5F7FF]">
            Reference Websites You Admire {OPTIONAL_BADGE}
          </span>
          <button
            type="button"
            onClick={addRef}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3.5 py-1.5 text-xs font-semibold text-[#FFD36A]"
          >
            <Plus className="h-3.5 w-3.5" /> Add Reference URL
          </button>
        </div>

        {brief.references.referenceSites.length === 0 && (
          <p className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-xs text-[#94A3B8]">
            No reference sites added yet — click &ldquo;Add Reference URL&rdquo; or continue if
            you prefer our studio to lead visual direction.
          </p>
        )}

        <div className="space-y-3">
          {brief.references.referenceSites.map((ref, idx) => (
            <div
              key={ref.id}
              className="rounded-2xl border border-white/12 bg-[#070D1D]/90 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#FFD36A]">REFERENCE #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeBrief((p) => ({
                      ...p,
                      references: {
                        ...p.references,
                        referenceSites: p.references.referenceSites.filter((x) => x.id !== ref.id),
                      },
                    }))
                  }
                  className="rounded-lg p-1 text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>Website URL</label>
                  <input
                    type="url"
                    value={ref.url}
                    onChange={(e) =>
                      onChangeBrief((p) => ({
                        ...p,
                        references: {
                          ...p.references,
                          referenceSites: p.references.referenceSites.map((x) =>
                            x.id === ref.id ? { ...x, url: e.target.value } : x
                          ),
                        },
                      }))
                    }
                    placeholder="https://example.com"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>What you like about it</label>
                  <input
                    type="text"
                    value={ref.likes}
                    onChange={(e) =>
                      onChangeBrief((p) => ({
                        ...p,
                        references: {
                          ...p.references,
                          referenceSites: p.references.referenceSites.map((x) =>
                            x.id === ref.id ? { ...x, likes: e.target.value } : x
                          ),
                        },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>What you dislike</label>
                  <input
                    type="text"
                    value={ref.dislikes}
                    onChange={(e) =>
                      onChangeBrief((p) => ({
                        ...p,
                        references: {
                          ...p.references,
                          referenceSites: p.references.referenceSites.map((x) =>
                            x.id === ref.id ? { ...x, dislikes: e.target.value } : x
                          ),
                        },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Preferred Sections / Animations</label>
                  <input
                    type="text"
                    value={ref.preferredSections}
                    onChange={(e) =>
                      onChangeBrief((p) => ({
                        ...p,
                        references: {
                          ...p.references,
                          referenceSites: p.references.referenceSites.map((x) =>
                            x.id === ref.id ? { ...x, preferredSections: e.target.value } : x
                          ),
                        },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Preferred Colours / Functionality</label>
                  <input
                    type="text"
                    value={ref.preferredFunctionality}
                    onChange={(e) =>
                      onChangeBrief((p) => ({
                        ...p,
                        references: {
                          ...p.references,
                          referenceSites: p.references.referenceSites.map((x) =>
                            x.id === ref.id
                              ? { ...x, preferredFunctionality: e.target.value }
                              : x
                          ),
                        },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Competitor Websites {OPTIONAL_BADGE}</label>
            <textarea
              rows={2}
              value={brief.references.competitorWebsites}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  references: { ...p.references, competitorWebsites: e.target.value },
                }))
              }
              placeholder="List competitor URLs or brand names"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>
              What should your website do better than competitors? {OPTIONAL_BADGE}
            </label>
            <textarea
              rows={2}
              value={brief.references.outperformCompetitorsNotes}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  references: { ...p.references, outperformCompetitorsNotes: e.target.value },
                }))
              }
              className={INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>
              Is there anything you definitely do NOT want? {OPTIONAL_BADGE}
            </label>
            <input
              type="text"
              value={brief.references.thingsToAvoid}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  references: { ...p.references, thingsToAvoid: e.target.value },
                }))
              }
              placeholder="e.g., No cheesy stock photos, no popups, no cluttered sliders"
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    );
  }

  // STEP 8 — Homepage Structure & Content
  if (step === 8) {
    const industryPreset = DEMO_INDUSTRIES.find((i) => i.id === brief.company.industry);
    const selected = brief.structure.selectedSections;

    const toggleSection = (secId: string) => {
      onChangeBrief((p) => {
        const exists = p.structure.selectedSections.includes(secId);
        return {
          ...p,
          structure: {
            ...p.structure,
            selectedSections: exists
              ? p.structure.selectedSections.filter((s) => s !== secId)
              : [...p.structure.selectedSections, secId],
          },
        };
      });
    };

    const moveSection = (index: number, delta: -1 | 1) => {
      const target = index + delta;
      if (target < 0 || target >= selected.length) return;
      onChangeBrief((p) => {
        const copy = [...p.structure.selectedSections];
        const [moved] = copy.splice(index, 1);
        copy.splice(target, 0, moved);
        return { ...p, structure: { ...p.structure, selectedSections: copy } };
      });
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/8 p-3.5">
          <div className="text-xs text-[#E5EBF7]">
            <strong>Interactive Homepage Builder:</strong> Select sections and arrange their exact
            top-to-bottom sequence.
          </div>
          {industryPreset && (
            <button
              type="button"
              onClick={() =>
                onChangeBrief((p) => ({
                  ...p,
                  structure: {
                    ...p.structure,
                    selectedSections: [...industryPreset.recommendedSections],
                  },
                }))
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD36A]/50 bg-[#05070D]/80 px-3 py-1 text-[11px] font-semibold text-[#FFD36A]"
            >
              <Sparkles className="h-3 w-3" /> Apply {industryPreset.label} Preset
            </button>
          )}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <div className={LABEL_CLASS}>Available Sections (Click to Add / Remove)</div>
            <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
              {HOMEPAGE_SECTION_CATALOG.map((sec) => {
                const active = selected.includes(sec.id);
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => toggleSection(sec.id)}
                    className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs ${
                      active
                        ? "border-[#FFD36A] bg-[#D4AF37]/16 text-white"
                        : "border-white/10 bg-white/[0.02] text-[#B8C2D8]"
                    }`}
                  >
                    <Check
                      className={`h-3 w-3 shrink-0 ${active ? "text-[#FFD36A]" : "opacity-25"}`}
                    />
                    <span className="truncate">{sec.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className={LABEL_CLASS}>
              Ordered Homepage Blueprint ({selected.length} sections)
            </div>
            <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
              {selected.map((secId, idx) => {
                const label =
                  HOMEPAGE_SECTION_CATALOG.find((s) => s.id === secId)?.label || secId;
                return (
                  <div
                    key={secId}
                    className="flex items-center justify-between rounded-xl border border-white/12 bg-[#070D1D] px-3 py-2 text-xs"
                  >
                    <span className="text-[#F5F7FF]">
                      <span className="mr-2 font-mono text-[#FFD36A]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      {label}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Move ${label} up`}
                        onClick={() => moveSection(idx, -1)}
                        disabled={idx === 0}
                        className="rounded p-1 text-[#C8D1E3] hover:text-white disabled:opacity-30"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${label} down`}
                        onClick={() => moveSection(idx, 1)}
                        disabled={idx === selected.length - 1}
                        className="rounded p-1 text-[#C8D1E3] hover:text-white disabled:opacity-30"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <div className={LABEL_CLASS}>Website Content Readiness</div>
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              { id: "provide_all", label: "I will provide all content." },
              { id: "have_some", label: "I have some existing content." },
              {
                id: "use_existing_website",
                label: "Use content from my existing website with my permission.",
              },
              {
                id: "help_prepare_content",
                label: "Help me prepare professional website content.",
              },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onChangeBrief((p) => ({
                    ...p,
                    structure: {
                      ...p.structure,
                      contentReadiness:
                        opt.id as DemoProjectBrief["structure"]["contentReadiness"],
                    },
                  }))
                }
                className={`rounded-xl border px-3 py-2.5 text-left text-xs ${
                  brief.structure.contentReadiness === opt.id
                    ? "border-[#FFD36A] bg-[#D4AF37]/18 text-white"
                    : "border-white/12 bg-white/[0.02] text-[#C8D1E3]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-[#94A3B8]">
            Integrity Guarantee: TeraNova never invents client testimonials, statistics,
            certifications, or awards. Clearly labelled placeholders are used where data is pending.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Specific Headlines or Slogans {OPTIONAL_BADGE}</label>
            <textarea
              rows={2}
              value={brief.structure.specificHeadlinesSlogans}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  structure: { ...p.structure, specificHeadlinesSlogans: e.target.value },
                }))
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Specific Offers or Key Messages {OPTIONAL_BADGE}</label>
            <textarea
              rows={2}
              value={brief.structure.specificOffersMessages}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  structure: { ...p.structure, specificOffersMessages: e.target.value },
                }))
              }
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    );
  }

  // STEP 9 — Website Functionality Requirements
  if (step === 9) {
    const toggleFeature = (id: string, label: string) => {
      onChangeBrief((p) => {
        const exists = p.functionality.selectedFeatures.some((f) => f.id === id);
        return {
          ...p,
          functionality: {
            ...p.functionality,
            selectedFeatures: exists
              ? p.functionality.selectedFeatures.filter((f) => f.id !== id)
              : [...p.functionality.selectedFeatures, { id, label, priority: "preferred" }],
          },
        };
      });
    };

    const setPriority = (id: string, priority: "essential" | "preferred" | "future") => {
      onChangeBrief((p) => ({
        ...p,
        functionality: {
          ...p.functionality,
          selectedFeatures: p.functionality.selectedFeatures.map((f) =>
            f.id === id ? { ...f, priority } : f
          ),
        },
      }));
    };

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/8 p-3.5 text-xs text-[#E5EBF7]">
          <strong>Demo vs Production Clarity:</strong> In your free homepage demo, complex
          features (such as online payments, portals, booking engines, or AI chatbots) may be shown
          as illustrative interactive prototypes. Full production functionality is scoped in your
          written quotation according to your chosen package.
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {FUNCTIONALITY_CATALOG.map((feat) => {
            const chosen = brief.functionality.selectedFeatures.find((f) => f.id === feat.id);
            return (
              <div
                key={feat.id}
                className={`rounded-2xl border p-3 transition-all ${
                  chosen
                    ? "border-[#FFD36A] bg-[#D4AF37]/14"
                    : "border-white/10 bg-white/[0.02]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleFeature(feat.id, feat.label)}
                  className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold text-[#F5F7FF]"
                >
                  <span>{feat.label}</span>
                  <Check
                    className={`h-3.5 w-3.5 shrink-0 ${
                      chosen ? "text-[#FFD36A]" : "opacity-25"
                    }`}
                  />
                </button>
                {chosen && (
                  <div className="mt-2.5 flex gap-1">
                    {(["essential", "preferred", "future"] as const).map((prio) => (
                      <button
                        key={prio}
                        type="button"
                        onClick={() => setPriority(feat.id, prio)}
                        className={`flex-1 rounded-lg py-1 text-[10px] font-semibold uppercase ${
                          chosen.priority === prio
                            ? "bg-[#FFD36A] text-[#05070D]"
                            : "bg-black/40 text-[#C8D1E3]"
                        }`}
                      >
                        {prio}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div>
          <label className={LABEL_CLASS}>
            Describe any specific functionality or customer journey you want us to create{" "}
            {OPTIONAL_BADGE}
          </label>
          <textarea
            rows={3}
            value={brief.functionality.customJourneyDescription}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                functionality: { ...p.functionality, customJourneyDescription: e.target.value },
              }))
            }
            placeholder="e.g., Visitor selects service -> estimates pricing -> books a 15-min consultation slot"
            className={INPUT_CLASS}
          />
        </div>
      </div>
    );
  }

  // STEP 10 — Existing Website & Technical Requirements
  if (step === 10) {
    const toggleAsset = (label: string) => {
      onChangeBrief((p) => {
        const exists = p.technical.existingAssets.includes(label);
        const nextAssets = exists
          ? p.technical.existingAssets.filter((x) => x !== label)
          : [...p.technical.existingAssets, label];
        return {
          ...p,
          technical: {
            ...p.technical,
            existingAssets: nextAssets,
            hasExistingWebsite: nextAssets.includes("Existing website"),
          },
        };
      });
    };

    return (
      <div className="space-y-5">
        <div className="flex items-start gap-2.5 rounded-2xl border border-sky-400/30 bg-sky-500/10 p-3.5 text-xs text-sky-100">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
          <span>
            <strong>Security Policy:</strong> Never share passwords, API keys, hosting logins, or
            payment gateway secrets in this form. Technical onboarding happens securely only after
            engagement begins.
          </span>
        </div>

        <div>
          <div className={LABEL_CLASS}>Which of the following do you already have?</div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {EXISTING_TECH_ITEMS.map((item) => {
              const active = brief.technical.existingAssets.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleAsset(item)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs ${
                    active
                      ? "border-[#FFD36A] bg-[#D4AF37]/16 text-white"
                      : "border-white/10 bg-white/[0.02] text-[#B8C2D8]"
                  }`}
                >
                  <Check
                    className={`h-3.5 w-3.5 shrink-0 ${active ? "text-[#FFD36A]" : "opacity-25"}`}
                  />
                  <span>{item}</span>
                </button>
              );
            })}
          </div>
        </div>

        {(brief.technical.hasExistingWebsite || brief.company.existingWebsiteUrl) && (
          <div className="grid gap-4 rounded-2xl border border-white/12 bg-[#070D1D] p-4 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLASS}>Why do you want to redesign it?</label>
              <textarea
                rows={2}
                value={brief.technical.redesignReasons}
                onChange={(e) =>
                  onChangeBrief((p) => ({
                    ...p,
                    technical: { ...p.technical, redesignReasons: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>What problems are you experiencing?</label>
              <textarea
                rows={2}
                value={brief.technical.currentProblems}
                onChange={(e) =>
                  onChangeBrief((p) => ({
                    ...p,
                    technical: { ...p.technical, currentProblems: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={LABEL_CLASS}>What existing features must be preserved?</label>
              <input
                type="text"
                value={brief.technical.featuresToPreserve}
                onChange={(e) =>
                  onChangeBrief((p) => ({
                    ...p,
                    technical: { ...p.technical, featuresToPreserve: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-[#D8DEE8] cursor-pointer">
              <input
                type="checkbox"
                checked={brief.technical.requiresContentMigration}
                onChange={(e) =>
                  onChangeBrief((p) => ({
                    ...p,
                    technical: { ...p.technical, requiresContentMigration: e.target.checked },
                  }))
                }
                className="h-4 w-4 accent-[#D4AF37]"
              />
              Requires content migration
            </label>
            <label className="flex items-center gap-2 text-xs text-[#D8DEE8] cursor-pointer">
              <input
                type="checkbox"
                checked={brief.technical.requiresSeoMigration}
                onChange={(e) =>
                  onChangeBrief((p) => ({
                    ...p,
                    technical: { ...p.technical, requiresSeoMigration: e.target.checked },
                  }))
                }
                className="h-4 w-4 accent-[#D4AF37]"
              />
              Requires SEO & URL redirect migration
            </label>
          </div>
        )}
      </div>
    );
  }

  // STEP 11 — Project Timeline & Commercial Qualification
  if (step === 11) {
    const budgetOptions = buildRegionalBudgetOptions(brief.countryCode);

    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Project Urgency / Timeline</label>
            <select
              value={brief.commercial.urgency}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  commercial: { ...p.commercial, urgency: e.target.value },
                }))
              }
              className={INPUT_CLASS}
            >
              {TIMELINE_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={LABEL_CLASS}>Preferred Launch Date {OPTIONAL_BADGE}</label>
            <input
              type="date"
              value={brief.commercial.preferredLaunchDate}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  commercial: { ...p.commercial, preferredLaunchDate: e.target.value },
                }))
              }
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>
              Expected Budget Range (for full build after you love the free demo) {OPTIONAL_BADGE}
            </label>
            <select
              data-testid="demo-regional-budget-select"
              value={brief.commercial.budgetRange}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  commercial: { ...p.commercial, budgetRange: e.target.value },
                }))
              }
              className={INPUT_CLASS}
            >
              {budgetOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-[#94A3B8]">
              Budget ranges reflect your active regional pricing. Selecting &ldquo;Not Sure&rdquo;
              or &ldquo;Discuss With Your Team&rdquo; will never disqualify your request.
            </p>
          </div>

          <div>
            <label className={LABEL_CLASS}>Are you the primary decision-maker?</label>
            <select
              value={brief.commercial.isDecisionMaker}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  commercial: {
                    ...p.commercial,
                    isDecisionMaker: e.target.value as "yes" | "shared" | "no",
                  },
                }))
              }
              className={INPUT_CLASS}
            >
              <option value="yes">Yes — I make the final decision</option>
              <option value="shared">Shared — With partners / co-founders</option>
              <option value="no">No — I am preparing recommendations for leadership</option>
            </select>
          </div>

          <div>
            <label className={LABEL_CLASS}>Other Stakeholders Involved {OPTIONAL_BADGE}</label>
            <input
              type="text"
              value={brief.commercial.otherStakeholdersInvolved}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  commercial: { ...p.commercial, otherStakeholdersInvolved: e.target.value },
                }))
              }
              placeholder="e.g., Managing Partner, Marketing Director"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
          <div className="text-xs font-semibold text-[#F5D58A]">
            Optional Long-Term Growth Interests
          </div>
          <label className="flex items-center gap-2.5 text-xs text-[#D8DEE8] cursor-pointer">
            <input
              type="checkbox"
              checked={brief.commercial.interestMaintenance}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  commercial: { ...p.commercial, interestMaintenance: e.target.checked },
                }))
              }
              className="h-4 w-4 accent-[#D4AF37]"
            />
            Interested in ongoing Care & Maintenance retainers (Essential / Growth Care)
          </label>
          <label className="flex items-center gap-2.5 text-xs text-[#D8DEE8] cursor-pointer">
            <input
              type="checkbox"
              checked={brief.commercial.interestSeo}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  commercial: { ...p.commercial, interestSeo: e.target.checked },
                }))
              }
              className="h-4 w-4 accent-[#D4AF37]"
            />
            Interested in SEO & International Search Growth services
          </label>
          <label className="flex items-center gap-2.5 text-xs text-[#D8DEE8] cursor-pointer">
            <input
              type="checkbox"
              checked={brief.commercial.interestAdditionalDev}
              onChange={(e) =>
                onChangeBrief((p) => ({
                  ...p,
                  commercial: { ...p.commercial, interestAdditionalDev: e.target.checked },
                }))
              }
              className="h-4 w-4 accent-[#D4AF37]"
            />
            Interested in custom web apps, portals, or automation integrations
          </label>
        </div>
      </div>
    );
  }

  // STEP 12 — Final Expectations, Editable Review Summary & Consent
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={LABEL_CLASS}>
            What would make this website project successful for you? {OPTIONAL_BADGE}
          </label>
          <textarea
            rows={2}
            value={brief.finalNotes.successDefinition}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                finalNotes: { ...p.finalNotes, successDefinition: e.target.value },
              }))
            }
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>
            What are your three most important expectations? {OPTIONAL_BADGE}
          </label>
          <textarea
            rows={2}
            value={brief.finalNotes.topThreeExpectations}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                finalNotes: { ...p.finalNotes, topThreeExpectations: e.target.value },
              }))
            }
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Is there anything we should avoid? {OPTIONAL_BADGE}</label>
          <input
            type="text"
            value={brief.finalNotes.avoidList}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                finalNotes: { ...p.finalNotes, avoidList: e.target.value },
              }))
            }
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Any additional requirements? {OPTIONAL_BADGE}</label>
          <input
            type="text"
            value={brief.finalNotes.additionalRequirements}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                finalNotes: { ...p.finalNotes, additionalRequirements: e.target.value },
              }))
            }
            className={INPUT_CLASS}
          />
        </div>
        <div className="sm:col-span-2">
          <label className={LABEL_CLASS}>
            Any other information our designers should know? {OPTIONAL_BADGE}
          </label>
          <textarea
            rows={2}
            value={brief.finalNotes.designerNotes}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                finalNotes: { ...p.finalNotes, designerNotes: e.target.value },
              }))
            }
            className={INPUT_CLASS}
          />
        </div>
      </div>

      {/* Complete Editable Review Summary */}
      <div className="rounded-2xl border border-[#D4AF37]/35 bg-[#060B18] p-4 space-y-3">
        <div className="text-xs font-semibold tracking-wide text-[#FFD36A] uppercase">
          Editable Project Brief Summary
        </div>
        <div className="grid gap-3 text-xs sm:grid-cols-2">
          {[
            {
              title: "Contact & Region",
              stepNum: 1,
              body: `${brief.contact.fullName || "—"} · ${brief.contact.businessEmail || "—"} · ${
                brief.contact.country || brief.countryCode
              }`,
            },
            {
              title: "Company Profile",
              stepNum: 2,
              body: `${brief.company.companyName || "—"} (${brief.company.industry})`,
            },
            {
              title: "Offerings & Goals",
              stepNum: 3,
              body: `${brief.offerings.items.filter((i) => i.name.trim()).length} services · Goal: ${
                brief.audience.primaryObjective
              }`,
            },
            {
              title: "Branding & Assets",
              stepNum: 5,
              body: `Palette ${brief.branding.primaryColor} / ${brief.branding.secondaryColor} · ${uploadedAssets.length} file(s) uploaded`,
            },
            {
              title: "Design & Sections",
              stepNum: 6,
              body: `${brief.design.preferredStyles.length} style(s) · ${brief.structure.selectedSections.length} homepage sections`,
            },
            {
              title: "Features, Timeline & Budget",
              stepNum: 9,
              body: `${brief.functionality.selectedFeatures.length} feature(s) · ${brief.commercial.urgency} · ${brief.commercial.budgetRange}`,
            },
          ].map((card) => (
            <div
              key={card.title}
              className="flex items-start justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-3"
            >
              <div>
                <div className="font-semibold text-[#F5F7FF]">{card.title}</div>
                <div className="mt-0.5 text-[#A4AEC4]">{card.body}</div>
              </div>
              <button
                type="button"
                onClick={() => onJumpToStep(card.stepNum)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#FFD36A] hover:underline"
              >
                <Edit3 className="h-3 w-3" /> Edit
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Required Terms + Separate Optional Marketing Consent */}
      <div className="space-y-3 rounded-2xl border border-[#D4AF37]/30 bg-[#0A1124]/90 p-4">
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
              Free Personalised Demo Terms
            </Link>
            : this offer covers one personalised homepage concept subject to qualification and
            studio availability, requires no payment, and creates no purchase obligation.{" "}
            <span className="text-[#FFD36A]">*</span>
          </span>
        </label>
        {fieldErrors["finalNotes.privacyAndDemoTermsAccepted"] && (
          <p className="text-xs text-rose-400">
            {fieldErrors["finalNotes.privacyAndDemoTermsAccepted"]}
          </p>
        )}

        <label className="flex items-start gap-2.5 text-xs text-[#C8D1E3] cursor-pointer">
          <input
            type="checkbox"
            checked={brief.finalNotes.marketingConsent}
            onChange={(e) =>
              onChangeBrief((p) => ({
                ...p,
                finalNotes: { ...p.finalNotes, marketingConsent: e.target.checked },
              }))
            }
            className="mt-0.5 h-4 w-4 accent-[#D4AF37]"
          />
          <span>
            Send me occasional TeraNova design insights and case studies (optional and separate).
          </span>
        </label>
      </div>
    </div>
  );
}
