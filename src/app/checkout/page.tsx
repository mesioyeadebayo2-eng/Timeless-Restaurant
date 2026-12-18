import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CheckoutClient } from "@/components/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Review your TIMELESS RESTAURANT cart, choose pickup or Osogbo delivery, and submit your order request.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-[1380px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <Breadcrumbs
        items={[
          { label: "Menu", href: "/menu" },
          { label: "Checkout" },
        ]}
      />

      <header className="mb-10 border-b border-white/10 pb-8">
        <p className="eyebrow mb-3">Pickup &amp; Osogbo Delivery</p>
        <h1 className="font-display text-5xl font-bold leading-[0.98] text-[#f8f2f2] sm:text-6xl">
          Checkout
        </h1>
      </header>

      <CheckoutClient />
    </div>
  );
}
