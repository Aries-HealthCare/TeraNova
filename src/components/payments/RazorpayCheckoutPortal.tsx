"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { formatRegionalMoney } from "@/lib/quotation";
import { usePricing } from "@/components/pricing/PricingProvider";
import { CountrySelector } from "@/components/pricing/CountrySelector";
import { getWhatsAppUrl, siteConfig } from "@/config/site";
import { trackAnalyticsEvent } from "@/lib/analytics";

interface RazorpaySuccessPayload {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: string,
    handler: (resp: { error?: { description?: string } }) => void
  ) => void;
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  image?: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
  };
  theme?: { color?: string };
  modal?: { ondismiss?: () => void };
  handler: (response: RazorpaySuccessPayload) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayInstance;
  }
}

interface VerifiedQuotationView {
  quoteId: string;
  version: number;
  status: string;
  countryCode: string;
  countryName: string;
  packageId: string;
  quotedCurrency: string;
  currencyDecimals: 0 | 2 | 3;
  listAmount: number;
  discountPercent: number;
  finalAmount: number;
  depositAmount: number;
  balanceAmount: number;
  taxTreatment: string;
  termsVersion: string;
  customerName: string;
  customerEmail: string;
  company: string | null;
  expiresAt: string;
  customerAcceptedAt: string | null;
}

interface SettlementView {
  presentmentCurrency: string;
  presentmentDepositAmount: number;
  settlementCurrency: string;
  settlementDepositAmount: number;
  directRazorpaySupported: boolean;
  approvedConversion: {
    approvalId: string;
    approvedExchangeRate: string;
    conversionTimestamp: string;
    rateSourceNote: string;
    conversionFee: number;
  } | null;
}

interface VerifiedReceipt {
  receiptNumber: string;
  paymentId: string;
  orderId: string;
  quoteId: string;
  currency: string;
  amountMajor: number;
  verifiedAt: string;
  customerName: string;
  customerEmail: string;
}

function formatMoneyForCode(amount: number, currencyCode: string): string {
  const decimals: 0 | 2 | 3 =
    currencyCode === "JPY" || currencyCode === "KRW"
      ? 0
      : currencyCode === "KWD" || currencyCode === "BHD" || currencyCode === "OMR"
        ? 3
        : 2;
  return formatRegionalMoney(
    amount,
    {
      locale: currencyCode === "INR" ? "en-IN" : "en-US",
      currencyCode,
      currencyDecimals: decimals,
    },
    { includeCode: true }
  );
}

export function RazorpayCheckoutPortal() {
  const { pricing, enabledRazorpayCurrencies, formatMoney } = usePricing();

  const [accessToken, setAccessToken] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [installmentType, setInstallmentType] = useState<
    "deposit_50" | "balance_50"
  >("deposit_50");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptSettlementTerms, setAcceptSettlementTerms] = useState(false);

  const [quotation, setQuotation] = useState<VerifiedQuotationView | null>(null);
  const [settlement, setSettlement] = useState<SettlementView | null>(null);
  const [sdkLoaded, setSdkLoaded] = useState(false);

  const [verifying, setVerifying] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const [paying, setPaying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<VerifiedReceipt | null>(null);

  // Read opaque access token strictly from URL hash fragment (#access=...) so it NEVER leaks
  // into server logs, analytics query strings, or Referer headers, then strip the hash immediately.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash;
    if (hash && hash.startsWith("#access=")) {
      const extracted = decodeURIComponent(hash.slice("#access=".length)).trim();
      window.history.replaceState(null, "", window.location.pathname);
      if (extracted.length >= 20) {
        const timer = window.setTimeout(() => setAccessToken(extracted), 0);
        return () => window.clearTimeout(timer);
      }
    }
  }, []);

  async function handleVerifyAccess(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    if (!accessToken.trim() || !customerEmail.trim()) {
      setErrorMsg(
        "Please enter both your private quotation access code and the email address on your quotation."
      );
      return;
    }

    setVerifying(true);
    try {
      const res = await fetch("/api/quotations/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify",
          accessToken: accessToken.trim(),
          customerEmail: customerEmail.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        quotation?: VerifiedQuotationView;
        settlement?: SettlementView;
      };

      if (!res.ok || !data.ok || !data.quotation || !data.settlement) {
        setQuotation(null);
        setSettlement(null);
        setErrorMsg(
          data.error ||
            "Could not verify quotation access. Please double-check your access code and email."
        );
        return;
      }

      setQuotation(data.quotation);
      setSettlement(data.settlement);
      if (
        data.quotation.status === "deposit_paid" ||
        data.quotation.status === "balance_pending"
      ) {
        setInstallmentType("balance_50");
      } else {
        setInstallmentType("deposit_50");
      }
    } catch {
      setErrorMsg("Network error while verifying quotation. Please retry.");
    } finally {
      setVerifying(false);
    }
  }

  async function handleAcceptQuotation() {
    if (!quotation || !settlement) return;
    setErrorMsg(null);

    if (!acceptTerms) {
      setErrorMsg(
        "Please confirm that you have reviewed and accept the quotation scope and commercial terms."
      );
      return;
    }
    if (settlement.approvedConversion && !acceptSettlementTerms) {
      setErrorMsg(
        `Please confirm your explicit acceptance of the approved ${settlement.settlementCurrency} conversion terms.`
      );
      return;
    }

    setAccepting(true);
    try {
      const res = await fetch("/api/quotations/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "accept",
          accessToken: accessToken.trim(),
          customerEmail: customerEmail.trim(),
          acceptTerms,
          acceptSettlementTerms,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        quotation?: VerifiedQuotationView;
        settlement?: SettlementView;
      };

      if (!res.ok || !data.ok || !data.quotation || !data.settlement) {
        setErrorMsg(data.error || "Could not record quotation acceptance.");
        return;
      }

      setQuotation(data.quotation);
      setSettlement(data.settlement);
    } catch {
      setErrorMsg("Network error while recording acceptance. Please retry.");
    } finally {
      setAccepting(false);
    }
  }

  async function handleInitiatePayment() {
    if (!quotation || !settlement) return;
    setErrorMsg(null);
    setPaying(true);

    try {
      const orderRes = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accessToken: accessToken.trim(),
          customerEmail: customerEmail.trim(),
          installmentType,
        }),
      });

      const orderData = (await orderRes.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        orderId?: string;
        amountSubunits?: number;
        amountMajor?: number;
        currency?: string;
        keyId?: string;
        itemLabel?: string;
      };

      if (
        !orderRes.ok ||
        !orderData.ok ||
        !orderData.orderId ||
        !orderData.keyId
      ) {
        setErrorMsg(
          orderData.error ||
            "Could not initialize secure Razorpay order for this quotation."
        );
        setPaying(false);
        return;
      }

      if (
        typeof window === "undefined" ||
        typeof window.Razorpay !== "function"
      ) {
        setErrorMsg(
          "Razorpay Checkout SDK is still loading. Please wait a second and retry."
        );
        setPaying(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountSubunits ?? 0,
        currency: orderData.currency ?? settlement.settlementCurrency,
        name: siteConfig.brandName,
        description: orderData.itemLabel ?? `Quotation ${quotation.quoteId}`,
        image: `${siteConfig.url}/images/brand/tn-shield-mark.png`,
        order_id: orderData.orderId,
        prefill: {
          name: quotation.customerName,
          email: quotation.customerEmail,
        },
        theme: { color: "#D4AF37" },
        modal: {
          ondismiss: () => setPaying(false),
        },
        handler: async (response: RazorpaySuccessPayload) => {
          try {
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                accessToken: accessToken.trim(),
                customerEmail: customerEmail.trim(),
                ...response,
              }),
            });

            const verifyData = (await verifyRes.json().catch(() => ({}))) as {
              ok?: boolean;
              error?: string;
              receiptNumber?: string;
              paymentId?: string;
              orderId?: string;
              quoteId?: string;
              currency?: string;
              amountMajor?: number;
              verifiedAt?: string;
            };

            if (!verifyRes.ok || !verifyData.ok) {
              setErrorMsg(
                verifyData.error ||
                  "Payment verification failed on server. Please contact TeraNova Infotech with your Razorpay Payment ID."
              );
              setPaying(false);
              return;
            }

            trackAnalyticsEvent("quote_requested", {
              conversion_source: "razorpay_payment_verified",
              currency: verifyData.currency ?? settlement.settlementCurrency,
            });

            setReceipt({
              receiptNumber: verifyData.receiptNumber ?? "VERIFIED",
              paymentId: verifyData.paymentId ?? response.razorpay_payment_id,
              orderId: verifyData.orderId ?? response.razorpay_order_id,
              quoteId: verifyData.quoteId ?? quotation.quoteId,
              currency: verifyData.currency ?? settlement.settlementCurrency,
              amountMajor:
                verifyData.amountMajor ?? settlement.settlementDepositAmount,
              verifiedAt: verifyData.verifiedAt ?? new Date().toISOString(),
              customerName: quotation.customerName,
              customerEmail: quotation.customerEmail,
            });
          } catch {
            setErrorMsg(
              "Network interruption during server payment verification. Please contact support with your Razorpay email receipt."
            );
          } finally {
            setPaying(false);
          }
        },
      });

      rzp.on("payment.failed", (resp) => {
        setErrorMsg(
          resp.error?.description ||
            "Payment was declined or cancelled. You may safely retry — your existing order will be reused."
        );
        setPaying(false);
      });

      rzp.open();
    } catch {
      setErrorMsg("Network error while initializing payment. Please retry.");
      setPaying(false);
    }
  }

  if (receipt) {
    return (
      <div className="gold-hero-panel mx-auto max-w-2xl rounded-3xl p-7 sm:p-10">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/45 bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="mt-5 font-display text-2xl font-bold text-white sm:text-3xl">
          Payment Captured &amp; Server-Verified
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#D8DEE8]/88">
          Thank you, <strong className="text-white">{receipt.customerName}</strong>.
          Your payment has been verified directly against Razorpay capture records
          and logged in our transaction ledger.
        </p>

        <div className="mt-6 space-y-2.5 rounded-2xl border border-[#D4AF37]/25 bg-[#050814]/90 p-5 text-xs">
          <div className="flex justify-between gap-4 border-b border-[#F5F7FF]/10 pb-2">
            <span className="text-[#A4AEC4]">Official Receipt Number</span>
            <span className="font-mono font-bold text-emerald-300">
              {receipt.receiptNumber}
            </span>
          </div>
          <div className="flex justify-between gap-4 border-b border-[#F5F7FF]/10 pb-2">
            <span className="text-[#A4AEC4]">Quotation ID</span>
            <span className="font-mono text-white">{receipt.quoteId}</span>
          </div>
          <div className="flex justify-between gap-4 border-b border-[#F5F7FF]/10 pb-2">
            <span className="text-[#A4AEC4]">Verified Amount Captured</span>
            <span className="font-display text-sm font-bold text-[#00D9FF]">
              {formatMoneyForCode(receipt.amountMajor, receipt.currency)}
            </span>
          </div>
          <div className="flex justify-between gap-4 border-b border-[#F5F7FF]/10 pb-2">
            <span className="text-[#A4AEC4]">Razorpay Payment ID</span>
            <span className="font-mono text-[#FFD36A]">{receipt.paymentId}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#A4AEC4]">Razorpay Order ID</span>
            <span className="font-mono text-[#E2E8F8]">{receipt.orderId}</span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-[#FFF1C6]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save Receipt
          </button>
          <a
            href={getWhatsAppUrl(
              `Hi TeraNova Infotech, payment verified (${receipt.receiptNumber}) for quotation ${receipt.quoteId}. Payment ID: ${receipt.paymentId}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Notify Engineering Desk
          </a>
        </div>
      </div>
    );
  }

  const isAccepted =
    quotation &&
    (quotation.status === "customer_accepted" ||
      quotation.status === "deposit_pending" ||
      quotation.status === "deposit_paid" ||
      quotation.status === "balance_pending" ||
      quotation.status === "fully_paid");

  const isLocalCurrencyDirectEnabled = enabledRazorpayCurrencies.includes(
    pricing.currencyCode
  );

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onReady={() => setSdkLoaded(true)}
      />

      <div className="mb-8">
        <CountrySelector variant="banner" />
      </div>

      {/* Transparent Settlement Notice for Non-USD/INR Regions */}
      {!quotation && !isLocalCurrencyDirectEnabled && (
        <div
          data-testid="alternative-settlement-panel"
          className="mb-8 rounded-2xl border border-[#FFD36A]/40 bg-[#D4AF37]/10 p-5 text-xs leading-relaxed text-[#E2E8F8]"
        >
          <div className="flex items-start gap-3">
            <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#FFD36A]" />
            <div>
              <strong className="text-sm text-white">
                Transparent {pricing.currencyCode} Settlement Policy for{" "}
                {pricing.countryName}
              </strong>
              <p className="mt-1">
                Direct online Razorpay card settlement is currently verified for{" "}
                <strong className="text-white">
                  {enabledRazorpayCurrencies.join(" and ")}
                </strong>{" "}
                only. We{" "}
                <strong>
                  never silently convert {pricing.currencyCode} into another
                  currency
                </strong>
                . Once you approve your personalised homepage concept, your
                written quotation will specify either a local-currency{" "}
                {pricing.currencyCode} international bank wire / Wise invoice or
                a server-approved conversion record requiring your explicit
                acceptance.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Quotation Access Verification & Acceptance */}
        <div className="space-y-6 lg:col-span-7">
          {/* Step 1: Privacy-Preserving Verification Challenge */}
          <form
            onSubmit={handleVerifyAccess}
            className="rounded-2xl border border-[#D4AF37]/30 bg-[#080F24]/85 p-6"
          >
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#FFD36A] uppercase">
              <KeyRound className="h-4 w-4" />
              1. Verify Your Written Quotation
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#A4AEC4]">
              For customer privacy, quotation details and commercial terms are
              never embedded in readable URLs. Verify using the private access
              code sent with your written quotation and your quotation email.
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="quote-access-token"
                  className="block text-xs font-medium text-[#FFF1C6]"
                >
                  Private Quotation Access Code *
                </label>
                <input
                  id="quote-access-token"
                  type="password"
                  required
                  autoComplete="off"
                  placeholder="tnq_..."
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#050814] px-3.5 py-2.5 font-mono text-sm text-white placeholder-[#A4AEC4]/55 focus:border-[#00D9FF] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="quote-email"
                  className="block text-xs font-medium text-[#FFF1C6]"
                >
                  Quotation Email Address *
                </label>
                <input
                  id="quote-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#050814] px-3.5 py-2.5 text-sm text-white placeholder-[#A4AEC4]/55 focus:border-[#00D9FF] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={verifying}
              className="btn-gold-glass mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-[#FFF1C6] disabled:opacity-50"
            >
              {verifying ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Verifying Quotation...
                </>
              ) : (
                <>
                  Verify &amp; Load Written Quotation
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Step 2: Verified Quotation Summary & Explicit Customer Acceptance */}
          {quotation && settlement && (
            <div className="rounded-2xl border border-emerald-400/35 bg-[#071122]/90 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display text-lg font-bold text-white">
                  <FileCheck2 className="h-5 w-5 text-emerald-400" />
                  {quotation.quoteId}
                </div>
                <span className="rounded-full border border-[#FFD36A]/45 bg-[#D4AF37]/15 px-3 py-0.5 font-mono text-[10px] font-semibold text-[#FFF1C6] uppercase">
                  Status: {quotation.status.replace(/_/g, " ")}
                </span>
              </div>

              <div className="mt-4 grid gap-3 rounded-xl border border-[#F5F7FF]/10 bg-[#050814]/85 p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-[#A4AEC4]">Client / Billing Market</span>
                  <div className="font-semibold text-white">
                    {quotation.customerName}
                    {quotation.company ? ` · ${quotation.company}` : ""} (
                    {quotation.countryName})
                  </div>
                </div>
                <div>
                  <span className="text-[#A4AEC4]">Package &amp; Valid Until</span>
                  <div className="font-semibold text-white">
                    {quotation.packageId} ·{" "}
                    {new Date(quotation.expiresAt).toLocaleDateString()}
                  </div>
                </div>
                <div>
                  <span className="text-[#A4AEC4]">
                    Quoted Total ({quotation.quotedCurrency})
                  </span>
                  <div className="font-display text-base font-bold text-[#FFD36A]">
                    {formatMoneyForCode(
                      quotation.finalAmount,
                      quotation.quotedCurrency
                    )}
                    {quotation.discountPercent > 0 && (
                      <span className="ml-1.5 font-mono text-[10px] text-emerald-300">
                        ({quotation.discountPercent}% approved offer)
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <span className="text-[#A4AEC4]">50% Kickoff / 50% Balance</span>
                  <div className="font-semibold text-white">
                    {formatMoneyForCode(
                      quotation.depositAmount,
                      quotation.quotedCurrency
                    )}{" "}
                    /{" "}
                    {formatMoneyForCode(
                      quotation.balanceAmount,
                      quotation.quotedCurrency
                    )}
                  </div>
                </div>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-[#A4AEC4]">
                <strong className="text-white">Tax Treatment:</strong>{" "}
                {quotation.taxTreatment}
              </p>

              {/* Approved Alternative Settlement Conversion Disclosure */}
              {settlement.approvedConversion && (
                <div className="mt-4 rounded-xl border border-[#00D9FF]/35 bg-[#00D9FF]/8 p-4 text-xs">
                  <div className="font-mono text-[10px] font-semibold tracking-wider text-[#00D9FF] uppercase">
                    Server-Approved Alternative Settlement Record (
                    {settlement.approvedConversion.approvalId})
                  </div>
                  <p className="mt-1.5 text-[#E2E8F8]">
                    Presentment:{" "}
                    <strong>
                      {formatMoneyForCode(
                        settlement.presentmentDepositAmount,
                        settlement.presentmentCurrency
                      )}
                    </strong>{" "}
                    → Approved Settlement:{" "}
                    <strong className="text-[#FFD36A]">
                      {formatMoneyForCode(
                        settlement.settlementDepositAmount,
                        settlement.settlementCurrency
                      )}
                    </strong>{" "}
                    (Rate: {settlement.approvedConversion.approvedExchangeRate} ·
                    Timestamp:{" "}
                    {new Date(
                      settlement.approvedConversion.conversionTimestamp
                    ).toLocaleString()}
                    )
                  </p>
                </div>
              )}

              {/* Explicit Customer Acceptance Gate */}
              {quotation.status === "issued" && (
                <div className="mt-5 space-y-3 border-t border-[#F5F7FF]/10 pt-4">
                  <label className="flex items-start gap-2.5 text-xs text-[#E2E8F8]">
                    <input
                      type="checkbox"
                      checked={acceptTerms}
                      onChange={(e) => setAcceptTerms(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#FFD36A]"
                    />
                    <span>
                      I confirm my business billing jurisdiction is{" "}
                      <strong>{quotation.countryName}</strong> and I accept the
                      written scope, 50% kickoff / 50% balance schedule, and
                      commercial terms ({quotation.termsVersion}).
                    </span>
                  </label>

                  {settlement.approvedConversion && (
                    <label className="flex items-start gap-2.5 text-xs text-[#E2E8F8]">
                      <input
                        type="checkbox"
                        checked={acceptSettlementTerms}
                        onChange={(e) =>
                          setAcceptSettlementTerms(e.target.checked)
                        }
                        className="mt-0.5 h-4 w-4 accent-[#00D9FF]"
                      />
                      <span>
                        I explicitly accept settling this quotation in{" "}
                        <strong>{settlement.settlementCurrency}</strong> at the
                        server-approved conversion rate and timestamp above.
                      </span>
                    </label>
                  )}

                  <button
                    type="button"
                    disabled={accepting}
                    onClick={handleAcceptQuotation}
                    className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold disabled:opacity-50"
                  >
                    {accepting ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Recording Immutable Acceptance...
                      </>
                    ) : (
                      <>
                        Accept Written Quotation &amp; Lock Pricing
                        <CheckCircle2 className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Payment Execution Panel */}
        <div className="lg:col-span-5">
          <div className="gold-hero-panel sticky top-28 rounded-3xl p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#FFD36A] uppercase">
                <CreditCard className="h-3.5 w-3.5" />
                Server-Authoritative Checkout
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-400">
                <Lock className="h-3 w-3" />
                Idempotent
              </span>
            </div>

            {quotation && settlement ? (
              <>
                <h2 className="mt-4 font-display text-xl font-bold text-white">
                  {installmentType === "deposit_50"
                    ? "50% Kickoff Advance"
                    : "Remaining 50% Balance"}
                </h2>

                <div className="my-5 border-y border-[#D4AF37]/20 py-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs text-[#A4AEC4]">
                      Authorised Payable Amount
                    </span>
                    <span className="font-display text-3xl font-bold text-white">
                      {formatMoneyForCode(
                        settlement.settlementDepositAmount,
                        settlement.settlementCurrency
                      )}
                    </span>
                  </div>
                  <div className="mt-1.5 text-[11px] text-[#A4AEC4]">
                    Presentment: {settlement.presentmentCurrency} · Gateway
                    Settlement: {settlement.settlementCurrency}
                  </div>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-950/40 p-3.5 text-xs text-rose-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <p>{errorMsg}</p>
                  </div>
                )}

                {settlement.directRazorpaySupported ? (
                  <button
                    type="button"
                    disabled={
                      paying ||
                      !isAccepted ||
                      quotation.status === "fully_paid" ||
                      quotation.status === "expired" ||
                      quotation.status === "cancelled"
                    }
                    onClick={handleInitiatePayment}
                    className="btn-teranova-gradient flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {paying ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Opening Verified Checkout...
                      </>
                    ) : !isAccepted ? (
                      <>Accept Written Quotation First</>
                    ) : quotation.status === "fully_paid" ? (
                      <>Quotation Paid in Full</>
                    ) : (
                      <>
                        Pay{" "}
                        {formatMoneyForCode(
                          settlement.settlementDepositAmount,
                          settlement.settlementCurrency
                        )}{" "}
                        via Razorpay
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                ) : (
                  <div className="space-y-3 rounded-2xl border border-[#FFD36A]/35 bg-[#050814]/85 p-4 text-xs text-[#E2E8F8]">
                    <p>
                      Online Razorpay settlement is not enabled for{" "}
                      <strong>{settlement.settlementCurrency}</strong>. To avoid
                      unauthorised FX conversion, settle via exact local-currency
                      wire/Wise invoice:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={getWhatsAppUrl(
                          `Hi TeraNova Infotech, please share ${settlement.settlementCurrency} wire/Wise invoice instructions for accepted quotation ${quotation.quoteId}.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-teranova-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Request Wire Invoice on WhatsApp
                      </a>
                      <a
                        href={`mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(
                          `Wire Invoice for ${quotation.quoteId} (${settlement.settlementCurrency})`
                        )}`}
                        className="btn-gold-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[#FFF1C6]"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Email Finance Desk
                      </a>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <h2 className="mt-4 font-display text-xl font-bold text-white">
                  No Quotation Loaded Yet
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#C5CEE0]">
                  Every project starts with a complimentary personalised homepage
                  concept — zero upfront payment required. Once you approve the
                  concept and receive your written {pricing.currencyCode}{" "}
                  quotation (starting from{" "}
                  <strong className="text-white">
                    {formatMoney(pricing.packages.businessLaunch, {
                      includeCode: true,
                    })}
                  </strong>
                  ), enter your private access code on the left to settle your
                  50% kickoff advance.
                </p>

                {errorMsg && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-950/40 p-3.5 text-xs text-rose-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <p>{errorMsg}</p>
                  </div>
                )}

                <Link
                  href={`/contact?intent=free-homepage-demo&country=${encodeURIComponent(
                    pricing.countryName
                  )}`}
                  className="btn-teranova-gradient mt-6 flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-center text-sm font-semibold"
                >
                  Get Your Free Personalised Homepage Demo
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
              </>
            )}

            <div className="mt-5 space-y-2 border-t border-[#D4AF37]/20 pt-4 text-[11px] text-[#A4AEC4]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#00D9FF]" />
                <span>
                  Database-backed idempotency prevents duplicate charges across
                  retries, refreshes, and multiple tabs.
                </span>
              </div>
              {!sdkLoaded && (
                <div className="font-mono text-[10px] text-[#A4AEC4]/70">
                  Loading Razorpay Checkout SDK...
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
