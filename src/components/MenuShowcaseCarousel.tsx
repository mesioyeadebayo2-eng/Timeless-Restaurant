"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { formatNaira, MENU_CATEGORIES, MENU_ITEMS } from "@/data/restaurant";

const FEATURED_ITEMS = MENU_ITEMS.filter((item) => item.featured);

export function MenuShowcaseCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByCard = (direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.min(420, el.clientWidth * 0.85);
    el.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  };

  const getCategoryName = (categoryId: string) =>
    MENU_CATEGORIES.find((c) => c.id === categoryId)?.shortName ?? "Kitchen";

  return (
    <section
      aria-labelledby="taste-of-menu-heading"
      className="border-b border-white/10 bg-[#010200] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow mb-3">From the kitchen</p>
            <h2
              id="taste-of-menu-heading"
              className="font-display text-4xl font-bold leading-[0.98] text-[#f8f2f2] sm:text-5xl lg:text-[56px]"
            >
              A taste of
              <br />
              the menu
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollByCard("prev")}
              aria-label="Scroll featured dishes left"
              className="flex h-11 w-11 items-center justify-center border border-white/15 bg-[#090808] text-lg text-[#f8f2f2] transition-colors hover:border-[#f4161c] hover:text-white"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => scrollByCard("next")}
              aria-label="Scroll featured dishes right"
              className="flex h-11 w-11 items-center justify-center border border-white/15 bg-[#090808] text-lg text-[#f8f2f2] transition-colors hover:border-[#f4161c] hover:text-white"
            >
              →
            </button>
            <Link
              href="/menu"
              className="ml-2 inline-flex items-center gap-2 border border-white/20 px-4 py-2.5 text-sm text-[#f8f2f2] transition-colors hover:border-[#f4161c] hover:text-white"
            >
              Full menu <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <div
          ref={trackRef}
          className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4"
        >
          {FEATURED_ITEMS.map((item) => (
            <article
              key={item.id}
              className="group flex w-[82vw] shrink-0 snap-start flex-col justify-between border border-white/10 bg-[#090808] transition-colors duration-300 hover:border-[#a40b07] sm:w-[340px]"
            >
              <div>
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#121010]">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 82vw, 340px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col justify-between bg-[radial-gradient(circle_at_top_right,rgba(164,11,7,0.28),transparent_62%)] p-6">
                      <span className="eyebrow text-[#f4161c]">
                        {getCategoryName(item.categoryId)}
                      </span>
                      <div>
                        <p className="font-stamp text-4xl leading-none text-white/15">
                          TIMELESS
                        </p>
                        <p className="mt-2 text-xs text-[#c7c7c7]">
                          Prepared fresh to order in our Osogbo kitchen
                        </p>
                      </div>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090808] via-transparent to-transparent opacity-70" />
                </div>

                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#c7c7c7]">
                        {getCategoryName(item.categoryId)}
                      </p>
                      <h3 className="mt-1.5 font-display text-2xl font-bold leading-tight text-[#f8f2f2]">
                        {item.name}
                      </h3>
                    </div>
                    <span className="shrink-0 border border-white/15 bg-[#010200] px-2.5 py-1 text-sm font-medium text-[#f8f2f2]">
                      {formatNaira(item.priceNaira)}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#c7c7c7]">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 px-6 py-3.5 text-xs uppercase tracking-[0.12em] text-white/60">
                <Link
                  href={`/menu#${item.categoryId}`}
                  className="transition-colors group-hover:text-white"
                >
                  View in category →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
