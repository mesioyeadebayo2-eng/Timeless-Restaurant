import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { OrderTrackerClient } from "@/components/OrderTrackerClient";

export const metadata: Metadata = {
  title: "Live Order Tracking",
  description:
    "View real-time order progress for your TIMELESS RESTAURANT order in Osogbo.",
  robots: { index: false, follow: false },
};

export default function TrackOrderReferencePage() {
  return (
    <div className="mx-auto max-w-[1380px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <Breadcrumbs
        items={[
          { label: "Menu", href: "/menu" },
          { label: "Track Order", href: "/track-order" },
          { label: "Live Status" },
        ]}
      />

      <header className="mb-10 border-b border-white/10 pb-8">
        <p className="eyebrow mb-3">Live Order Status · TIMELESS RESTAURANT</p>
        <h1 className="font-display text-5xl font-bold leading-[0.98] text-[#f8f2f2] sm:text-6xl">
          Order progress
        </h1>
      </header>

      <Suspense
        fallback={
          <div className="border border-white/10 bg-[#090808] p-8 text-sm text-[#c7c7c7]">
            Loading verified order timeline...
          </div>
        }
      >
        <OrderTrackerClient />
      </Suspense>
    </div>
  );
}
