import crypto from "crypto";

export type LeadPipelineStage =
  | "New enquiry"
  | "Qualified opportunity"
  | "High-priority opportunity"
  | "Proposal sent"
  | "Negotiation"
  | "Won"
  | "Lost"
  | "Follow-up required";

export interface LeadQualificationResult {
  stage: Extract<
    LeadPipelineStage,
    "New enquiry" | "Qualified opportunity" | "High-priority opportunity"
  >;
  score: number;
  signals: string[];
}

const PRIORITY_MARKET_NAMES = new Set([
  "united states",
  "united kingdom",
  "canada",
  "australia",
  "united arab emirates",
  "singapore",
  "new zealand",
  "ireland",
  "switzerland",
  "netherlands",
  "germany",
  "saudi arabia",
]);

/**
 * Objective commercial qualification based strictly on declared scope, budget,
 * timeline and target market fit. Used for internal prioritization and CRM routing.
 */
export function qualifyLead(input: {
  kind: "contact" | "audit" | "partnership";
  country?: string;
  estimatedBudget?: string;
  projectDeadline?: string;
  requiredServices?: string[];
  typicalMonthlyVolume?: string;
  websiteUrl?: string;
  requirementsLength?: number;
}): LeadQualificationResult {
  let score = 0;
  const signals: string[] = [];

  if (input.country && PRIORITY_MARKET_NAMES.has(input.country.trim().toLowerCase())) {
    score += 25;
    signals.push(`Priority international market (${input.country})`);
  }

  if (input.kind === "partnership") {
    score += 25;
    signals.push("Recurring white-label agency partnership enquiry");
    if (input.typicalMonthlyVolume && /3|5|4|ongoing|multi/i.test(input.typicalMonthlyVolume)) {
      score += 25;
      signals.push("Multi-project monthly agency volume");
    }
  }

  if (input.estimatedBudget) {
    if (/10,000|5,000/i.test(input.estimatedBudget)) {
      score += 35;
      signals.push("High-value transformation / custom engineering budget");
    } else if (/2,500|2,499/i.test(input.estimatedBudget)) {
      score += 25;
      signals.push("Business Accelerator commercial budget");
    } else if (/999/i.test(input.estimatedBudget)) {
      score += 15;
      signals.push("Business Launch budget");
    }
  }

  if (input.projectDeadline && /4 weeks|1 – 2 months|1-2 months/i.test(input.projectDeadline)) {
    score += 15;
    signals.push("Near-term launch timeline");
  }

  if (
    input.requiredServices &&
    input.requiredServices.some((s) =>
      /3d|full-stack|ai|automation|e-commerce/i.test(s)
    )
  ) {
    score += 15;
    signals.push("High-margin technical capability requested");
  }

  if (input.websiteUrl && input.websiteUrl.trim().length > 8) {
    score += 10;
    signals.push("Existing business website provided");
  }

  if ((input.requirementsLength ?? 0) >= 120) {
    score += 10;
    signals.push("Detailed project specification provided");
  }

  if (score >= 65) {
    return { stage: "High-priority opportunity", score, signals };
  }
  if (score >= 35) {
    return { stage: "Qualified opportunity", score, signals };
  }
  return { stage: "New enquiry", score, signals };
}

// Lightweight in-memory deduplication window (90 seconds) to prevent accidental double-submits
const recentFingerprints = new Map<string, number>();
const DEDUPE_WINDOW_MS = 90_000;

export function checkDuplicateSubmission(
  kind: string,
  email: string,
  summary: string
): boolean {
  const now = Date.now();
  for (const [k, ts] of recentFingerprints.entries()) {
    if (now - ts > DEDUPE_WINDOW_MS) recentFingerprints.delete(k);
  }

  const fingerprint = crypto
    .createHash("sha256")
    .update(`${kind}:${email.trim().toLowerCase()}:${summary.trim().slice(0, 120)}`)
    .digest("hex");

  const prev = recentFingerprints.get(fingerprint);
  if (prev && now - prev < DEDUPE_WINDOW_MS) {
    return true;
  }
  recentFingerprints.set(fingerprint, now);
  return false;
}
