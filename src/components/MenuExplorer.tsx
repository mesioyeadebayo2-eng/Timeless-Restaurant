"use client";

import Link from "next/link";
import { useState } from "react";
import { RESTAURANT } from "@/data/restaurant";
import { Breadcrumbs } from "./Breadcrumbs";
import { useCart } from "./CartProvider";
import { FoodCatalogue } from "./FoodCatalogue";

export function MenuExplorer() {
  const { categories, menuItems } = useCart();
  const activeCategories = categories.filter((cat) =>
    menuItems.some((item) => !item.archived && item.categoryId === cat.id)
  );
  const visibleDishCount = menuItems.filter((item) => !item.archived).length;
  const [selectedShortName, setSelectedShortName] = useState("");
  const activeShortName =
    selectedShortName || activeCategories[0]?.shortName || "Menu";

  return (
    <div>
      <section className="border-b border-white/10 bg-[#010200] pb-10 pt-10 sm:pb-14 sm:pt-14">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-10">
          <Breadcrumbs
            items={[
              { label: "Menu", href: "/menu" },
              { label: activeShortName },
            ]}
          />

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="eyebrow mb-3">{RESTAURANT.openingHoursSummary}</p>
              <h1 className="font-display text-5xl font-bold leading-[0.98] text-[#f8f2f2] sm:text-6xl lg:text-[72px]">
                The menu
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#c7c7c7] sm:text-lg">
                Approved menu and pricing for {RESTAURANT.name} in Osogbo. Switch
                categories below, inspect meal details, and add items to your cart.
              </p>
            </div>

            <p className="text-xs uppercase tracking-[0.14em] text-white/55">
              {visibleDishCount} items across {activeCategories.length} categories
            </p>
          </div>
        </div>
      </section>

      <FoodCatalogue
        showHeader={false}
        onActiveCategoryChange={setSelectedShortName}
      />

      {/* Bottom Order & Assistance Banner */}
      <div className="mx-auto max-w-[1380px] px-5 pb-20 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-6 border border-white/15 bg-[#090808] p-7 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="eyebrow text-[#fdd835]">Pickup · Delivery · Dine-In</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white">
              Ready to complete your order or reserve a table?
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#c7c7c7]">
              Proceed to checkout with your cart, send an order enquiry on WhatsApp, or
              call our kitchen team directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <Link
              href="/checkout"
              className="border border-[#f4161c] bg-[#a40b07] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#f4161c]"
            >
              Go to checkout
            </Link>
            <a
              href={RESTAURANT.whatsappOrderHelpHref}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-white/20 bg-[#010200] px-5 py-3 text-sm font-medium text-[#f8f2f2] transition-colors hover:border-[#f4161c]"
            >
              Order via WhatsApp ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
