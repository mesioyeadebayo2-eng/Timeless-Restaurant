"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  buildWhatsAppUrl,
  formatMenuPrice,
  formatNaira,
  FREE_ITEM_PAID_MEAL_MESSAGE,
  hasFreeItemsWithoutPaidMeal,
  RESTAURANT,
  TAKEAWAY_CONTAINER_IMAGE,
} from "@/data/restaurant";
import type { StoredOrder } from "@/lib/store";
import { validateCheckoutInput, type ValidationErrors, type CheckoutInput } from "@/lib/validation";
import { useCart } from "./CartProvider";

export function CheckoutClient() {
  const {
    cartItems,
    hasUnavailableCartItems,
    subtotalNaira,
    takeawayEnabled,
    takeawayUnitFeeNaira,
    takeawayQuantity,
    setTakeawayQuantity,
    takeawayFeeNaira,
    deliveryFeeNaira,
    totalNaira,
    updateQuantity,
    removeItem,
    clearCart,
    refreshMenu,
  } = useCart();

  useEffect(() => {
    void refreshMenu();
  }, [refreshMenu]);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [fulfillmentType, setFulfillmentType] = useState<"pickup" | "delivery">("pickup");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<ValidationErrors<keyof CheckoutInput>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedOrder, setSubmittedOrder] = useState<{
    order: StoredOrder;
    trackingUrl: string;
    emailSent: boolean;
    message: string;
  } | null>(null);
  const analyticsPingedRef = useRef(false);

  useEffect(() => {
    if (cartItems.length > 0 && !analyticsPingedRef.current) {
      analyticsPingedRef.current = true;
      fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventType: "checkout_start" }),
        keepalive: true,
      }).catch(() => {});
    }
  }, [cartItems.length]);

  const needsPaidMeal = hasFreeItemsWithoutPaidMeal(cartItems);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (hasUnavailableCartItems) {
      setServerError(
        "One or more items in your cart are currently Out of Stock. Please remove them before submitting your order."
      );
      return;
    }

    if (needsPaidMeal) {
      setServerError(FREE_ITEM_PAID_MEAL_MESSAGE);
      return;
    }

    const payloadInput = {
      customerName,
      customerPhone,
      customerEmail,
      fulfillmentType,
      deliveryAddress,
      notes,
      ...(takeawayEnabled ? { takeawayQuantity } : {}),
      items: cartItems.map((i) => ({
        itemId: i.id,
        ...(i.variationId ? { variationId: i.variationId } : {}),
        quantity: i.quantity,
      })),
    };

    const check = validateCheckoutInput(payloadInput as unknown as Record<string, unknown>);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(check.data),
      });
      const json = (await response.json()) as {
        ok: boolean;
        order?: StoredOrder;
        trackingUrl?: string;
        emailSent?: boolean;
        message: string;
        errors?: ValidationErrors<keyof CheckoutInput>;
      };

      if (!response.ok || !json.ok || !json.order) {
        if (json.errors) setErrors(json.errors);
        setServerError(json.message);
        return;
      }

      const resolvedTrackingUrl =
        json.trackingUrl ||
        `/track-order/${encodeURIComponent(json.order.reference)}${
          json.order.trackingToken
            ? `?token=${encodeURIComponent(json.order.trackingToken)}`
            : ""
        }`;

      try {
        sessionStorage.setItem(
          "timeless_last_tracked_order_v1",
          JSON.stringify({
            reference: json.order.reference,
            token: json.order.trackingToken || undefined,
            phone: json.order.customerPhone,
          })
        );
      } catch {
        // Ignore storage failures
      }

      setSubmittedOrder({
        order: json.order,
        trackingUrl: resolvedTrackingUrl,
        emailSent: Boolean(json.emailSent),
        message: json.message,
      });
      clearCart();
    } catch {
      setServerError(
        "Network error while placing your order request. Please try again or use WhatsApp below."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedOrder) {
    const { order, trackingUrl, message } = submittedOrder;
    const whatsappSummary = buildWhatsAppUrl(
      [
        `Hello TIMELESS RESTAURANT, here is my order request (${order.reference}):`,
        ...order.items.map(
          (i) =>
            `- ${i.name}${i.variationName ? ` (${i.variationName})` : ""} x${i.quantity} (${formatMenuPrice(i.lineTotalNaira)})`
        ),
        `Fulfillment: ${order.fulfillmentType.toUpperCase()}`,
        order.deliveryAddress ? `Address: ${order.deliveryAddress}` : null,
        `Customer: ${order.customerName} (${order.customerPhone})`,
        `Subtotal: ${formatNaira(order.subtotalNaira)}`,
        order.takeawayFeeNaira > 0
          ? `Takeaway Pack x${order.takeawayQuantity ?? 1}: ${formatNaira(order.takeawayFeeNaira)}`
          : null,
        `Order Status: ${order.orderStatus} | Payment Status: ${order.paymentStatus}`,
      ]
        .filter(Boolean)
        .join("\n")
    );

    return (
      <div className="border border-white/15 bg-[#090808] p-6 sm:p-10 space-y-6">
        <div>
          <p className="eyebrow text-[#fdd835]">Order Request Recorded</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white">
            Reference: {order.reference}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#c7c7c7]">{message}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 border-y border-white/10 py-5 text-sm sm:grid-cols-3">
          <div>
            <p className="eyebrow">Order Status</p>
            <p className="mt-1 font-medium text-white">{order.orderStatus}</p>
          </div>
          <div>
            <p className="eyebrow">Payment Status</p>
            <p className="mt-1 font-medium text-[#fdd835]">{order.paymentStatus}</p>
          </div>
          <div>
            <p className="eyebrow">Estimated Total</p>
            <p className="mt-1 font-medium text-white">{formatNaira(order.totalNaira)}</p>
          </div>
        </div>

        <ul className="space-y-2 text-sm text-[#c7c7c7]">
          {order.items.map((item) => (
            <li key={`${item.itemId}-${item.variationId ?? "std"}`} className="flex justify-between">
              <span>
                {item.name}
                {item.variationName ? ` (${item.variationName})` : ""} × {item.quantity}
              </span>
              <span className="text-white">{formatNaira(item.lineTotalNaira)}</span>
            </li>
          ))}
          {order.takeawayFeeNaira > 0 && (
            <li className="flex justify-between border-t border-white/10 pt-2">
              <span>Takeaway Pack × {order.takeawayQuantity ?? 1}</span>
              <span className="text-white">{formatNaira(order.takeawayFeeNaira)}</span>
            </li>
          )}
        </ul>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href={trackingUrl}
            className="border border-[#fdd835] bg-[#fdd835] px-6 py-3.5 text-sm font-semibold text-black transition-colors hover:bg-[#ffe46b]"
          >
            Track order live →
          </Link>
          <a
            href={whatsappSummary}
            target="_blank"
            rel="noopener noreferrer"
            className="border border-[#f4161c] bg-[#a40b07] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#f4161c]"
          >
            Send order via WhatsApp ↗
          </a>
          <a
            href={RESTAURANT.phoneHref}
            className="border border-white/20 bg-[#010200] px-6 py-3.5 text-sm font-medium text-white hover:border-white/50"
          >
            Call Us
          </a>
          <Link
            href="/menu"
            className="border border-white/15 px-6 py-3.5 text-sm text-[#c7c7c7] hover:text-white"
          >
            Back to menu
          </Link>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="border border-white/10 bg-[#090808] p-10 text-center">
        <h2 className="font-display text-2xl font-bold text-white">
          Your cart is empty
        </h2>
        <p className="mt-2 text-sm text-[#c7c7c7]">
          Add meals from the TIMELESS RESTAURANT menu before proceeding to checkout.
        </p>
        <Link
          href="/menu"
          className="mt-6 inline-flex border border-[#f4161c] bg-[#a40b07] px-6 py-3 text-sm font-medium text-white hover:bg-[#f4161c]"
        >
          Browse menu
        </Link>
      </div>
    );
  }

  const liveWhatsAppDraft = buildWhatsAppUrl(
    [
      "Hello TIMELESS RESTAURANT, I would like to order:",
      ...cartItems.map(
        (i) =>
          `- ${i.name}${i.variationName ? ` (${i.variationName})` : ""} x${i.quantity} (${formatMenuPrice(i.lineTotalNaira)})`
      ),
      `Fulfillment: ${fulfillmentType.toUpperCase()}`,
      fulfillmentType === "delivery" && deliveryAddress
        ? `Delivery Address: ${deliveryAddress}`
        : null,
      customerName ? `Name: ${customerName}` : null,
      customerPhone ? `Phone: ${customerPhone}` : null,
      `Subtotal: ${formatNaira(subtotalNaira)}`,
      takeawayFeeNaira > 0
        ? `Takeaway Pack x${takeawayQuantity}: ${formatNaira(takeawayFeeNaira)}`
        : null,
    ]
      .filter(Boolean)
      .join("\n")
  );

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
      {/* Left: Customer & Fulfillment Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6 border border-white/10 bg-[#090808] p-6 sm:p-8 lg:col-span-7"
      >
        <div>
          <p className="eyebrow mb-2">Step 1 · Customer &amp; Fulfillment</p>
          <h2 className="font-display text-2xl font-bold text-white">
            Your order details
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setFulfillmentType("pickup")}
            className={`border px-4 py-3 text-sm font-medium transition-colors ${
              fulfillmentType === "pickup"
                ? "border-[#f4161c] bg-[#a40b07] text-white"
                : "border-white/15 bg-[#010200] text-[#c7c7c7] hover:border-white/40"
            }`}
          >
            Pickup at Restaurant
          </button>
          <button
            type="button"
            onClick={() => setFulfillmentType("delivery")}
            className={`border px-4 py-3 text-sm font-medium transition-colors ${
              fulfillmentType === "delivery"
                ? "border-[#f4161c] bg-[#a40b07] text-white"
                : "border-white/15 bg-[#010200] text-[#c7c7c7] hover:border-white/40"
            }`}
          >
            Delivery (Osogbo)
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="chk-name" className="eyebrow mb-2 block text-white/85">
              Customer Name *
            </label>
            <input
              id="chk-name"
              type="text"
              required
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                if (errors.customerName) setErrors((p) => ({ ...p, customerName: undefined }));
              }}
              placeholder="Your full name"
              className="w-full border border-white/15 bg-[#010200] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#f4161c] focus:outline-none"
            />
            {errors.customerName && (
              <p className="mt-1.5 text-xs text-[#f4161c]">{errors.customerName}</p>
            )}
          </div>

          <div>
            <label htmlFor="chk-phone" className="eyebrow mb-2 block text-white/85">
              Phone Number *
            </label>
            <input
              id="chk-phone"
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => {
                setCustomerPhone(e.target.value);
                if (errors.customerPhone) setErrors((p) => ({ ...p, customerPhone: undefined }));
              }}
              placeholder="0803 000 0000"
              className="w-full border border-white/15 bg-[#010200] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#f4161c] focus:outline-none"
            />
            {errors.customerPhone && (
              <p className="mt-1.5 text-xs text-[#f4161c]">{errors.customerPhone}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="chk-email" className="eyebrow mb-2 block text-white/85">
            Email Address (Optional, for Brevo receipt when active)
          </label>
          <input
            id="chk-email"
            type="email"
            value={customerEmail}
            onChange={(e) => {
              setCustomerEmail(e.target.value);
              if (errors.customerEmail) setErrors((p) => ({ ...p, customerEmail: undefined }));
            }}
            placeholder="you@example.com"
            className="w-full border border-white/15 bg-[#010200] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#f4161c] focus:outline-none"
          />
          {errors.customerEmail && (
            <p className="mt-1.5 text-xs text-[#f4161c]">{errors.customerEmail}</p>
          )}
        </div>

        {fulfillmentType === "delivery" && (
          <div>
            <label htmlFor="chk-address" className="eyebrow mb-2 block text-white/85">
              Delivery Address in Osogbo *
            </label>
            <input
              id="chk-address"
              type="text"
              required
              value={deliveryAddress}
              onChange={(e) => {
                setDeliveryAddress(e.target.value);
                if (errors.deliveryAddress) {
                  setErrors((p) => ({ ...p, deliveryAddress: undefined }));
                }
              }}
              placeholder="Street, area, landmark in Osogbo"
              className="w-full border border-white/15 bg-[#010200] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#f4161c] focus:outline-none"
            />
            {errors.deliveryAddress && (
              <p className="mt-1.5 text-xs text-[#f4161c]">{errors.deliveryAddress}</p>
            )}
          </div>
        )}

        <div>
          <label htmlFor="chk-notes" className="eyebrow mb-2 block text-white/85">
            Order Notes (Optional)
          </label>
          <textarea
            id="chk-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Pickup timing or delivery instructions..."
            className="w-full border border-white/15 bg-[#010200] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#f4161c] focus:outline-none"
          />
        </div>

        {/* Paystack Coming Soon Box (§11) */}
        <div className="border border-dashed border-[#fdd835]/50 bg-[#010200] p-4 text-xs leading-relaxed text-[#c7c7c7]">
          <p className="font-semibold uppercase tracking-[0.12em] text-[#fdd835]">
            Online Payment (Paystack) — Coming Soon
          </p>
          <p className="mt-1.5">
            Online card/transfer checkout via Paystack is prepared in the backend but not
            activated yet. Submitting below records your order as <strong>UNPAID</strong>{" "}
            and <strong>Pending Confirmation</strong>.
          </p>
        </div>

        {hasUnavailableCartItems && (
          <div className="border border-[#f4161c]/80 bg-[#f4161c]/15 p-4 text-xs leading-relaxed text-white">
            One or more meals or sizes in your cart were marked <strong>Out of Stock</strong>. Remove unavailable items in the order summary before submitting.
          </div>
        )}

        {needsPaidMeal && (
          <div className="border border-[#fdd835]/60 bg-[#fdd835]/10 p-4 text-xs leading-relaxed text-[#fdd835]">
            <p className="font-medium">{FREE_ITEM_PAID_MEAL_MESSAGE}</p>
            <Link
              href="/menu"
              className="mt-2 inline-block text-white underline underline-offset-4 hover:text-[#f4161c]"
            >
              Browse paid meals (Swallow, Rice, etc.) →
            </Link>
          </div>
        )}

        {serverError && (
          <div className="border border-[#f4161c] bg-[#f4161c]/10 p-4 text-sm text-white">
            {serverError}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={submitting || needsPaidMeal || hasUnavailableCartItems}
            className="border border-[#f4161c] bg-[#a40b07] px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#f4161c] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Placing order request..." : "Submit order request"}
          </button>

          <a
            href={liveWhatsAppDraft}
            target="_blank"
            rel="noopener noreferrer"
            className="border border-white/20 bg-[#010200] px-5 py-3.5 text-sm font-medium text-[#f8f2f2] transition-colors hover:border-[#f4161c]"
          >
            Order via WhatsApp ↗
          </a>
        </div>
      </form>

      {/* Right: Cart Summary */}
      <aside className="border border-white/10 bg-[#090808] p-6 sm:p-8 lg:col-span-5 space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h2 className="font-display text-2xl font-bold text-white">Order summary</h2>
          <Link href="/menu" className="text-xs uppercase tracking-[0.12em] text-[#c7c7c7] hover:text-white">
            + Add meals
          </Link>
        </div>

        <ul className="divide-y divide-white/10">
          {cartItems.map((item) => (
            <li key={item.cartKey} className="flex items-center justify-between gap-4 py-3.5 text-sm">
              <div>
                <p className="font-medium text-white">
                  {item.name}
                  {item.variationName ? ` (${item.variationName})` : ""}
                </p>
                {item.isUnavailable && (
                  <p className="mt-0.5 text-[10px] uppercase tracking-wider text-[#f4161c]">
                    Out of Stock — remove to continue
                  </p>
                )}
                <div className="mt-1.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.cartKey, item.quantity - 1)}
                    className="h-6 w-6 border border-white/20 text-xs text-white hover:bg-white/10"
                  >
                    −
                  </button>
                  <span className="w-5 text-center text-xs">{item.quantity}</span>
                  <button
                    type="button"
                    disabled={item.isUnavailable}
                    onClick={() => updateQuantity(item.cartKey, item.quantity + 1)}
                    className="h-6 w-6 border border-white/20 text-xs text-white hover:bg-white/10 disabled:opacity-40"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.cartKey)}
                    className="ml-2 text-xs text-white/50 underline hover:text-[#f4161c]"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <span className="font-medium text-white">
                {formatMenuPrice(item.lineTotalNaira)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="space-y-2.5 border-t border-white/10 pt-4 text-sm">
          <div className="flex justify-between text-[#c7c7c7]">
            <dt>Subtotal</dt>
            <dd className="text-white">{formatNaira(subtotalNaira)}</dd>
          </div>
          {takeawayEnabled && (
            <div className="flex items-center justify-between gap-3 text-[#c7c7c7]">
              <dt className="flex items-center gap-2.5">
                <span className="relative h-9 w-11 shrink-0 overflow-hidden border border-white/15">
                  <Image
                    src={TAKEAWAY_CONTAINER_IMAGE}
                    alt="Takeaway container"
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </span>
                <div>
                  <span className="block text-white">Takeaway Pack</span>
                  <span className="block text-[11px] text-white/55">
                    {formatNaira(takeawayUnitFeeNaira)} each
                  </span>
                </div>
              </dt>
              <dd className="flex items-center gap-3">
                <div className="flex items-center border border-white/20 bg-[#010200]">
                  <button
                    type="button"
                    aria-label="Decrease takeaway pack quantity"
                    onClick={() => setTakeawayQuantity(takeawayQuantity - 1)}
                    className="flex h-7 w-7 items-center justify-center text-xs text-white hover:bg-white/10"
                  >
                    −
                  </button>
                  <span className="w-6 text-center text-xs font-medium text-white">
                    {takeawayQuantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase takeaway pack quantity"
                    onClick={() => setTakeawayQuantity(takeawayQuantity + 1)}
                    className="flex h-7 w-7 items-center justify-center text-xs text-white hover:bg-white/10"
                  >
                    +
                  </button>
                </div>
                <span className="min-w-[60px] text-right font-medium text-white">
                  {formatNaira(takeawayFeeNaira)}
                </span>
              </dd>
            </div>
          )}
          <div className="flex justify-between text-[#c7c7c7]">
            <dt>Delivery Fee</dt>
            <dd className="text-[#fdd835]">
              {fulfillmentType === "pickup"
                ? "₦0 (Pickup)"
                : deliveryFeeNaira !== null
                ? formatNaira(deliveryFeeNaira)
                : "Confirmed on order"}
            </dd>
          </div>
          <div className="flex justify-between border-t border-white/10 pt-3 text-base font-bold text-white">
            <dt>Total</dt>
            <dd>
              {formatNaira(
                totalNaira +
                  (fulfillmentType === "delivery" && deliveryFeeNaira ? deliveryFeeNaira : 0)
              )}
            </dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
