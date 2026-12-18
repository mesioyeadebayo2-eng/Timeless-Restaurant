"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  formatMenuPrice,
  getActiveVariations,
  getDefaultVariation,
  isExternalOrUploadImage,
  type MenuItem,
} from "@/data/restaurant";
import { useCart } from "./CartProvider";

interface FoodDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export function FoodDetailModal({ item, onClose }: FoodDetailModalProps) {
  const { categories, addItem, openDrawer } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedVariationId, setSelectedVariationId] = useState<string>(() =>
    item ? getDefaultVariation(item)?.id ?? "" : ""
  );

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const categoryName =
    categories.find((c) => c.id === item.categoryId)?.name ?? "Menu";

  const variations = getActiveVariations(item);
  const activeVariation =
    variations.length > 0
      ? variations.find((v) => v.id === selectedVariationId) ??
        getDefaultVariation(item)
      : null;

  const unitPrice = activeVariation ? activeVariation.priceNaira : item.priceNaira;
  const isAvailableForSelection = Boolean(
    item.available &&
      !item.archived &&
      (variations.length === 0 || (activeVariation && activeVariation.available))
  );

  const handleAdd = () => {
    if (!isAvailableForSelection) return;
    addItem(item.id, quantity, activeVariation?.id);
    onClose();
    openDrawer();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg overflow-hidden border border-white/15 bg-[#090808] shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close food details"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center border border-white/20 bg-black/80 text-white transition-colors hover:border-[#f4161c]"
        >
          ✕
        </button>

        <div className="relative aspect-[4/3] w-full bg-[#121010]">
          {item.image ? (
            <Image
              src={item.image}
              alt={item.name}
              fill
              unoptimized={isExternalOrUploadImage(item.image)}
              sizes="(max-width: 640px) 100vw, 512px"
              className={`object-cover ${!item.available ? "opacity-60 grayscale-[35%]" : ""}`}
            />
          ) : (
            <div className="flex h-full w-full flex-col justify-between bg-[radial-gradient(circle_at_top_right,rgba(164,11,7,0.22),transparent_60%)] p-6">
              <span className="eyebrow text-[#fdd835]">{categoryName}</span>
              <div>
                <p className="font-display text-2xl font-bold text-white/30">
                  {item.name}
                </p>
                <p className="mt-2 text-xs text-[#c7c7c7]">
                  Verified meal photograph awaiting upload.
                </p>
              </div>
            </div>
          )}

          {!item.available && (
            <span className="absolute bottom-3 left-3 border border-[#f4161c] bg-black/90 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#f4161c]">
              Out of Stock
            </span>
          )}
        </div>

        <div className="space-y-5 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow text-[#fdd835]">{categoryName}</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white">
                {item.name}
              </h2>
            </div>
            <span
              className={`shrink-0 border px-3 py-1.5 text-base font-semibold ${
                unitPrice <= 0
                  ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-300"
                  : "border-white/15 bg-[#010200] text-white"
              }`}
            >
              {formatMenuPrice(unitPrice)}
            </span>
          </div>

          {item.description && (
            <p className="text-sm leading-relaxed text-[#c7c7c7]">
              {item.description}
            </p>
          )}

          {variations.length > 0 && (
            <div className="space-y-2.5 border-t border-white/10 pt-4">
              <p className="eyebrow text-white/80">Choose Portion / Size</p>
              <div className="flex flex-wrap gap-2">
                {variations.map((v) => {
                  const selected = activeVariation?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariationId(v.id)}
                      className={`border px-3.5 py-2 text-left text-xs transition-colors ${
                        selected
                          ? "border-[#f4161c] bg-[#a40b07] text-white"
                          : v.available
                          ? "border-white/20 bg-[#010200] text-[#c7c7c7] hover:border-white/50 hover:text-white"
                          : "border-white/10 bg-[#010200] text-white/40 line-through"
                      }`}
                    >
                      <span className="font-semibold">{v.name}</span>
                      <span className="ml-2 text-[#fdd835]">
                        {formatMenuPrice(v.priceNaira)}
                      </span>
                      {!v.available && (
                        <span className="ml-1.5 text-[10px] uppercase text-[#f4161c] no-underline">
                          Out of Stock
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {!isAvailableForSelection ? (
            <div className="border border-[#f4161c]/60 bg-[#f4161c]/10 px-4 py-3 text-sm text-white">
              {!item.available
                ? "This dish is currently Out of Stock. Check back soon or pick another dish."
                : `"${activeVariation?.name}" is currently Out of Stock. Select another available portion above.`}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <div className="flex items-center border border-white/20 bg-[#010200]">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-10 w-10 items-center justify-center text-white hover:bg-white/10"
                >
                  −
                </button>
                <span className="w-10 text-center text-sm font-medium text-white">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  className="flex h-10 w-10 items-center justify-center text-white hover:bg-white/10"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 border border-[#f4161c] bg-[#a40b07] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#f4161c]"
              >
                Add to cart · {formatMenuPrice(unitPrice * quantity)}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
