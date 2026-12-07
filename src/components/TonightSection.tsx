"use client";

import Link from "next/link";
import { useState } from "react";
import { formatNaira, MENU_ITEMS } from "@/data/restaurant";

const QUICK_GROUPS = [
  {
    id: "mains",
    label: "Mains & Proteins",
    items: MENU_ITEMS.filter((i) =>
      ["buryani", "fried-rice", "dankali", "chicken-protein"].includes(i.id)
    ),
  },
  {
    id: "grill",
    label: "Pizza & Burgers",
    items: MENU_ITEMS.filter((i) =>
      ["pizza-large", "crispy-chicken-burger", "shawarma-wrap", "small-chops-platter"].includes(i.id)
    ),
  },
  {
    id: "snacks",
    label: "Pastries & Drinks",
    items: MENU_ITEMS.filter((i) =>
      ["milky-doughnut", "meat-pie", "ice-cream", "exotic"].includes(i.id)
    ),
  },
] as const;

const ROMANS = ["I", "II", "III", "IV"];

export function TonightSection() {
  const [activeTab, setActiveTab] = useState<(typeof QUICK_GROUPS)[number]["id"]>("mains");
  const currentGroup = QUICK_GROUPS.find((g) => g.id === activeTab) ?? QUICK_GROUPS[0];

  return (
    <section
      aria-labelledby="tonight-heading"
      className="border-b border-white/10 bg-[#010200] py-20 sm:py-28"
    >
      <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-10">
        {/* Left intro + verified figures */}
        <div className="lg:col-span-5 space-y-8">
          <div>
            <p className="eyebrow mb-3">At the table</p>
            <h2
              id="tonight-heading"
              className="font-display text-4xl font-bold leading-[0.98] text-[#f8f2f2] sm:text-5xl lg:text-[56px]"
            >
              Today at Timeless
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-[#c7c7c7]">
              Join us for dine-in service, pick up freshly packed takeaway, or order local
              delivery within Osogbo. Planning a meal with friends or family? Send a table
              request in advance.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 border-y border-white/10 py-6">
            <div>
              <p className="font-stamp text-4xl leading-none text-[#f8f2f2] sm:text-5xl">7</p>
              <p className="mt-2 text-xs uppercase tracking-[0.1em] text-[#c7c7c7]">
                Days open weekly
              </p>
            </div>
            <div>
              <p className="font-stamp text-4xl leading-none text-[#f8f2f2] sm:text-5xl">
                22:00
              </p>
              <p className="mt-2 text-xs uppercase tracking-[0.1em] text-[#c7c7c7]">
                Closing time daily
              </p>
            </div>
            <div>
              <p className="font-stamp text-4xl leading-none text-[#fdd835] sm:text-5xl">
                ₦500+
              </p>
              <p className="mt-2 text-xs uppercase tracking-[0.1em] text-[#c7c7c7]">
                Snacks &amp; plates
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/reservations"
              className="inline-flex items-center justify-center border border-[#f4161c] bg-[#a40b07] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#f4161c]"
            >
              Reserve a table
            </Link>
            <Link
              href="/menu"
              className="inline-flex items-center justify-center border border-white/20 px-6 py-3.5 text-sm font-medium text-[#f8f2f2] transition-colors hover:border-white/50 hover:text-white"
            >
              Browse full menu →
            </Link>
          </div>
        </div>

        {/* Right Roman-numeral quick menu selector */}
        <div className="lg:col-span-7">
          <div className="border border-white/10 bg-[#090808] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <p className="eyebrow text-white/80">Quick menu highlights</p>
              <div
                role="tablist"
                aria-label="Highlight categories"
                className="flex flex-wrap gap-2"
              >
                {QUICK_GROUPS.map((group) => {
                  const selected = group.id === activeTab;
                  return (
                    <button
                      key={group.id}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      onClick={() => setActiveTab(group.id)}
                      className={`px-3.5 py-1.5 text-xs uppercase tracking-[0.1em] transition-colors ${
                        selected
                          ? "border border-[#f4161c] bg-[#a40b07] text-white"
                          : "border border-white/15 bg-[#010200] text-[#c7c7c7] hover:border-white/40 hover:text-white"
                      }`}
                    >
                      {group.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <ul className="divide-y divide-white/10">
              {currentGroup.items.map((item, idx) => (
                <li
                  key={item.id}
                  className="flex flex-col justify-between gap-2 py-5 sm:flex-row sm:items-center sm:gap-6"
                >
                  <div className="flex items-start gap-4">
                    <span className="font-stamp w-7 shrink-0 text-xl text-[#f4161c]">
                      {ROMANS[idx] ?? idx + 1}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#f8f2f2]">
                        {item.name}
                      </h3>
                      <p className="mt-1 text-sm text-[#c7c7c7]">{item.description}</p>
                    </div>
                  </div>
                  <div className="pl-11 sm:pl-0 sm:text-right">
                    <span className="inline-block whitespace-nowrap text-base font-medium text-white">
                      {formatNaira(item.priceNaira)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
