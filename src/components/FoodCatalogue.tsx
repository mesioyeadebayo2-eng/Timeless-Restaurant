"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  getActiveVariations,
  getDishPriceDisplay,
  isExternalOrUploadImage,
  isItemOrderable,
  type MenuItem,
} from "@/data/restaurant";
import { useCart } from "./CartProvider";
import { FoodDetailModal } from "./FoodDetailModal";

interface FoodCatalogueProps {
  onActiveCategoryChange?: (categoryShortName: string) => void;
  showHeader?: boolean;
}

export function FoodCatalogue({
  onActiveCategoryChange,
  showHeader = true,
}: FoodCatalogueProps) {
  const {
    categories,
    menuItems,
    cartItems,
    itemCount,
    addItem,
    updateQuantity,
    openDrawer,
  } = useCart();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [query, setQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const normalizedQuery = query.trim().toLowerCase();

  // Derive visible categories cleanly from live menu data (no hardcoded or empty categories)
  const visibleCategories = useMemo(() => {
    const nonArchived = menuItems.filter((item) => !item.archived);
    return categories
      .filter((cat) => !cat.archived)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((cat) => {
        const items = nonArchived.filter((item) => {
          if (item.categoryId !== cat.id) return false;
          if (!normalizedQuery) return true;
          return (
            item.name.toLowerCase().includes(normalizedQuery) ||
            cat.name.toLowerCase().includes(normalizedQuery) ||
            (item.description?.toLowerCase().includes(normalizedQuery) ?? false)
          );
        });
        return { ...cat, items };
      })
      .filter((cat) => cat.items.length > 0);
  }, [categories, menuItems, normalizedQuery]);

  const activeCategoryId = visibleCategories.some((c) => c.id === selectedCategoryId)
    ? selectedCategoryId
    : visibleCategories[0]?.id ?? "";

  useEffect(() => {
    if (normalizedQuery || visibleCategories.length === 0) return;
    const sections = visibleCategories
      .map((c) => document.getElementById(c.id))
      .filter(Boolean) as HTMLElement[];
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          const nextId = visible[0].target.id;
          setSelectedCategoryId(nextId);
          const found = visibleCategories.find((c) => c.id === nextId);
          if (found && onActiveCategoryChange) {
            onActiveCategoryChange(found.shortName);
          }
        }
      },
      {
        rootMargin: "-155px 0px -55% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [normalizedQuery, visibleCategories, onActiveCategoryChange]);

  useEffect(() => {
    if (!activeCategoryId) return;
    const activeTab = tabRefs.current[activeCategoryId];
    activeTab?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [activeCategoryId]);

  const handleSelectCategory = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    const found = visibleCategories.find((c) => c.id === categoryId);
    if (found && onActiveCategoryChange) {
      onActiveCategoryChange(found.shortName);
    }
    const el = document.getElementById(categoryId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const getCartQuantity = (itemId: string) =>
    cartItems
      .filter((c) => c.id === itemId)
      .reduce((sum, entry) => sum + entry.quantity, 0);

  return (
    <section id="catalogue" aria-label="Food catalogue">
      {showHeader && (
        <div className="border-b border-white/10 bg-[#010200] py-12 sm:py-16">
          <div className="mx-auto flex max-w-[1380px] flex-col justify-between gap-6 px-5 sm:px-8 lg:flex-row lg:items-end lg:px-10">
            <div>
              <p className="eyebrow mb-3">Order Pickup or Delivery</p>
              <h2 className="font-display text-4xl font-bold leading-tight text-[#f8f2f2] sm:text-5xl">
                Browse meals &amp; add to cart
              </h2>
            </div>

            <div className="flex w-full flex-col gap-3 sm:max-w-md sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <label htmlFor="catalogue-search" className="sr-only">
                  Search approved menu
                </label>
                <input
                  id="catalogue-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Jollof, Swallow, Soup, Chicken..."
                  className="w-full border border-white/15 bg-[#090808] px-4 py-3 pr-16 text-sm text-white placeholder:text-white/40 focus:border-[#f4161c] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs uppercase tracking-[0.1em] text-[#c7c7c7] hover:text-white"
                  >
                    Clear
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={openDrawer}
                className="shrink-0 border border-white/20 bg-[#090808] px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] text-white transition-colors hover:border-[#f4161c]"
              >
                Cart ({itemCount})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Horizontal Category Navigation */}
      <div className="sticky top-[72px] z-30 border-b border-white/15 bg-[#090808]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-10">
          <nav
            aria-label="Food categories"
            className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto"
          >
            {visibleCategories.map((cat) => {
              const isActive = cat.id === activeCategoryId;
              return (
                <button
                  key={cat.id}
                  ref={(node) => {
                    tabRefs.current[cat.id] = node;
                  }}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  aria-current={isActive ? "true" : undefined}
                  className={`inline-flex shrink-0 items-center gap-2 border px-3.5 py-2 text-xs uppercase tracking-[0.1em] transition-all ${
                    isActive
                      ? "border-[#f4161c] bg-[#a40b07] font-medium text-white"
                      : "border-white/15 bg-[#010200] text-[#c7c7c7] hover:border-white/45 hover:text-white"
                  }`}
                >
                  <span className={isActive ? "text-[#fdd835]" : "text-white/40"}>
                    {cat.roman}
                  </span>
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </nav>

          <Link
            href="/checkout"
            className="hidden shrink-0 border border-[#f4161c] bg-[#a40b07] px-4 py-2 text-xs font-medium uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#f4161c] md:inline-flex"
          >
            Checkout ({itemCount})
          </Link>
        </div>
      </div>

      {/* Food Categories & Cards */}
      <div className="mx-auto max-w-[1380px] px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
        {!showHeader && (
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full max-w-sm">
              <label htmlFor="menu-page-search" className="sr-only">
                Search approved menu
              </label>
              <input
                id="menu-page-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search meals..."
                className="w-full border border-white/15 bg-[#090808] px-4 py-3 pr-16 text-sm text-white placeholder:text-white/40 focus:border-[#f4161c] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs uppercase tracking-[0.1em] text-[#c7c7c7] hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={openDrawer}
              className="self-start border border-white/20 bg-[#090808] px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] text-white hover:border-[#f4161c] sm:self-auto"
            >
              Open Cart ({itemCount})
            </button>
          </div>
        )}

        {visibleCategories.length === 0 ? (
          <div className="border border-white/10 bg-[#090808] p-10 text-center">
            <p className="font-display text-2xl font-bold text-white">
              {query
                ? `No meals matched "${query}"`
                : "No published menu categories are currently available."}
            </p>
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-5 border border-[#f4161c] bg-[#a40b07] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#f4161c]"
              >
                Reset search
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-16">
            {visibleCategories.map((category) => (
              <section
                key={category.id}
                id={category.id}
                aria-labelledby={`cat-heading-${category.id}`}
                className="scroll-mt-[148px]"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
                  <div className="flex items-center gap-4">
                    {category.image && (
                      <div className="relative h-12 w-16 shrink-0 overflow-hidden border border-white/15 bg-[#121010]">
                        <Image
                          src={category.image}
                          alt={category.name}
                          fill
                          unoptimized={isExternalOrUploadImage(category.image)}
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div>
                      <div className="flex items-baseline gap-3">
                        <span className="font-stamp text-3xl text-[#f4161c]">
                          {category.roman}
                        </span>
                        <h3
                          id={`cat-heading-${category.id}`}
                          className="font-display text-2xl font-bold text-[#f8f2f2] sm:text-3xl"
                        >
                          {category.name}
                        </h3>
                      </div>
                      {category.description && (
                        <p className="mt-1 text-xs text-[#c7c7c7] sm:text-sm">
                          {category.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="text-xs uppercase tracking-[0.14em] text-white/50">
                    {category.items.length} {category.items.length === 1 ? "item" : "items"}
                  </span>
                </div>

                <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {category.items.map((item) => {
                    const variations = getActiveVariations(item);
                    const hasVariations = variations.length > 0;
                    const orderable = isItemOrderable(item);
                    const qtyInCart = getCartQuantity(item.id);
                    const singleLineKey =
                      cartItems.find((c) => c.id === item.id)?.cartKey ?? item.id;

                    return (
                      <article
                        key={item.id}
                        className="group flex flex-col justify-between border border-white/10 bg-[#090808] transition-colors hover:border-[#a40b07]"
                      >
                        <div>
                          <button
                            type="button"
                            onClick={() => setSelectedItem(item)}
                            className="relative block aspect-[4/3] w-full overflow-hidden bg-[#121010] text-left focus-visible:outline-2 focus-visible:outline-[#f4161c]"
                          >
                            {item.image ? (
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                unoptimized={isExternalOrUploadImage(item.image)}
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                className={`object-cover transition-transform duration-500 ${
                                  orderable
                                    ? "group-hover:scale-105"
                                    : "opacity-55 grayscale-[35%]"
                                }`}
                              />
                            ) : (
                              <div className="flex h-full w-full flex-col justify-between bg-[radial-gradient(circle_at_top_right,rgba(164,11,7,0.18),transparent_60%)] p-5">
                                <span className="eyebrow text-[#fdd835]">
                                  {category.shortName}
                                </span>
                                <div>
                                  <p className="font-display text-xl font-bold text-white/30">
                                    {item.name}
                                  </p>
                                  <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-white/45">
                                    Photo awaiting upload
                                  </p>
                                </div>
                              </div>
                            )}

                            {!orderable && (
                              <span className="absolute left-3 top-3 border border-[#f4161c] bg-black/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f4161c]">
                                Out of Stock
                              </span>
                            )}
                          </button>

                          <div className="p-5">
                            <div className="flex items-start justify-between gap-3">
                              <button
                                type="button"
                                onClick={() => setSelectedItem(item)}
                                className="text-left font-display text-xl font-bold text-[#f8f2f2] transition-colors hover:text-white"
                              >
                                {item.name}
                              </button>
                              <span
                                className={`shrink-0 border px-2.5 py-1 text-sm font-semibold ${
                                  !hasVariations && item.priceNaira <= 0
                                    ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-300"
                                    : "border-white/15 bg-[#010200] text-white"
                                }`}
                              >
                                {getDishPriceDisplay(item)}
                              </span>
                            </div>

                            {item.description && (
                              <p className="mt-2 text-sm text-[#c7c7c7]">
                                {item.description}
                              </p>
                            )}

                            {hasVariations && (
                              <p className="mt-2 text-[11px] uppercase tracking-[0.1em] text-[#fdd835]">
                                {variations.map((v) => v.name).join(" · ")}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 border-t border-white/10 px-5 py-3.5">
                          <button
                            type="button"
                            onClick={() => setSelectedItem(item)}
                            className="text-xs uppercase tracking-[0.12em] text-[#c7c7c7] hover:text-white"
                          >
                            {hasVariations ? "Sizes & Details" : "Details"}
                          </button>

                          {!orderable ? (
                            <span className="border border-[#f4161c]/40 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#f4161c]">
                              Out of Stock
                            </span>
                          ) : hasVariations ? (
                            <button
                              type="button"
                              onClick={() => setSelectedItem(item)}
                              className="border border-[#f4161c] bg-[#a40b07] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#f4161c]"
                            >
                              {qtyInCart > 0 ? `In Cart (${qtyInCart}) · Select` : "Select Size"}
                            </button>
                          ) : qtyInCart > 0 ? (
                            <div className="flex items-center border border-[#f4161c] bg-[#010200]">
                              <button
                                type="button"
                                aria-label={`Remove one ${item.name}`}
                                onClick={() => updateQuantity(singleLineKey, qtyInCart - 1)}
                                className="flex h-8 w-8 items-center justify-center text-sm text-white hover:bg-[#a40b07]"
                              >
                                −
                              </button>
                              <span className="w-8 text-center text-xs font-semibold text-white">
                                {qtyInCart}
                              </span>
                              <button
                                type="button"
                                aria-label={`Add one more ${item.name}`}
                                onClick={() => updateQuantity(singleLineKey, qtyInCart + 1)}
                                className="flex h-8 w-8 items-center justify-center text-sm text-white hover:bg-[#a40b07]"
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => addItem(item.id, 1)}
                              className="border border-[#f4161c] bg-[#a40b07] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#f4161c]"
                            >
                              + Add
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <FoodDetailModal
        key={selectedItem?.id ?? "closed"}
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
      />
    </section>
  );
}
