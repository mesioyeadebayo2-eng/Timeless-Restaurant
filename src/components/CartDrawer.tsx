"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import {
  formatMenuPrice,
  formatNaira,
  FREE_ITEM_PAID_MEAL_MESSAGE,
  hasFreeItemsWithoutPaidMeal,
  isExternalOrUploadImage,
} from "@/data/restaurant";
import { useCart } from "./CartProvider";

export function CartDrawer() {
  const {
    cartItems,
    hasUnavailableCartItems,
    itemCount,
    subtotalNaira,
    takeawayEnabled,
    takeawayUnitFeeNaira,
    takeawayQuantity,
    setTakeawayQuantity,
    takeawayFeeNaira,
    deliveryFeeNaira,
    totalNaira,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const needsPaidMeal = hasFreeItemsWithoutPaidMeal(cartItems);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  return (
    <>
      {/* Persistent floating bottom cart bar on mobile/tablet when cart has items */}
      {itemCount > 0 && !isDrawerOpen && (
        <div className="fixed bottom-4 left-4 right-4 z-40 lg:hidden">
          <button
            type="button"
            onClick={openDrawer}
            className="flex w-full items-center justify-between border border-[#f4161c] bg-[#a40b07] px-5 py-3.5 text-sm font-medium text-white shadow-2xl transition-colors hover:bg-[#f4161c]"
          >
            <span>
              View Cart ({itemCount} {itemCount === 1 ? "item" : "items"})
            </span>
            <span>{formatNaira(subtotalNaira)} →</span>
          </button>
        </div>
      )}

      {isDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
          onClick={closeDrawer}
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l border-white/15 bg-[#090808] text-[#f8f2f2]"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <p className="eyebrow text-[#fdd835]">Your Order</p>
                <h2 className="mt-1 font-display text-2xl font-bold text-white">
                  Cart ({itemCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close cart"
                className="flex h-9 w-9 items-center justify-center border border-white/20 text-white hover:border-[#f4161c]"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cartItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="font-display text-xl font-bold text-white">
                    Your cart is empty
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-[#c7c7c7]">
                    Browse Rice, Swallow, Soups, Proteins, Snacks, Sides &amp; Combos, or
                    Shawarma to start an order.
                  </p>
                  <Link
                    href="/menu"
                    onClick={closeDrawer}
                    className="mt-6 border border-[#f4161c] bg-[#a40b07] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#f4161c]"
                  >
                    Browse menu
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-white/10">
                  {cartItems.map((item) => (
                    <li key={item.cartKey} className="flex gap-4 py-4">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden border border-white/10 bg-[#121010]">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            unoptimized={isExternalOrUploadImage(item.image)}
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-wider text-white/40">
                            Meal
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-display text-base font-bold text-white">
                              {item.name}
                            </h3>
                            {item.variationName && (
                              <p className="text-[11px] uppercase tracking-[0.08em] text-[#fdd835]">
                                {item.variationName}
                              </p>
                            )}
                            {item.isUnavailable && (
                              <p className="mt-0.5 text-[10px] uppercase tracking-[0.1em] text-[#f4161c]">
                                Out of Stock — remove to proceed
                              </p>
                            )}
                          </div>
                          <span className="text-sm font-medium text-white">
                            {formatMenuPrice(item.lineTotalNaira)}
                          </span>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center border border-white/20 bg-[#010200]">
                            <button
                              type="button"
                              aria-label={`Decrease ${item.name} quantity`}
                              onClick={() =>
                                updateQuantity(item.cartKey, item.quantity - 1)
                              }
                              className="flex h-7 w-7 items-center justify-center text-sm text-white hover:bg-white/10"
                            >
                              −
                            </button>
                            <span className="w-8 text-center text-xs font-medium text-white">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase ${item.name} quantity`}
                              onClick={() =>
                                updateQuantity(item.cartKey, item.quantity + 1)
                              }
                              disabled={item.isUnavailable}
                              className="flex h-7 w-7 items-center justify-center text-sm text-white hover:bg-white/10 disabled:opacity-40"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.cartKey)}
                            className="text-xs text-white/55 underline underline-offset-4 hover:text-[#f4161c]"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="border-t border-white/10 bg-[#010200] p-6 space-y-4">
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between text-[#c7c7c7]">
                    <dt>Subtotal</dt>
                    <dd className="font-medium text-white">
                      {formatNaira(subtotalNaira)}
                    </dd>
                  </div>
                  {takeawayEnabled && (
                    <div className="flex items-center justify-between gap-2 text-[#c7c7c7]">
                      <dt className="flex items-center gap-2">
                        <span>Takeaway Pack ({formatNaira(takeawayUnitFeeNaira)})</span>
                        <span className="inline-flex items-center border border-white/20 bg-[#090808]">
                          <button
                            type="button"
                            aria-label="Decrease takeaway pack quantity"
                            onClick={() => setTakeawayQuantity(takeawayQuantity - 1)}
                            className="flex h-6 w-6 items-center justify-center text-xs text-white hover:bg-white/10"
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
                            className="flex h-6 w-6 items-center justify-center text-xs text-white hover:bg-white/10"
                          >
                            +
                          </button>
                        </span>
                      </dt>
                      <dd className="font-medium text-white">
                        {formatNaira(takeawayFeeNaira)}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between text-[#c7c7c7]">
                    <dt>Delivery Fee (if delivery selected)</dt>
                    <dd className="text-xs text-[#fdd835]">
                      {deliveryFeeNaira !== null
                        ? formatNaira(deliveryFeeNaira)
                        : "Confirmed on order"}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 text-base font-bold text-white">
                    <dt>Estimated Total</dt>
                    <dd>{formatNaira(totalNaira)}</dd>
                  </div>
                </dl>

                {hasUnavailableCartItems && (
                  <p className="border border-[#f4161c]/70 bg-[#f4161c]/10 px-3.5 py-2.5 text-xs leading-relaxed text-white">
                    One or more items in your cart are now Out of Stock. Remove them before proceeding to checkout.
                  </p>
                )}

                {needsPaidMeal && (
                  <p className="border border-[#fdd835]/50 bg-[#fdd835]/10 px-3.5 py-2.5 text-xs leading-relaxed text-[#fdd835]">
                    {FREE_ITEM_PAID_MEAL_MESSAGE}
                  </p>
                )}

                <div className="flex flex-col gap-2.5">
                  {hasUnavailableCartItems ? (
                    <span className="flex w-full items-center justify-center border border-white/20 bg-white/5 px-5 py-3.5 text-sm font-medium text-white/50">
                      Remove Out of Stock items to continue
                    </span>
                  ) : needsPaidMeal ? (
                    <Link
                      href="/menu"
                      onClick={closeDrawer}
                      className="flex w-full items-center justify-center border border-[#f4161c] bg-[#a40b07] px-5 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#f4161c]"
                    >
                      Add a paid meal to checkout →
                    </Link>
                  ) : (
                    <Link
                      href="/checkout"
                      onClick={closeDrawer}
                      className="flex w-full items-center justify-center border border-[#f4161c] bg-[#a40b07] px-5 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#f4161c]"
                    >
                      Proceed to checkout →
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={clearCart}
                    className="w-full border border-white/15 py-2.5 text-xs uppercase tracking-[0.12em] text-[#c7c7c7] hover:border-white/40 hover:text-white"
                  >
                    Clear cart
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
