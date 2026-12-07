"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  formatNaira,
  MENU_CATEGORIES,
  MENU_ITEMS,
  RESTAURANT,
} from "@/data/restaurant";
import { Breadcrumbs } from "./Breadcrumbs";

export function MenuExplorer() {
  const [activeCategoryId, setActiveCategoryId] = useState<string>(MENU_CATEGORIES[0].id);
  const [query, setQuery] = useState("");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const normalizedQuery = query.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    return MENU_CATEGORIES.map((cat) => {
      const items = MENU_ITEMS.filter((item) => {
        if (item.categoryId !== cat.id) return false;
        if (!normalizedQuery) return true;
        return (
          item.name.toLowerCase().includes(normalizedQuery) ||
          item.description.toLowerCase().includes(normalizedQuery) ||
          cat.name.toLowerCase().includes(normalizedQuery)
        );
      });
      return { ...cat, items };
    }).filter((cat) => cat.items.length > 0);
  }, [normalizedQuery]);

  // Track which category section is visible in viewport for active-category highlighting
  useEffect(() => {
    if (normalizedQuery) return;
    const sections = MENU_CATEGORIES.map((c) => document.getElementById(c.id)).filter(
      Boolean
    ) as HTMLElement[];

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveCategoryId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-160px 0px -55% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [normalizedQuery]);

  // Keep active tab centered/visible inside horizontal mobile category bar
  useEffect(() => {
    const activeTab = tabRefs.current[activeCategoryId];
    activeTab?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [activeCategoryId]);

  const handleSelectCategory = (categoryId: string) => {
    setActiveCategoryId(categoryId);
    const el = document.getElementById(categoryId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const activeCategory =
    MENU_CATEGORIES.find((c) => c.id === activeCategoryId) ?? MENU_CATEGORIES[0];

  return (
    <div>
      {/* Page Hero Header */}
      <section className="border-b border-white/10 bg-[#010200] pb-12 pt-10 sm:pb-16 sm:pt-14">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-10">
          <Breadcrumbs
            items={[
              { label: "Menu", href: "/menu" },
              { label: activeCategory.shortName },
            ]}
          />

          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <p className="eyebrow mb-3">
                {RESTAURANT.openingHoursSummary}
              </p>
              <h1 className="font-display text-5xl font-extrabold leading-[0.95] text-[#f8f2f2] sm:text-6xl lg:text-[76px]">
                The menu
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#c7c7c7] sm:text-lg">
                Prepared fresh in Monyashau Community, Osogbo. Switch between food and
                drink categories below without scrolling back to the top.
              </p>
            </div>

            <div className="w-full max-w-sm space-y-3">
              <label htmlFor="menu-search" className="sr-only">
                Search dishes and drinks
              </label>
              <div className="relative">
                <input
                  id="menu-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search dishes, snacks, or drinks..."
                  className="w-full border border-white/15 bg-[#090808] px-4 py-3 pr-20 text-sm text-white placeholder:text-white/40 focus:border-[#f4161c] focus:outline-none"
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
              <p className="text-xs text-white/55">
                {MENU_ITEMS.length} dishes &amp; drinks across {MENU_CATEGORIES.length} categories
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Category Navigation */}
      <div className="sticky top-[72px] z-30 border-b border-white/15 bg-[#090808]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-10">
          <nav
            aria-label="Menu categories"
            className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto"
          >
            {MENU_CATEGORIES.map((cat) => {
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
                  className={`inline-flex shrink-0 items-center gap-2 border px-3.5 py-2 text-xs uppercase tracking-[0.1em] transition-all duration-200 ${
                    isActive
                      ? "border-[#f4161c] bg-[#a40b07] font-medium text-white"
                      : "border-white/15 bg-[#010200] text-[#c7c7c7] hover:border-white/45 hover:text-white"
                  }`}
                >
                  <span className={isActive ? "text-[#fdd835]" : "text-white/40"}>
                    {cat.roman}
                  </span>
                  <span>{cat.shortName}</span>
                </button>
              );
            })}
          </nav>

          <Link
            href="/reservations"
            className="hidden shrink-0 border border-[#f4161c] bg-[#a40b07] px-4 py-2 text-xs font-medium uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#f4161c] md:inline-flex"
          >
            Reserve table
          </Link>
        </div>
      </div>

      {/* Menu Category Sections */}
      <div className="mx-auto max-w-[1380px] px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
        {filteredCategories.length === 0 ? (
          <div className="border border-white/10 bg-[#090808] p-10 text-center">
            <p className="font-display text-2xl font-bold text-white">
              No dishes matched &ldquo;{query}&rdquo;
            </p>
            <p className="mt-2 text-sm text-[#c7c7c7]">
              Try searching for rice, burger, shawarma, chicken, pastries, or drinks.
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-6 border border-[#f4161c] bg-[#a40b07] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#f4161c]"
            >
              Reset filter
            </button>
          </div>
        ) : (
          <div className="space-y-20">
            {filteredCategories.map((category) => (
              <section
                key={category.id}
                id={category.id}
                aria-labelledby={`heading-${category.id}`}
                className="scroll-mt-[150px]"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-6 sm:flex-row sm:items-end">
                  <div className="flex items-baseline gap-4">
                    <span className="font-stamp text-3xl text-[#f4161c] sm:text-4xl">
                      {category.roman}
                    </span>
                    <div>
                      <h2
                        id={`heading-${category.id}`}
                        className="font-display text-3xl font-bold leading-tight text-[#f8f2f2] sm:text-4xl"
                      >
                        {category.name}
                      </h2>
                      <p className="mt-1.5 text-sm text-[#c7c7c7]">{category.tagline}</p>
                    </div>
                  </div>
                  <span className="text-xs uppercase tracking-[0.14em] text-white/50">
                    {category.items.length} {category.items.length === 1 ? "item" : "items"}
                  </span>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
                  {category.items.map((item) => (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between gap-4 border border-white/10 bg-[#090808] p-5 transition-colors hover:border-white/25 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-4">
                        {item.image && (
                          <div className="relative h-20 w-20 shrink-0 overflow-hidden border border-white/10 bg-[#121010]">
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div>
                          <h3 className="font-display text-xl font-bold text-[#f8f2f2]">
                            {item.name}
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-[#c7c7c7]">
                            {item.description}
                          </p>
                          {item.note && (
                            <p className="mt-2 text-xs text-[#fdd835]/90">{item.note}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between border-t border-white/10 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                        <span className="text-xs uppercase tracking-[0.12em] text-white/45 sm:hidden">
                          Price
                        </span>
                        <span
                          className={`whitespace-nowrap px-3 py-1.5 text-sm font-medium ${
                            item.priceNaira !== null
                              ? "border border-white/15 bg-[#010200] text-white"
                              : "border border-dashed border-white/20 text-[#c7c7c7]"
                          }`}
                        >
                          {formatNaira(item.priceNaira)}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* Bottom CTA & Direct Order Notice */}
        <div className="mt-20 grid grid-cols-1 gap-6 border border-white/15 bg-[#090808] p-7 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <p className="eyebrow text-[#fdd835]">Dine-in · Takeaway · Osogbo Delivery</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white">
              Ready to visit or ask about today&apos;s specials?
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#c7c7c7]">
              Call {RESTAURANT.phoneDisplay} for immediate takeaway/delivery assistance, or
              submit a table reservation request online.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <Link
              href="/reservations"
              className="border border-[#f4161c] bg-[#a40b07] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#f4161c]"
            >
              Reserve a table
            </Link>
            <a
              href={RESTAURANT.phoneHref}
              className="border border-white/20 px-5 py-3 text-sm font-medium text-[#f8f2f2] transition-colors hover:border-white/50"
            >
              Call restaurant
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
