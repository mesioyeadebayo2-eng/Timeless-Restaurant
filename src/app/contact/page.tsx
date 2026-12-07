import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EnquiryForm } from "@/components/EnquiryForm";
import { LocationSection } from "@/components/LocationSection";
import { RESTAURANT } from "@/data/restaurant";

export const metadata: Metadata = {
  title: "Contact & Directions",
  description:
    "Contact TIMELESS RESTAURANT in Monyashau Community, Jagun Onilo, Osogbo, Osun State. Get Google Maps directions, opening hours, phone, or send an enquiry.",
};

export default function ContactPage() {
  return (
    <div>
      <section className="border-b border-white/10 bg-[#010200] pb-12 pt-12 sm:pt-16">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-10">
          <Breadcrumbs items={[{ label: "Contact" }]} />

          <header className="mb-10">
            <p className="eyebrow mb-3">{RESTAURANT.openingHoursSummary}</p>
            <h1 className="font-display text-5xl font-extrabold leading-[0.95] text-[#f8f2f2] sm:text-6xl lg:text-[72px]">
              Contact &amp; directions
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#c7c7c7] sm:text-lg">
              {RESTAURANT.address} ·{" "}
              <a
                href={RESTAURANT.phoneHref}
                className="text-white underline decoration-[#a40b07] underline-offset-4 hover:text-[#f4161c]"
              >
                {RESTAURANT.phoneDisplay}
              </a>
            </p>
          </header>

          <div className="border border-white/10 bg-[#090808] p-6 sm:p-10">
            <div className="mb-6">
              <p className="eyebrow mb-2">Write to us</p>
              <h2 className="font-display text-3xl font-bold text-[#f8f2f2]">
                Customer enquiry form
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
