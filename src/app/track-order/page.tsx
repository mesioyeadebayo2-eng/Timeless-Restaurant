import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { OrderTrackerClient } from "@/components/OrderTrackerClient";

export const metadata: Metadata = {
  title: "Track Order",
  description:
    "Track the live preparation and delivery status of your TIMELESS RESTAURANT order in Osogbo.",
  robots: { index: false, follow: false },
};

export default function TrackOrderPage() {
  return (
    <div className="mx-auto max-w-[1380px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <Breadcrumbs
        items={[
          { label: "Menu", href: "/menu" },
          { label: "Track Order" },
        ]}
      />

      <header className="mb-10 border-b border-white/10 pb-8">
        <p className="eyebrow mb-3">Live Order Status · Pickup &amp; Osogbo Delivery</p>
        <h1 className="font-display text-5xl font-bold leading-[0.98] text-[#f8f2f2] sm:text-6xl">
          Track your order
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#c7c7c7] sm:text-base">
          Follow every stage from placement to preparation, pickup counter readiness, or local dispatch in Osogbo.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="border border-white/10 bg-[#090808] p-8 text-sm text-[#c7c7c7]">
            Loading order tracking portal...
          </div>
        }
      >
        <OrderTrackerClient />
      </Suspense>
    </div>
  );
}
