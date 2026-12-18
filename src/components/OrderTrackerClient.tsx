"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { buildWhatsAppUrl, formatMenuPrice, formatNaira, RESTAURANT } from "@/data/restaurant";
import {
  getCustomerStatusLabel,
  getLifecycleSteps,
  isTerminalOrderStatus,
  PAYMENT_STATUS_LABELS,
  type OrderStatus,
  type PublicOrderTrackingView,
} from "@/lib/orderLifecycle";

const LAST_TRACKED_STORAGE_KEY = "timeless_last_tracked_order_v1";

function formatTimestamp(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-NG", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export function OrderTrackerClient() {
  const params = useParams<{ orderReference?: string }>();
  const searchParams = useSearchParams();

  const routeReference =
    typeof params?.orderReference === "string" ? decodeURIComponent(params.orderReference) : "";
  const urlToken = searchParams.get("token")?.trim() ?? "";
  const urlReference = searchParams.get("reference")?.trim() ?? "";
  const effectiveInitialRef = routeReference || urlReference;

  const [referenceInput, setReferenceInput] = useState(effectiveInitialRef);
  const [phoneInput, setPhoneInput] = useState("");
  const [activeToken, setActiveToken] = useState(urlToken);
  const [verifiedReference, setVerifiedReference] = useState(
    effectiveInitialRef && urlToken ? effectiveInitialRef : ""
  );

  const [order, setOrder] = useState<PublicOrderTrackingView | null>(null);
  const [loading, setLoading] = useState(Boolean(effectiveInitialRef && urlToken));
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const fetchOrder = useCallback(
    async (
      creds: { reference: string; token?: string; phone?: string },
      background = false
    ) => {
      if (!background) setLoading(true);
      else setRefreshing(true);
      setError(null);

      try {
        const qs = new URLSearchParams({ reference: creds.reference.trim() });
        if (creds.token) qs.set("token", creds.token.trim());
        if (creds.phone) qs.set("phone", creds.phone.trim());

        const res = await fetch(`/api/orders/track?${qs.toString()}`, {
          cache: "no-store",
        });
        const data = (await res.json()) as {
          ok: boolean;
          order?: PublicOrderTrackingView;
          message?: string;
        };

        if (!res.ok || !data.ok || !data.order) {
          if (!background) {
            setOrder(null);
            setError(data.message || "Could not verify order tracking details.");
          }
          return;
        }

        setOrder(data.order);
        setVerifiedReference(data.order.reference);
        setLastSyncedAt(new Date().toISOString());

        try {
          sessionStorage.setItem(
            LAST_TRACKED_STORAGE_KEY,
            JSON.stringify({
              reference: data.order.reference,
              token: creds.token || undefined,
              phone: creds.phone || undefined,
            })
          );
        } catch {
          // Ignore storage quota / private mode issues
        }
      } catch {
        if (!background) {
          setError("Network error while checking order status. Please try again.");
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  // Restore verified credentials or auto-load direct tracking URL on mount
  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      let targetRef = effectiveInitialRef;
      let targetToken = urlToken;
      let targetPhone = "";

      if (!targetRef || !targetToken) {
        try {
          const saved = sessionStorage.getItem(LAST_TRACKED_STORAGE_KEY);
          if (saved) {
            const parsed = JSON.parse(saved) as {
              reference?: string;
              token?: string;
              phone?: string;
            };
            targetRef = effectiveInitialRef || parsed.reference || "";
            if (targetRef && parsed.reference === targetRef) {
              targetToken = targetToken || parsed.token || "";
              targetPhone = parsed.phone || "";
            }
          }
        } catch {
          // Ignore storage read failures
        }
      }

      if (!targetRef || (!targetToken && !targetPhone)) return;

      const qs = new URLSearchParams({ reference: targetRef.trim() });
      if (targetToken) qs.set("token", targetToken.trim());
      if (targetPhone) qs.set("phone", targetPhone.trim());

      try {
        const res = await fetch(`/api/orders/track?${qs.toString()}`, {
          cache: "no-store",
        });
        const data = (await res.json()) as {
          ok: boolean;
          order?: PublicOrderTrackingView;
          message?: string;
        };
        if (!active) return;

        setReferenceInput(targetRef);
        if (targetToken) setActiveToken(targetToken);
        if (targetPhone) setPhoneInput(targetPhone);

        if (res.ok && data.ok && data.order) {
          setOrder(data.order);
          setVerifiedReference(data.order.reference);
          setLastSyncedAt(new Date().toISOString());
        } else if (urlToken) {
          setError(data.message || "Could not verify order tracking link.");
        }
      } catch {
        if (active && urlToken) {
          setError("Network error while verifying order status.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadInitial();
    return () => {
      active = false;
    };
  }, [effectiveInitialRef, urlToken]);

  // Controlled periodic polling fallback (15s) until terminal state or unmounted
  useEffect(() => {
    if (!order || !verifiedReference || isTerminalOrderStatus(order.orderStatus)) {
      return;
    }

    const interval = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      void fetchOrder(
        {
          reference: verifiedReference,
          token: activeToken || undefined,
          phone: phoneInput || undefined,
        },
        true
      );
    }, 15000);

    return () => window.clearInterval(interval);
  }, [order, verifiedReference, activeToken, phoneInput, fetchOrder]);

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    const refTrimmed = referenceInput.trim();
    const phoneTrimmed = phoneInput.trim();
    if (!refTrimmed || !phoneTrimmed) {
      setError("Enter both your Order Reference (ORD-...) and the phone number used at checkout.");
      return;
    }
    setActiveToken("");
    await fetchOrder({ reference: refTrimmed, phone: phoneTrimmed }, false);
  };

  const lifecycleSteps = order ? getLifecycleSteps(order.fulfillmentType) : [];
  const stepTimestamps = new Map<OrderStatus, string>();
  if (order) {
    for (const entry of order.statusHistory) {
      stepTimestamps.set(entry.status, entry.timestamp);
    }
  }

  const currentStepIndex = order
    ? lifecycleSteps.findIndex((step) => step.status === order.orderStatus)
    : -1;
  const isCancelledOrRejected =
    order?.orderStatus === "CANCELLED" || order?.orderStatus === "REJECTED";

  return (
    <div className="space-y-8">
      {/* Verification Lookup Bar */}
      <form
        onSubmit={handleLookup}
        className="border border-white/10 bg-[#090808] p-6 sm:p-8 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="eyebrow text-[#fdd835]">Order Lookup &amp; Verification</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">
              Verify your order reference
            </h2>
          </div>
          {order && (
            <button
              type="button"
              onClick={() =>
                void fetchOrder(
                  {
                    reference: order.reference,
                    token: activeToken || undefined,
                    phone: phoneInput || undefined,
                  },
                  true
                )
              }
              disabled={refreshing}
              className="border border-white/20 px-4 py-2 text-xs uppercase tracking-[0.12em] text-white hover:border-[#f4161c] disabled:opacity-50"
            >
              {refreshing ? "Syncing..." : "Refresh status"}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label htmlFor="track-ref" className="eyebrow mb-2 block text-white/80">
              Order Reference
            </label>
            <input
              id="track-ref"
              type="text"
              required
              value={referenceInput}
              onChange={(e) => setReferenceInput(e.target.value)}
              placeholder="e.g. ORD-M5X9A2"
              className="w-full border border-white/15 bg-[#010200] px-4 py-3 text-sm uppercase text-white placeholder:normal-case placeholder:text-white/35 focus:border-[#f4161c] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-5">
            <label htmlFor="track-phone" className="eyebrow mb-2 block text-white/80">
              Checkout Phone Number {activeToken ? "(Optional with tracking link)" : "*"}
            </label>
            <input
              id="track-phone"
              type="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="Phone number entered at checkout"
              className="w-full border border-white/15 bg-[#010200] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#f4161c] focus:outline-none"
            />
          </div>

          <div className="flex items-end sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full border border-[#f4161c] bg-[#a40b07] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#f4161c] disabled:opacity-50"
            >
              {loading ? "Checking..." : "Track Order"}
            </button>
          </div>
        </div>

        <p className="text-xs text-white/55">
          For customer privacy, order details only appear after verifying either your secure checkout tracking link or the phone number entered when placing the order.
        </p>

        {error && (
          <div role="alert" className="border border-[#f4161c] bg-[#f4161c]/10 p-4 text-sm text-white">
            {error}
          </div>
        )}
      </form>

      {/* Loading Skeleton */}
      {loading && !order && (
        <div className="border border-white/10 bg-[#090808] p-8 text-sm text-[#c7c7c7]">
          Retrieving verified order status...
        </div>
      )}

      {/* Active Order Tracking Display */}
      {order && (
        <div className="space-y-8">
          {/* Top Status Summary Card */}
          <section className="border border-white/15 bg-[#090808] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <p className="eyebrow text-[#fdd835]">
                  {order.reference} · {order.fulfillmentType.toUpperCase()}
                </p>
                <h3 className="mt-2 font-display text-3xl font-bold text-white">
                  {getCustomerStatusLabel(order.orderStatus, order.fulfillmentType)}
                </h3>
                <p className="mt-1 text-xs text-[#c7c7c7]">
                  Placed {formatTimestamp(order.createdAt)} · Last updated{" "}
                  {formatTimestamp(order.updatedAt)}
                </p>
              </div>

              <div className="flex flex-col items-start gap-2 sm:items-end">
                <span
                  className={`border px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] ${
                    order.paymentStatus === "PAID"
                      ? "border-emerald-500/60 bg-emerald-950/40 text-emerald-300"
                      : order.paymentStatus === "FAILED"
                      ? "border-[#f4161c]/60 bg-[#f4161c]/10 text-[#f4161c]"
                      : "border-[#fdd835]/50 bg-[#fdd835]/10 text-[#fdd835]"
                  }`}
                >
                  {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                </span>

                {!isTerminalOrderStatus(order.orderStatus) ? (
                  <span className="text-[11px] text-emerald-300">
                    ● Auto-syncing every 15s{lastSyncedAt ? "" : ""}
                  </span>
                ) : (
                  <span className="text-[11px] text-white/50">Order lifecycle complete</span>
                )}
              </div>
            </div>

            {order.estimatedTimeNote &&
              !isTerminalOrderStatus(order.orderStatus) &&
              order.orderStatus !== "DELIVERED" &&
              order.orderStatus !== "COLLECTED" && (
              <div className="border border-[#fdd835]/40 bg-[#fdd835]/10 px-4 py-3 text-sm text-[#fdd835]">
                <strong className="uppercase tracking-[0.1em] text-xs">
                  Estimated Prep / Delivery Note:
                </strong>{" "}
                <span className="text-white">{order.estimatedTimeNote}</span>
              </div>
            )}

            {isCancelledOrRejected && (
              <div className="border border-[#f4161c] bg-[#f4161c]/10 px-5 py-4 space-y-1">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#f4161c]">
                  {order.orderStatus === "REJECTED" ? "Order Declined" : "Order Cancelled"}
                </p>
                <p className="text-sm text-white">
                  {order.rejectionReason
                    ? `Reason: ${order.rejectionReason}`
                    : "This order is no longer active. Contact TIMELESS RESTAURANT below if you have questions."}
                </p>
              </div>
            )}

            {/* Mobile-First Progress Timeline */}
            {!isCancelledOrRejected && (
              <ol aria-label="Order progress timeline" className="space-y-4">
                {lifecycleSteps.map((step, index) => {
                  const isDone =
                    currentStepIndex >= 0 &&
                    (index < currentStepIndex ||
                      (index === currentStepIndex && step.status === "COMPLETED"));
                  const isCurrent =
                    index === currentStepIndex && step.status !== "COMPLETED";
                  const recordedAt = stepTimestamps.get(step.status);

                  return (
                    <li
                      key={step.status}
                      className={`flex items-start gap-4 border p-4 transition-colors ${
                        isCurrent
                          ? "border-[#f4161c] bg-[#a40b07]/15"
                          : isDone
                          ? "border-emerald-500/35 bg-emerald-950/15"
                          : "border-white/10 bg-[#010200]/70 opacity-65"
                      }`}
                    >
                      <div
                        aria-hidden="true"
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border text-xs font-bold ${
                          isDone
                            ? "border-emerald-400 bg-emerald-500 text-black"
                            : isCurrent
                            ? "border-[#f4161c] bg-[#f4161c] text-white"
                            : "border-white/25 bg-[#090808] text-white/60"
                        }`}
                      >
                        {isDone ? "✓" : index + 1}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-display text-base font-bold text-white">
                            {step.label}
                          </p>
                          {recordedAt && (
                            <span className="text-[11px] text-[#c7c7c7]">
                              {formatTimestamp(recordedAt)}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[#c7c7c7]">{step.description}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          {/* Two-Column Breakdown: Items + Fulfillment & Audit History */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <section className="border border-white/10 bg-[#090808] p-6 sm:p-8 lg:col-span-6 space-y-5">
              <h3 className="font-display text-xl font-bold text-white">
                Ordered meals &amp; totals
              </h3>
              <ul className="divide-y divide-white/10 text-sm">
                {order.items.map((item) => (
                  <li key={`${item.itemId}-${item.variationId ?? "std"}`} className="flex justify-between py-3">
                    <span className="text-[#c7c7c7]">
                      {item.name}
                      {item.variationName ? ` (${item.variationName})` : ""} × {item.quantity}
                    </span>
                    <span className="font-medium text-white">
                      {formatMenuPrice(item.lineTotalNaira)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="space-y-2 border-t border-white/10 pt-4 text-sm">
                <div className="flex justify-between text-[#c7c7c7]">
                  <dt>Subtotal</dt>
                  <dd className="text-white">{formatNaira(order.subtotalNaira)}</dd>
                </div>
                {order.takeawayFeeNaira > 0 && (
                  <div className="flex justify-between text-[#c7c7c7]">
                    <dt>Takeaway Pack × {order.takeawayQuantity ?? 1}</dt>
                    <dd className="text-white">{formatNaira(order.takeawayFeeNaira)}</dd>
                  </div>
                )}
                {order.fulfillmentType === "delivery" && (
                  <div className="flex justify-between text-[#c7c7c7]">
                    <dt>Delivery Fee</dt>
                    <dd className="text-white">
                      {order.deliveryFeeNaira !== null
                        ? formatNaira(order.deliveryFeeNaira)
                        : "Confirmed on dispatch"}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-white/10 pt-3 font-display text-lg font-bold text-white">
                  <dt>Order Total</dt>
                  <dd>{formatNaira(order.totalNaira)}</dd>
                </div>
              </dl>

              <div className="border-t border-white/10 pt-4 text-xs space-y-1.5 text-[#c7c7c7]">
                <p>
                  <strong className="text-white">Customer:</strong> {order.customerName}
                </p>
                <p>
                  <strong className="text-white">Fulfillment:</strong>{" "}
                  {order.fulfillmentType === "delivery" ? "Osogbo Delivery" : "Restaurant Pickup"}
                </p>
                {order.deliveryAddress && (
                  <p>
                    <strong className="text-white">Delivery Address:</strong>{" "}
                    {order.deliveryAddress}
                  </p>
                )}
                {order.notes && (
                  <p>
                    <strong className="text-white">Notes:</strong> {order.notes}
                  </p>
                )}
              </div>
            </section>

            <section className="border border-white/10 bg-[#090808] p-6 sm:p-8 lg:col-span-6 space-y-5">
              <h3 className="font-display text-xl font-bold text-white">
                Status activity &amp; support
              </h3>

              <ul className="space-y-3 border-b border-white/10 pb-5 text-xs">
                {[...order.statusHistory].reverse().map((entry, idx) => (
                  <li
                    key={`${entry.timestamp}-${idx}`}
                    className="border-l-2 border-[#f4161c] pl-3 py-1"
                  >
                    <p className="font-medium text-white">
                      {getCustomerStatusLabel(entry.status, order.fulfillmentType)}
                    </p>
                    {entry.note && <p className="mt-0.5 text-[#c7c7c7]">{entry.note}</p>}
                    <p className="mt-0.5 text-white/50">
                      {formatTimestamp(entry.timestamp)} · {entry.actor}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="space-y-3">
                <p className="text-xs leading-relaxed text-[#c7c7c7]">
                  Need help with {order.reference} at {RESTAURANT.address}? Message our kitchen directly on WhatsApp or call us:
                </p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={buildWhatsAppUrl(
                      `Hello TIMELESS RESTAURANT, I am checking on my order ${order.reference} (Current Status: ${getCustomerStatusLabel(order.orderStatus, order.fulfillmentType)}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border border-[#f4161c] bg-[#a40b07] px-5 py-3 text-xs font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#f4161c]"
                  >
                    Check via WhatsApp ↗
                  </a>
                  <a
                    href={RESTAURANT.phoneHref}
                    className="border border-white/20 bg-[#010200] px-5 py-3 text-xs font-medium uppercase tracking-[0.12em] text-white transition-colors hover:border-white/50"
                  >
                    Call Us
                  </a>
                  <Link
                    href="/menu"
                    className="border border-white/15 px-5 py-3 text-xs uppercase tracking-[0.12em] text-[#c7c7c7] hover:text-white"
                  >
                    Menu
                  </Link>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
