import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EnquiryForm } from "@/components/EnquiryForm";
import { LocationSection } from "@/components/LocationSection";
import { RESTAURANT } from "@/data/restaurant";
import { getCanonicalUrl } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Contact & Directions in Osogbo",
  description:
    "Contact TIMELESS RESTAURANT in Monyashau Community, Jagun Onilo, Osogbo, Osun State. Send a general enquiry, chat on WhatsApp, or get Google Maps directions.",
  alternates: { canonical: getCanonicalUrl("/contact") },
  openGraph: {
    title: "Contact & Directions | TIMELESS RESTAURANT Osogbo",
    description:
      "Find TIMELESS RESTAURANT at Monyashau Community, Jagun Onilo, Osogbo — open 24 hours everyday.",
    url: getCanonicalUrl("/contact"),
  },
};

export default function ContactPage() {
  return (
    <div>
      <section className="bg-[#010200] pb-14 pt-12 sm:pt-16">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-10">
          <Breadcrumbs items={[{ label: "Contact" }]} />

          <header className="mb-10">
            <p className="eyebrow mb-3">{RESTAURANT.openingHoursSummary}</p>
            <h1 className="font-display text-5xl font-bold leading-[0.98] text-[#f8f2f2] sm:text-6xl lg:text-[72px]">
              Contact &amp; directions
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#c7c7c7] sm:text-lg">
              {RESTAURANT.address}
            </p>
          </header>

          <div className="border border-white/10 bg-[#090808] p-6 sm:p-10">
            <div className="mb-6">
              <p className="eyebrow mb-2">Write to us</p>
              <h2 className="font-display text-3xl font-bold text-[#f8f2f2]">
                General Enquiry
              </h2>
            </div>
            <EnquiryForm />
          </div>
        </div>
      </section>

      <LocationSection />
    </div>
  );
}
