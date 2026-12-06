"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  Printer,
  ShieldCheck,
} from "lucide-react";
import {
  buildCountryPaymentCatalog,
  type PaymentCurrency,
} from "@/lib/payment-catalog";
import { formatRegionalMoney } from "@/lib/quotation";
import { usePricing } from "@/components/pricing/PricingProvider";
import { CountrySelector } from "@/components/pricing/CountrySelector";
import type { SignedQuotationRecord } from "@/lib/quotation.server";
import { getWhatsAppUrl, siteConfig } from "@/config/site";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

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
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: { color?: string };
  modal?: {
    ondismiss?: () => void;
  };
  handler: (response: RazorpaySuccessPayload) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayInstance;
  }
}

interface VerifiedReceipt {
  paymentId: string;
  orderId: string;
  planLabel: string;
  currency: PaymentCurrency;
  amountMajor: number;
  verifiedAt: string;
  customerName: string;
  customerEmail: string;
  invoiceRef: string;
}

export function RazorpayCheckoutPortal({
  initialPlanId = "business-accelerator-deposit",
  initialAmount = "",
  initialRef = "",
  verifiedQuotation = null,
  quotationToken = "",
  quotationError = null,
}: {
  initialPlanId?: string;
  initialAmount?: string;
  initialRef?: string;
  verifiedQuotation?: SignedQuotationRecord | null;
  quotationToken?: string;
  quotationError?: string | null;
}) {
  const { pricing, enabledRazorpayCurrencies, formatMoney } = usePricing();

  const catalog = useMemo(() => buildCountryPaymentCatalog(pricing), [pricing]);

  const validInitialPlan = catalog.some((c) => c.id === initialPlanId)
    ? initialPlanId
    : "business-accelerator-deposit";

  const [planId, setPlanId] = useState<string>(
    verifiedQuotation ? "signed-quotation" : validInitialPlan
  );
  const [customAmount, setCustomAmount] = useState<string>(
    initialAmount || (pricing.currencyCode === "INR" ? "50000" : "1000")
  );
  const [customerName, setCustomerName] = useState(
    verifiedQuotation?.customerName ?? ""
  );
  const [customerEmail, setCustomerEmail] = useState(
    verifiedQuotation?.customerEmail ?? ""
  );
  const [customerPhone, setCustomerPhone] = useState("");
  const [company, setCompany] = useState(verifiedQuotation?.company ?? "");
  const [invoiceRef, setInvoiceRef] = useState(
    verifiedQuotation?.quoteId ?? initialRef
  );
  const [sdkLoaded, setSdkLoaded] = useState(false);

  // Transparent Alternative Settlement State (for currencies not yet enabled directly on Razorpay)
  const [altSettlementCurrency, setAltSettlementCurrency] = useState<string>(
    enabledRazorpayCurrencies.includes("USD")
      ? "USD"
      : enabledRazorpayCurrencies[0] ?? "USD"
  );
  const [altSettlementAmount, setAltSettlementAmount] = useState<string>(
    initialAmount || ""
  );
  const [customerApprovedAltSettlement, setCustomerApprovedAltSettlement] =
    useState(false);

  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(quotationError);
  const [unconfiguredGateway, setUnconfiguredGateway] = useState(false);
  const [receipt, setReceipt] = useState<VerifiedReceipt | null>(null);

  const activeCurrency = verifiedQuotation
    ? verifiedQuotation.settlementCurrency
    : pricing.currencyCode;

  const isLocalCurrencyDirectEnabled =
    enabledRazorpayCurrencies.includes(activeCurrency);

  const selectedItem = useMemo(
    () => catalog.find((item) => item.id === planId) ?? catalog[0],
    [catalog, planId]
  );

  const displayLocalAmountMajor = useMemo(() => {
    if (verifiedQuotation) {
      return verifiedQuotation.depositAmount;
    }
    if (selectedItem.id === "custom-invoice") {
      const parsed = Number(customAmount);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    }
    return selectedItem.amountMajor ?? 0;
  }, [verifiedQuotation, selectedItem, customAmount]);

  function formatWithCurrency(amount: number, currencyCode: string): string {
    if (currencyCode === pricing.currencyCode) {
      return formatMoney(amount, { includeCode: true });
    }
    return formatRegionalMoney(
      amount,
      {
        locale: currencyCode === "INR" ? "en-IN" : "en-US",
        currencyCode,
        currencyDecimals: currencyCode === "JPY" || currencyCode === "KRW" ? 0 : 2,
      },
      { includeCode: true }
    );
  }

  async function handleCheckoutSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    setUnconfiguredGateway(false);

    if (!customerName.trim() || !customerEmail.trim()) {
      setErrorMsg(
        "Please enter your full name and email address for your payment receipt."
      );
      return;
    }

    const useAlternativeSettlement =
      !verifiedQuotation && !isLocalCurrencyDirectEnabled;

    if (useAlternativeSettlement) {
      if (!customerApprovedAltSettlement) {
        setErrorMsg(
          `Direct online Razorpay settlement for ${pricing.currencyCode} is pending merchant activation. Confirm explicit approval for written ${altSettlementCurrency} settlement below, or request a direct ${pricing.currencyCode} wire/Wise invoice.`
        );
        return;
      }
      const parsedAlt = Number(altSettlementAmount);
      if (!Number.isFinite(parsedAlt) || parsedAlt <= 0) {
        setErrorMsg(
          `Please enter the exact ${altSettlementCurrency} amount stated on your written TeraNova settlement quotation.`
        );
        return;
      }
    } else if (
      !verifiedQuotation &&
      selectedItem.id === "custom-invoice" &&
      displayLocalAmountMajor <= 0
    ) {
      setErrorMsg("Please enter a valid approved invoice amount.");
      return;
    }

    const submitCurrency = verifiedQuotation
      ? verifiedQuotation.settlementCurrency
      : useAlternativeSettlement
        ? altSettlementCurrency
        : pricing.currencyCode;

    const submitPlanId = verifiedQuotation
      ? "signed-quotation"
      : useAlternativeSettlement
        ? "custom-invoice"
        : selectedItem.id;

    const submitCustomAmount = useAlternativeSettlement
      ? Number(altSettlementAmount)
      : selectedItem.id === "custom-invoice"
        ? Number(customAmount)
        : undefined;

    setProcessing(true);
    try {
      const orderRes = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: submitPlanId,
          countryCode: verifiedQuotation
            ? verifiedQuotation.countryCode
            : pricing.isoCode,
          currency: submitCurrency,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          customerPhone: customerPhone.trim(),
          company: company.trim(),
          invoiceRef: invoiceRef.trim(),
          ...(typeof submitCustomAmount === "number"
            ? { customAmount: submitCustomAmount }
            : {}),
          ...(verifiedQuotation && quotationToken ? { quotationToken } : {}),
          ...(useAlternativeSettlement
            ? { approvedAlternativeSettlement: true }
            : {}),
        }),
      });

      const orderData = (await orderRes.json().catch(() => ({}))) as {
        ok?: boolean;
        code?: string;
        error?: string;
        orderId?: string;
        amountSubunits?: number;
        amountMajor?: number;
        currency?: PaymentCurrency;
        keyId?: string;
        itemLabel?: string;
      };

      if (
        !orderRes.ok ||
        !orderData.ok ||
        !orderData.orderId ||
        !orderData.keyId
      ) {
        if (
          orderRes.status === 503 ||
          orderData.code === "PAYMENT_NOT_CONFIGURED"
        ) {
          setUnconfiguredGateway(true);
        }
        setErrorMsg(
          orderData.error ||
            "Could not create a secure Razorpay order. Please check your details and try again."
        );
        setProcessing(false);
        return;
      }

      if (
        typeof window === "undefined" ||
        typeof window.Razorpay !== "function"
      ) {
        setErrorMsg(
          "Razorpay Checkout script is still loading. Please wait a second and click Pay again."
        );
        setProcessing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount:
          orderData.amountSubunits ?? Math.round(displayLocalAmountMajor * 100),
        currency: orderData.currency ?? submitCurrency,
        name: siteConfig.brandName,
        description: orderData.itemLabel ?? selectedItem.label,
        image: `${siteConfig.url}/images/brand/tn-shield-mark.png`,
        order_id: orderData.orderId,
        prefill: {
          name: customerName.trim(),
          email: customerEmail.trim(),
          contact: customerPhone.trim() || undefined,
        },
        notes: {
          planId: submitPlanId,
          countryCode: pricing.isoCode,
          company: company.trim() || "Direct Client",
          invoiceRef: invoiceRef.trim() || "Portal Payment",
        },
        theme: {
          color: "#D4AF37",
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
          },
        },
        handler: async (response: RazorpaySuccessPayload) => {
          try {
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                planId: submitPlanId,
                countryCode: verifiedQuotation
                  ? verifiedQuotation.countryCode
                  : pricing.isoCode,
                currency: orderData.currency ?? submitCurrency,
                amountMajor: orderData.amountMajor ?? displayLocalAmountMajor,
                customerName: customerName.trim(),
                customerEmail: customerEmail.trim(),
                company: company.trim(),
                invoiceRef: invoiceRef.trim(),
              }),
            });

            const verifyData = (await verifyRes.json().catch(() => ({}))) as {
              ok?: boolean;
              error?: string;
              paymentId?: string;
              orderId?: string;
              planLabel?: string;
              currency?: PaymentCurrency;
              amountMajor?: number;
              verifiedAt?: string;
            };

            if (!verifyRes.ok || !verifyData.ok) {
              setErrorMsg(
                verifyData.error ||
                  "Payment completed at Razorpay, but signature verification failed. Please share your Payment ID with TeraNova support."
              );
              setProcessing(false);
              return;
            }

            trackAnalyticsEvent("quote_requested", {
              conversion_source: "razorpay_payment_verified",
              currency: verifyData.currency ?? submitCurrency,
              plan_id: submitPlanId,
              country: pricing.isoCode,
            });

            setReceipt({
              paymentId: verifyData.paymentId ?? response.razorpay_payment_id,
              orderId: verifyData.orderId ?? response.razorpay_order_id,
              planLabel:
                verifyData.planLabel ??
                orderData.itemLabel ??
                selectedItem.label,
              currency: verifyData.currency ?? submitCurrency,
              amountMajor: verifyData.amountMajor ?? displayLocalAmountMajor,
              verifiedAt: verifyData.verifiedAt ?? new Date().toISOString(),
              customerName: customerName.trim(),
              customerEmail: customerEmail.trim(),
              invoiceRef: invoiceRef.trim() || "Approved Quotation Payment",
            });
          } catch {
            setErrorMsg(
              "Network interruption while verifying payment. Please contact TeraNova Infotech with your Razorpay confirmation email."
            );
          } finally {
            setProcessing(false);
          }
        },
      });

      rzp.on("payment.failed", (resp) => {
        setErrorMsg(
          resp.error?.description ||
            "Payment was declined or cancelled. You can retry with another card or UPI method."
        );
        setProcessing(false);
      });

      rzp.open();
    } catch {
      setErrorMsg(
        "A network error occurred while starting checkout. Please retry."
      );
      setProcessing(false);
    }
  }

  if (receipt) {
    return (
      <div className="gold-hero-panel mx-auto max-w-2xl rounded-3xl p-7 sm:p-10">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/45 bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="h-6 w-6" />
        </div>

        <h2 className="mt-5 font-display text-2xl font-bold text-white sm:text-3xl">
          Payment Verified &amp; Confirmed
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#D8DEE8]/88">
          Thank you, <strong className="text-white">{receipt.customerName}</strong>.
          Your Razorpay payment has been cryptographically verified on our server.
          Our engineering team will follow up in writing at{" "}
          <span className="text-[#00D9FF]">{receipt.customerEmail}</span> with your
          kickoff schedule.
        </p>

        <div className="mt-6 space-y-2.5 rounded-2xl border border-[#D4AF37]/25 bg-[#050814]/90 p-5 text-xs">
          <div className="flex justify-between gap-4 border-b border-[#F5F7FF]/10 pb-2">
            <span className="text-[#A4AEC4]">Package / Description</span>
            <span className="text-right font-semibold text-white">
              {receipt.planLabel}
            </span>
          </div>
          <div className="flex justify-between gap-4 border-b border-[#F5F7FF]/10 pb-2">
            <span className="text-[#A4AEC4]">Amount Paid</span>
            <span className="font-display text-sm font-bold text-[#00D9FF]">
              {formatWithCurrency(receipt.amountMajor, receipt.currency)}
            </span>
          </div>
          <div className="flex justify-between gap-4 border-b border-[#F5F7FF]/10 pb-2">
            <span className="text-[#A4AEC4]">Razorpay Payment ID</span>
            <span className="font-mono text-[#FFD36A]">{receipt.paymentId}</span>
          </div>
          <div className="flex justify-between gap-4 border-b border-[#F5F7FF]/10 pb-2">
            <span className="text-[#A4AEC4]">Razorpay Order ID</span>
            <span className="font-mono text-[#E2E8F8]">{receipt.orderId}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#A4AEC4]">Reference / Verified At</span>
            <span className="font-mono text-[#A4AEC4]">
              {receipt.invoiceRef} · {new Date(receipt.verifiedAt).toLocaleString()}
            </span>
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
              `Hi TeraNova Infotech, I just completed payment (${formatWithCurrency(
                receipt.amountMajor,
                receipt.currency
              )}) for ${receipt.planLabel}. Payment ID: ${receipt.paymentId}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Notify Engineering Desk on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  const wireInvoiceWhatsAppHref = getWhatsAppUrl(
    `Hi TeraNova Infotech, I would like a local-currency ${pricing.currencyCode} Bank Wire / Wise Invoice for ${selectedItem.label} (${formatMoney(
      displayLocalAmountMajor,
      { includeCode: true }
    )}) — Country: ${pricing.countryName}${
      invoiceRef ? ` · Ref: ${invoiceRef}` : ""
    }.`
  );

  const wireInvoiceMailHref = `mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(
    `${pricing.currencyCode} Wire / Wise Invoice Request — ${selectedItem.label}`
  )}&body=${encodeURIComponent(
    `Hello TeraNova Infotech,\n\nPlease issue a ${pricing.currencyCode} wire / Wise invoice for:\n• Country: ${pricing.countryName}\n• Item: ${selectedItem.label}\n• Quoted Amount: ${formatMoney(
      displayLocalAmountMajor,
      { includeCode: true }
    )}\n• Reference: ${invoiceRef || "Pending quote"}\n• Name: ${customerName}\n• Company: ${company}`
  )}`;

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onReady={() => setSdkLoaded(true)}
      />

      {!verifiedQuotation && (
        <div className="mb-8">
          <CountrySelector variant="banner" />
        </div>
      )}

      {/* Immutable Signed Quotation Banner */}
      {verifiedQuotation && (
        <div className="mb-8 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-5 text-xs text-emerald-100">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-display text-base font-bold text-white">
              <FileCheck2 className="h-5 w-5 text-emerald-400" />
              Verified Written Quotation: {verifiedQuotation.quoteId}
            </div>
            <span className="rounded-full border border-emerald-400/45 bg-emerald-500/20 px-3 py-0.5 font-mono text-[10px] font-semibold uppercase">
              Price &amp; Currency Locked
            </span>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-4">
            <div>
              <span className="text-emerald-200/75">Country</span>
              <div className="font-semibold text-white">
                {verifiedQuotation.countryName}
              </div>
            </div>
            <div>
              <span className="text-emerald-200/75">Agreed Total</span>
              <div className="font-semibold text-white">
                {verifiedQuotation.quotedCurrency}{" "}
                {verifiedQuotation.finalAmount.toLocaleString()}
                {verifiedQuotation.discountPercent > 0 &&
                  ` (${verifiedQuotation.discountPercent}% approved offer)`}
              </div>
            </div>
            <div>
              <span className="text-emerald-200/75">Exact 50% Kickoff</span>
              <div className="font-semibold text-[#FFD36A]">
                {verifiedQuotation.settlementCurrency}{" "}
                {verifiedQuotation.settlementDepositAmount.toLocaleString()}
              </div>
            </div>
            <div>
              <span className="text-emerald-200/75">Remaining 50% on Approval</span>
              <div className="font-semibold text-white">
                {verifiedQuotation.quotedCurrency}{" "}
                {verifiedQuotation.balanceAmount.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      )}

      <form
        onSubmit={handleCheckoutSubmit}
        className="grid gap-8 lg:grid-cols-12"
      >
        {/* Left: Package Selection & Billing Info */}
        <div className="space-y-7 lg:col-span-7">
          {!verifiedQuotation && (
            <div>
              <div className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#FFD36A] uppercase">
                1. Choose Approved Package, 50% Kickoff Advance or Written Invoice (
                {pricing.currencyCode})
              </div>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {catalog.map((item) => {
                  const active = item.id === planId;
                  const priceTag =
                    item.id === "custom-invoice"
                      ? "Enter Written Quote Amount"
                      : formatMoney(item.amountMajor ?? 0, {
                          includeCode: true,
                        });
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPlanId(item.id)}
                      className={cn(
                        "flex flex-col justify-between rounded-2xl border p-4 text-left transition-all",
                        active
                          ? "border-[#FFD36A] bg-[#D4AF37]/16 shadow-[0_0_24px_-10px_rgba(255,211,106,0.65)]"
                          : "border-[#F5F7FF]/12 bg-[#080F24]/75 hover:border-[#FFD36A]/45"
                      )}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[9.5px] tracking-wider text-[#00D9FF] uppercase">
                            {item.category}
                          </span>
                          {item.badge && (
                            <span className="rounded-full bg-[#FFD36A]/20 px-2 py-0.5 font-mono text-[9px] font-semibold text-[#FFD36A]">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 font-display text-sm font-bold text-white">
                          {item.label}
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#A4AEC4]">
                          {item.description}
                        </p>
                      </div>
                      <div className="mt-3 font-mono text-xs font-bold text-[#FFF1C6]">
                        {priceTag}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Custom Invoice Amount Field (when local currency IS directly enabled) */}
          {!verifiedQuotation &&
            isLocalCurrencyDirectEnabled &&
            selectedItem.id === "custom-invoice" && (
              <div className="rounded-2xl border border-[#00D9FF]/35 bg-[#00D9FF]/8 p-5">
                <label
                  htmlFor="pay-custom-amount"
                  className="block font-mono text-[11px] font-semibold tracking-[0.16em] text-[#00D9FF] uppercase"
                >
                  Approved Invoice / Milestone Amount ({pricing.currencyCode}) *
                </label>
                <input
                  id="pay-custom-amount"
                  type="number"
                  required
                  min={pricing.currencyCode === "INR" ? 1000 : 50}
                  max={pricing.currencyCode === "INR" ? 4000000 : 50000}
                  step="any"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder={pricing.currencyCode === "INR" ? "59999" : "1250"}
                  className="mt-2 w-full rounded-xl border border-[#F5C76B]/35 bg-[#050814] px-4 py-3 font-mono text-base text-white focus:border-[#00D9FF] focus:outline-none"
                />
                <p className="mt-1.5 text-[11px] text-[#A4AEC4]">
                  Enter the exact amount stated on your written TeraNova Infotech
                  quotation or milestone invoice.
                </p>
              </div>
            )}

          {/* Transparent Alternative Settlement Workflow (when local currency is NOT directly enabled on Razorpay yet) */}
          {!verifiedQuotation && !isLocalCurrencyDirectEnabled && (
            <div
              data-testid="alternative-settlement-panel"
              className="space-y-4 rounded-2xl border border-[#FFD36A]/45 bg-[#D4AF37]/10 p-5 sm:p-6"
            >
              <div className="flex items-start gap-3">
                <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#FFD36A]" />
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    Transparent {pricing.currencyCode} Settlement Options for{" "}
                    {pricing.countryName}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#E2E8F8]">
                    Your regional quote is{" "}
                    <strong className="text-[#FFD36A]">
                      {formatMoney(displayLocalAmountMajor, {
                        includeCode: true,
                      })}
                    </strong>
                    . Direct online Razorpay card checkout is currently verified
                    for{" "}
                    <strong className="text-white">
                      {enabledRazorpayCurrencies.join(" & ")}
                    </strong>{" "}
                    only — we{" "}
                    <strong>
                      never silently convert or charge you in another currency
                    </strong>
                    . Choose how you prefer to settle:
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#F5F7FF]/12 bg-[#050814]/85 p-4">
                  <div className="font-mono text-[10px] font-semibold tracking-wider text-[#00D9FF] uppercase">
                    Option A · Exact {pricing.currencyCode} Settlement
                  </div>
                  <div className="mt-1 font-display text-sm font-bold text-white">
                    Local-Currency Bank Wire / Wise Invoice
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#A4AEC4]">
                    Pay the exact agreed {pricing.currencyCode} amount via
                    SWIFT/IBAN/Wise local rails with zero surprise card FX.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a
                      href={wireInvoiceWhatsAppHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#25D366]/45 bg-[#25D366]/15 px-3 py-1.5 text-[11px] font-semibold text-[#86EFAC] hover:bg-[#25D366]/25"
                    >
                      <MessageCircle className="h-3 w-3" />
                      Request via WhatsApp
                    </a>
                    <a
                      href={wireInvoiceMailHref}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD36A]/40 bg-[#D4AF37]/15 px-3 py-1.5 text-[11px] font-semibold text-[#FFF1C6] hover:bg-[#D4AF37]/25"
                    >
                      <Mail className="h-3 w-3" />
                      Email Wire Request
                    </a>
                  </div>
                </div>

                <div className="rounded-xl border border-[#FFD36A]/30 bg-[#050814]/85 p-4">
                  <div className="font-mono text-[10px] font-semibold tracking-wider text-[#FFD36A] uppercase">
                    Option B · Written {altSettlementCurrency} Card Settlement
                  </div>
                  <div className="mt-1 font-display text-sm font-bold text-white">
                    Explicitly Approved Razorpay Card Checkout
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#A4AEC4]">
                    Only if your written TeraNova quotation specifies an agreed{" "}
                    {altSettlementCurrency} settlement equivalent:
                  </p>

                  <div className="mt-3 space-y-2">
                    <div className="flex gap-2">
                      <select
                        aria-label="Approved settlement currency"
                        value={altSettlementCurrency}
                        onChange={(e) => setAltSettlementCurrency(e.target.value)}
                        className="rounded-lg border border-[#F5C76B]/30 bg-[#080F24] px-2.5 py-1.5 font-mono text-xs text-white"
                      >
                        {enabledRazorpayCurrencies.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={altSettlementCurrency === "INR" ? 1000 : 50}
                        step="any"
                        placeholder={`Written ${altSettlementCurrency} amount`}
                        value={altSettlementAmount}
                        onChange={(e) => setAltSettlementAmount(e.target.value)}
                        className="w-full rounded-lg border border-[#F5C76B]/30 bg-[#080F24] px-3 py-1.5 font-mono text-xs text-white placeholder-[#A4AEC4]/60"
                      />
                    </div>

                    <label className="flex items-start gap-2 text-[11px] leading-snug text-[#E2E8F8]">
                      <input
                        type="checkbox"
                        checked={customerApprovedAltSettlement}
                        onChange={(e) =>
                          setCustomerApprovedAltSettlement(e.target.checked)
                        }
                        className="mt-0.5 h-3.5 w-3.5 accent-[#FFD36A]"
                      />
                      <span>
                        I explicitly approve settling my written quotation in{" "}
                        <strong>{altSettlementCurrency}</strong> via Razorpay at
                        the agreed amount entered above.
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Client Billing Details */}
          <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#080F24]/80 p-5 sm:p-6">
            <div className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#FFD36A] uppercase">
              2. Billing &amp; Receipt Details
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pay-name"
                  className="block text-xs font-medium text-[#FFF1C6]"
                >
                  Full Name *
                </label>
                <input
                  id="pay-name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Alex Mercer"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#050814] px-3.5 py-2.5 text-sm text-white placeholder-[#A4AEC4]/55 focus:border-[#00D9FF] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="pay-email"
                  className="block text-xs font-medium text-[#FFF1C6]"
                >
                  Email for Receipt *
                </label>
                <input
                  id="pay-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="alex@company.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#050814] px-3.5 py-2.5 text-sm text-white placeholder-[#A4AEC4]/55 focus:border-[#00D9FF] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="pay-company"
                  className="block text-xs font-medium text-[#FFF1C6]"
                >
                  Company / Brand Name
                </label>
                <input
                  id="pay-company"
                  type="text"
                  autoComplete="organization"
                  placeholder="Horizon Clinic Ltd"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#050814] px-3.5 py-2.5 text-sm text-white placeholder-[#A4AEC4]/55 focus:border-[#00D9FF] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="pay-phone"
                  className="block text-xs font-medium text-[#FFF1C6]"
                >
                  Phone / WhatsApp (Optional)
                </label>
                <input
                  id="pay-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+1 / +44 / +91..."
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#050814] px-3.5 py-2.5 text-sm text-white placeholder-[#A4AEC4]/55 focus:border-[#00D9FF] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="pay-ref"
                  className="block text-xs font-medium text-[#FFF1C6]"
                >
                  Accepted Quote / Invoice Reference ID
                </label>
                <input
                  id="pay-ref"
                  type="text"
                  placeholder="e.g. TN-Q-20261206-A1B2C3"
                  value={invoiceRef}
                  onChange={(e) => setInvoiceRef(e.target.value)}
                  readOnly={Boolean(verifiedQuotation)}
                  className="mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#050814] px-3.5 py-2.5 text-sm text-white placeholder-[#A4AEC4]/55 focus:border-[#00D9FF] focus:outline-none read-only:opacity-80"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Sticky Secure Order Summary */}
        <div className="lg:col-span-5">
          <div className="gold-hero-panel sticky top-28 rounded-3xl p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#FFD36A] uppercase">
                <CreditCard className="h-3.5 w-3.5" />
                Razorpay Secure Checkout
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-400">
                <Lock className="h-3 w-3" />
                PCI-DSS
              </span>
            </div>

            <h2 className="mt-4 font-display text-xl font-bold text-white">
              {verifiedQuotation
                ? `Quotation ${verifiedQuotation.quoteId}`
                : selectedItem.label}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#C5CEE0]">
              {verifiedQuotation
                ? `Exact 50% kickoff advance for ${verifiedQuotation.countryName} (${verifiedQuotation.packageId}).`
                : selectedItem.description}
            </p>

            <div className="my-5 border-y border-[#D4AF37]/20 py-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs text-[#A4AEC4]">
                  {isLocalCurrencyDirectEnabled
                    ? "Total Due Now"
                    : "Regional Quote Amount"}
                </span>
                <span className="font-display text-3xl font-bold text-white">
                  {verifiedQuotation
                    ? formatWithCurrency(
                        verifiedQuotation.settlementDepositAmount,
                        verifiedQuotation.settlementCurrency
                      )
                    : formatMoney(displayLocalAmountMajor, {
                        includeCode: true,
                      })}
                </span>
              </div>

              {!verifiedQuotation &&
                !isLocalCurrencyDirectEnabled &&
                customerApprovedAltSettlement &&
                Number(altSettlementAmount) > 0 && (
                  <div className="mt-2 flex items-baseline justify-between rounded-lg border border-[#FFD36A]/30 bg-[#050814]/80 px-3 py-2 text-xs">
                    <span className="text-[#FFD36A]">
                      Approved {altSettlementCurrency} Settlement
                    </span>
                    <strong className="font-mono text-white">
                      {formatWithCurrency(
                        Number(altSettlementAmount),
                        altSettlementCurrency
                      )}
                    </strong>
                  </div>
                )}

              <div className="mt-2 text-[11px] text-[#A4AEC4]">
                {pricing.taxDisplay.shortLabel}
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-950/40 p-3.5 text-xs leading-relaxed text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <div>
                  <p>{errorMsg}</p>
                  {unconfiguredGateway && (
                    <a
                      href={wireInvoiceWhatsAppHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#86EFAC] underline"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Request Payment Link on WhatsApp
                    </a>
                  )}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={
                processing ||
                (!verifiedQuotation &&
                  !isLocalCurrencyDirectEnabled &&
                  !customerApprovedAltSettlement)
              }
              className="btn-teranova-gradient flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Initializing Razorpay Checkout...
                </>
              ) : isLocalCurrencyDirectEnabled ? (
                <>
                  Pay{" "}
                  {verifiedQuotation
                    ? formatWithCurrency(
                        verifiedQuotation.settlementDepositAmount,
                        verifiedQuotation.settlementCurrency
                      )
                    : formatMoney(displayLocalAmountMajor, {
                        includeCode: true,
                      })}{" "}
                  via Razorpay
                  <ArrowRight className="h-4 w-4" />
                </>
              ) : customerApprovedAltSettlement &&
                Number(altSettlementAmount) > 0 ? (
                <>
                  Pay Approved{" "}
                  {formatWithCurrency(
                    Number(altSettlementAmount),
                    altSettlementCurrency
                  )}{" "}
                  via Razorpay
                  <ArrowRight className="h-4 w-4" />
                </>
              ) : (
                <>Select Wire Invoice or Approve {altSettlementCurrency} Settlement</>
              )}
            </button>

            <div className="mt-4 space-y-2 text-[11px] text-[#A4AEC4]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#00D9FF]" />
                <span>
                  Server-authoritative totals, strict currency validation &amp;
                  HMAC-SHA256 verification.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#FFD36A]" />
                <span>
                  Haven&apos;t reviewed a homepage concept yet?{" "}
                  <Link
                    href={`/contact?intent=free-homepage-demo&country=${encodeURIComponent(
                      pricing.countryName
                    )}`}
                    className="text-[#00D9FF] underline"
                  >
                    Get Your Free Personalised Homepage Demo
                  </Link>
                </span>
              </div>
            </div>

            {!sdkLoaded && (
              <div className="mt-3 font-mono text-[10px] text-[#A4AEC4]/70">
                Loading Razorpay Checkout SDK...
              </div>
            )}
          </div>
        </div>
      </form>
    </>
  );
}
