"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Globe2,
  Loader2,
  Lock,
  MessageCircle,
  Printer,
  ShieldCheck,
} from "lucide-react";
import {
  RAZORPAY_CATALOG,
  type PaymentCurrency,
} from "@/lib/razorpay";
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
  on: (event: string, handler: (resp: { error?: { description?: string } }) => void) => void;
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
  initialCurrency = "USD",
  initialAmount = "",
  initialRef = "",
}: {
  initialPlanId?: string;
  initialCurrency?: PaymentCurrency;
  initialAmount?: string;
  initialRef?: string;
}) {
  const validInitialPlan = RAZORPAY_CATALOG.some((c) => c.id === initialPlanId)
    ? initialPlanId
    : "business-accelerator-deposit";

  const [planId, setPlanId] = useState<string>(validInitialPlan);
  const [currency, setCurrency] = useState<PaymentCurrency>(initialCurrency);
  const [customAmount, setCustomAmount] = useState<string>(initialAmount || "1000");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [company, setCompany] = useState("");
  const [invoiceRef, setInvoiceRef] = useState(initialRef);
  const [sdkLoaded, setSdkLoaded] = useState(false);

  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [unconfiguredGateway, setUnconfiguredGateway] = useState(false);
  const [receipt, setReceipt] = useState<VerifiedReceipt | null>(null);

  const selectedItem = useMemo(
    () => RAZORPAY_CATALOG.find((item) => item.id === planId) ?? RAZORPAY_CATALOG[0],
    [planId]
  );

  const displayAmountMajor = useMemo(() => {
    if (selectedItem.id === "custom-invoice") {
      const parsed = Number(customAmount);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    }
    return currency === "USD"
      ? (selectedItem.amountUsd ?? 0)
      : (selectedItem.amountInr ?? 0);
  }, [selectedItem, currency, customAmount]);

  function formatMoney(amount: number, curr: PaymentCurrency): string {
    if (curr === "INR") {
      return `₹${amount.toLocaleString("en-IN")}`;
    }
    return `$${amount.toLocaleString("en-US")} USD`;
  }

  async function handleCheckoutSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    setUnconfiguredGateway(false);

    if (!customerName.trim() || !customerEmail.trim()) {
      setErrorMsg("Please enter your full name and email address for your payment receipt.");
      return;
    }

    if (selectedItem.id === "custom-invoice" && displayAmountMajor <= 0) {
      setErrorMsg("Please enter a valid invoice amount.");
      return;
    }

    setProcessing(true);
    try {
      const orderRes = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedItem.id,
          currency,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          customerPhone: customerPhone.trim(),
          company: company.trim(),
          invoiceRef: invoiceRef.trim(),
          ...(selectedItem.id === "custom-invoice"
            ? { customAmount: Number(customAmount) }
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
        itemDescription?: string;
      };

      if (!orderRes.ok || !orderData.ok || !orderData.orderId || !orderData.keyId) {
        if (orderRes.status === 503 || orderData.code === "PAYMENT_NOT_CONFIGURED") {
          setUnconfiguredGateway(true);
        }
        setErrorMsg(
          orderData.error ||
            "Could not create a secure Razorpay order. Please check your details and try again."
        );
        setProcessing(false);
        return;
      }

      if (typeof window === "undefined" || typeof window.Razorpay !== "function") {
        setErrorMsg(
          "Razorpay Checkout script is still loading. Please wait a second and click Pay again."
        );
        setProcessing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountSubunits ?? Math.round(displayAmountMajor * 100),
        currency: orderData.currency ?? currency,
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
          planId: selectedItem.id,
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
                planId: selectedItem.id,
                currency: orderData.currency ?? currency,
                amountMajor: orderData.amountMajor ?? displayAmountMajor,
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
              currency: verifyData.currency ?? currency,
              plan_id: selectedItem.id,
            });

            setReceipt({
              paymentId: verifyData.paymentId ?? response.razorpay_payment_id,
              orderId: verifyData.orderId ?? response.razorpay_order_id,
              planLabel: verifyData.planLabel ?? selectedItem.label,
              currency: verifyData.currency ?? currency,
              amountMajor: verifyData.amountMajor ?? displayAmountMajor,
              verifiedAt: verifyData.verifiedAt ?? new Date().toISOString(),
              customerName: customerName.trim(),
              customerEmail: customerEmail.trim(),
              invoiceRef: invoiceRef.trim() || "Direct Portal Payment",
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
      setErrorMsg("A network error occurred while starting checkout. Please retry.");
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
            <span className="text-right font-semibold text-white">{receipt.planLabel}</span>
          </div>
          <div className="flex justify-between gap-4 border-b border-[#F5F7FF]/10 pb-2">
            <span className="text-[#A4AEC4]">Amount Paid</span>
            <span className="font-display text-sm font-bold text-[#00D9FF]">
              {formatMoney(receipt.amountMajor, receipt.currency)}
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
              `Hi TeraNova Infotech, I just completed payment (${formatMoney(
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

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onReady={() => setSdkLoaded(true)}
      />

      <form onSubmit={handleCheckoutSubmit} className="grid gap-8 lg:grid-cols-12">
        {/* Left: Package Selection & Billing Info */}
        <div className="space-y-7 lg:col-span-7">
          {/* Currency Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/25 bg-[#080F24]/85 p-4">
            <div className="flex items-center gap-2 text-xs text-[#E2E8F8]">
              <Globe2 className="h-4 w-4 text-[#00D9FF]" />
              <span>Select Checkout Currency</span>
            </div>
            <div
              role="group"
              aria-label="Select payment currency"
              className="inline-flex rounded-full border border-[#F5F7FF]/15 bg-[#050814] p-1"
            >
              {(["USD", "INR"] as const).map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => setCurrency(curr)}
                  className={cn(
                    "rounded-full px-4 py-1 text-xs font-semibold transition-all",
                    currency === curr
                      ? "bg-[#FFD36A] text-[#05070D]"
                      : "text-[#A4AEC4] hover:text-white"
                  )}
                >
                  {curr === "USD" ? "USD · International Cards" : "INR · UPI / Cards / NetBanking"}
                </button>
              ))}
            </div>
          </div>

          {/* Package / Milestone Picker */}
          <div>
            <div className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#FFD36A] uppercase">
              1. Choose Package, Deposit or Custom Invoice
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {RAZORPAY_CATALOG.map((item) => {
                const active = item.id === planId;
                const priceTag =
                  item.id === "custom-invoice"
                    ? "Enter Approved Amount"
                    : formatMoney(
                        currency === "USD" ? (item.amountUsd ?? 0) : (item.amountInr ?? 0),
                        currency
                      );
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

          {/* Custom Invoice Amount Field (shown only when custom-invoice selected) */}
          {selectedItem.id === "custom-invoice" && (
            <div className="rounded-2xl border border-[#00D9FF]/35 bg-[#00D9FF]/8 p-5">
              <label
                htmlFor="pay-custom-amount"
                className="block font-mono text-[11px] font-semibold tracking-[0.16em] text-[#00D9FF] uppercase"
              >
                Approved Invoice / Milestone Amount ({currency}) *
              </label>
              <input
                id="pay-custom-amount"
                type="number"
                required
                min={currency === "USD" ? 50 : 1000}
                max={currency === "USD" ? 25000 : 2000000}
                step="any"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder={currency === "USD" ? "1500" : "85000"}
                className="mt-2 w-full rounded-xl border border-[#F5C76B]/35 bg-[#050814] px-4 py-3 font-mono text-base text-white focus:border-[#00D9FF] focus:outline-none"
              />
              <p className="mt-1.5 text-[11px] text-[#A4AEC4]">
                Enter the exact amount stated on your written TeraNova Infotech quote or
                milestone invoice.
              </p>
            </div>
          )}

          {/* Client Billing Details */}
          <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#080F24]/80 p-5 sm:p-6">
            <div className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#FFD36A] uppercase">
              2. Billing &amp; Receipt Details
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pay-name" className="block text-xs font-medium text-[#FFF1C6]">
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
                <label htmlFor="pay-email" className="block text-xs font-medium text-[#FFF1C6]">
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
                <label htmlFor="pay-company" className="block text-xs font-medium text-[#FFF1C6]">
                  Company / Brand Name
                </label>
                <input
                  id="pay-company"
                  type="text"
                  autoComplete="organization"
                  placeholder="Horizon Studio Ltd"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#050814] px-3.5 py-2.5 text-sm text-white placeholder-[#A4AEC4]/55 focus:border-[#00D9FF] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="pay-phone" className="block text-xs font-medium text-[#FFF1C6]">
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
                <label htmlFor="pay-ref" className="block text-xs font-medium text-[#FFF1C6]">
                  Quote / Invoice Reference ID (Optional)
                </label>
                <input
                  id="pay-ref"
                  type="text"
                  placeholder="e.g. TN-Q-2026-014 or Project Name"
                  value={invoiceRef}
                  onChange={(e) => setInvoiceRef(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#050814] px-3.5 py-2.5 text-sm text-white placeholder-[#A4AEC4]/55 focus:border-[#00D9FF] focus:outline-none"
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
              {selectedItem.label}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#C5CEE0]">
              {selectedItem.description}
            </p>

            <div className="my-5 border-y border-[#D4AF37]/20 py-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-[#A4AEC4]">Total Due Now</span>
                <span className="font-display text-3xl font-bold text-white">
                  {formatMoney(displayAmountMajor, currency)}
                </span>
              </div>
              <div className="mt-2 text-[11px] text-[#A4AEC4]">
                {currency === "USD"
                  ? "International Visa, Mastercard & Amex supported via Razorpay."
                  : "UPI, Indian Credit/Debit Cards, NetBanking & Wallets supported via Razorpay."}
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
                      href={getWhatsAppUrl(
                        `Hi TeraNova Infotech, I would like to request a direct Razorpay payment link for ${selectedItem.label} (${formatMoney(
                          displayAmountMajor,
                          currency
                        )}).`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#86EFAC] underline"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Request Instant Payment Link on WhatsApp
                    </a>
                  )}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={processing}
              className="btn-teranova-gradient flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Initializing Razorpay Checkout...
                </>
              ) : (
                <>
                  Pay {formatMoney(displayAmountMajor, currency)} via Razorpay
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <div className="mt-4 space-y-2 text-[11px] text-[#A4AEC4]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#00D9FF]" />
                <span>
                  Server-side HMAC-SHA256 signature verification &amp; encrypted card
                  processing by Razorpay.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#FFD36A]" />
                <span>
                  Need a custom written quotation first?{" "}
                  <Link href="/contact" className="text-[#00D9FF] underline">
                    Request Scope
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
