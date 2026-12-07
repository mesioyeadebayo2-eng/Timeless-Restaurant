import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ReservationForm } from "@/components/ReservationForm";
import { RESTAURANT } from "@/data/restaurant";

export const metadata: Metadata = {
  title: "Reservations",
  description:
    "Request a table at TIMELESS RESTAURANT in Monyashau Community, Jagun Onilo, Osogbo. Reservations are confirmed by our team.",
};

export default function ReservationsPage() {
  return (
    <div className="mx-auto max-w-[1380px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <Breadcrumbs items={[{ label: "Reservations" }]} />

      <header className="mb-12 border-b border-white/10 pb-10">
        <p className="eyebrow mb-3">{RESTAURANT.openingHoursSummary}</p>
        <h1 className="font-display text-5xl font-extrabold leading-[0.95] text-[#f8f2f2] sm:text-6xl lg:text-[72px]">
          Reserve a table
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#c7c7c7] sm:text-lg">
          Tell us when you plan to visit TIMELESS RESTAURANT in Osogbo. Every submission is a
          reservation request until confirmed by our team.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
        <div className="border border-white/10 bg-[#090808] p-6 sm:p-8 lg:col-span-7">
          <h2 className="mb-6 font-display text-2xl font-bold text-[#f8f2f2]">
            Your booking request
          </h2>
          <ReservationForm />
        </div>

        <aside className="space-y-6 lg:col-span-5">
          <div className="border border-white/10 bg-[#090808] p-6 sm:p-8">
            <p className="eyebrow mb-3">Good to know</p>
            <h2 className="font-display text-2xl font-bold text-[#f8f2f2]">
              Opening hours &amp; location
            </h2>
            <dl className="mt-5 divide-y divide-white/10 text-sm">
              {RESTAURANT.openingHours.map((slot) => (
                <div
                  key={slot.days}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <dt className="text-[#c7c7c7]">{slot.days}</dt>
                  <dd className="font-medium text-white">{slot.hours}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-sm leading-relaxed text-[#c7c7c7]">
              {RESTAURANT.address}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={RESTAURANT.phoneHref}
                className="border border-white/20 px-4 py-2.5 text-xs uppercase tracking-[0.12em] text-white hover:border-[#f4161c]"
              >
                Call {RESTAURANT.phoneDisplay}
              </a>
              <a
                href={RESTAURANT.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-white/20 px-4 py-2.5 text-xs uppercase tracking-[0.12em] text-white hover:border-[#f4161c]"
              >
                Directions ↗
              </a>
            </div>
          </div>

          <div className="border border-white/10 bg-[#090808] p-6 sm:p-8">
            <p className="eyebrow mb-2">Planning ahead?</p>
            <p className="text-sm leading-relaxed text-[#c7c7c7]">
              Browse our full menu of rice dishes, pepper stew, burgers, shawarma, small chops,
              and drinks before your visit.
            </p>
            <Link
              href="/menu"
              className="mt-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-white underline decoration-[#a40b07] underline-offset-4 hover:text-[#f4161c]"
            >
              Explore the menu →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
