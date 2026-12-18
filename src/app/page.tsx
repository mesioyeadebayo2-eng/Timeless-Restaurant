import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FoodCatalogue } from "@/components/FoodCatalogue";
import { LocationSection } from "@/components/LocationSection";
import { RESTAURANT } from "@/data/restaurant";
import { getCanonicalUrl } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: {
    absolute: "TIMELESS RESTAURANT | Best Nigerian Restaurant in Osogbo (Open 24 Hours)",
  },
  description:
    "Visit TIMELESS RESTAURANT in Monyashau Community, Jagun Onilo, Osogbo, Osun State. Open 24 hours everyday for Jollof Rice, Fried Rice, Swallow, Soups, Proteins, Snacks & Shawarma.",
  alternates: { canonical: getCanonicalUrl("/") },
  openGraph: {
    title: "TIMELESS RESTAURANT | Nigerian Meals, Swallow & Grill in Osogbo",
    description:
      "Freshly prepared Nigerian dishes in Monyashau Community, Osogbo — open 24 hours everyday for dine-in, pickup & local delivery.",
    url: getCanonicalUrl("/"),
  },
};

const MARQUEE_ITEMS = [
  "TIMELESS RESTAURANT · OSOGBO",
  "RICE & MAINS · SWALLOW · SOUPS · PROTEINS · SNACKS · SIDES & COMBOS · SHAWARMA",
  "MONYASHAU COMMUNITY, JAGUN ONILO",
  "OPEN 24 HOURS EVERYDAY",
  "DINE-IN · PICKUP · LOCAL DELIVERY",
];

export default function HomePage() {
  return (
    <div>
      {/* 1. Sora-inspired Editorial Hero */}
      <section className="relative flex min-h-[calc(100vh-4.5rem)] flex-col justify-between overflow-hidden border-b border-white/10 bg-[#010200]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_42%,rgba(164,11,7,0.22),transparent_55%)]"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-[1380px] flex-1 grid-cols-1 items-center gap-10 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-12">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-5 inline-flex items-center gap-2.5 border border-white/15 bg-[#090808]/90 px-3.5 py-1.5 text-[#f8f2f2]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f4161c]" aria-hidden="true" />
              Monyashau Community, Osogbo · Dine-in · Pickup · Delivery
            </p>

            <h1 className="font-display text-[44px] font-bold leading-[1.03] tracking-[-0.025em] text-[#f8f2f2] sm:text-[64px] lg:text-[78px]">
              Nigerian classics,
              <br />
              freshly served.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#c7c7c7] sm:text-lg">
              Welcome to <strong className="font-medium text-white">{RESTAURANT.name}</strong>{" "}
              in Jagun Onilo, Osogbo. Browse Rice and Main Dishes, Swallow, Proteins, Snacks,
              and Shawarma—build your order or request a table.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#catalogue"
                className="inline-flex items-center justify-center border border-[#f4161c] bg-[#a40b07] px-7 py-3.5 text-sm font-medium tracking-[0.02em] text-white transition-all duration-200 hover:bg-[#f4161c]"
              >
                Order from menu
              </a>
              <Link
                href="/reservations"
                className="inline-flex items-center justify-center border border-white/25 bg-[#090808] px-7 py-3.5 text-sm font-medium tracking-[0.02em] text-[#f8f2f2] transition-colors hover:border-white hover:text-white"
              >
                Reserve a table
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto aspect-[4/4.4] w-full max-w-[440px] overflow-hidden border border-white/15 bg-[#090808] shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
              <Image
                src="/images/dishes/double-sausage-shawarma.jpg"
                alt="Double Sausage Shawarma from TIMELESS RESTAURANT"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 440px"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/15"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#fdd835]">
                    Shawarma
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-white">
                    Double Sausage Shawarma
                  </p>
                </div>
                <span className="border border-white/20 bg-[#010200]/90 px-3 py-1 text-sm font-semibold text-white">
                  ₦3,500
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Hero Bottom Metadata Strip (no plain phone number) */}
        <div className="relative z-10 border-t border-white/10 bg-[#010200]/90 backdrop-blur-sm">
          <div className="mx-auto flex max-w-[1380px] flex-col justify-between gap-2 px-5 py-3.5 text-xs tracking-[0.06em] text-[#c7c7c7] sm:flex-row sm:items-center sm:px-8 lg:px-10">
            <p>{RESTAURANT.openingHoursSummary}</p>
            <p>{RESTAURANT.address}</p>
          </div>
        </div>
      </section>

      {/* 2. Scrolling Service Band */}
      <div
        aria-label="Restaurant service highlights"
        className="overflow-hidden border-b border-white/10 bg-[#a40b07] py-3 text-white"
      >
        <div className="animate-marquee flex items-center gap-10 whitespace-nowrap text-xs font-medium uppercase tracking-[0.18em]">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((entry, index) => (
            <span key={`${entry}-${index}`} className="inline-flex items-center gap-10">
              <span>{entry}</span>
              <span aria-hidden="true" className="text-[#fdd835]">
                ◆
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* 3. Chowdeck-Inspired Food Discovery Catalogue */}
      <FoodCatalogue showHeader />

      {/* 4. Location & Directions */}
      <LocationSection />
    </div>
  );
}
