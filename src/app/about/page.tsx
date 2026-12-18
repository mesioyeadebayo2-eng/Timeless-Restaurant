import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RESTAURANT } from "@/data/restaurant";
import { getCanonicalUrl } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "About Our Osogbo Restaurant",
  description:
    "About TIMELESS RESTAURANT in Monyashau Community, Jagun Onilo, Osogbo, Osun State — open 24 hours everyday for dine-in, pickup & local delivery.",
  alternates: { canonical: getCanonicalUrl("/about") },
  openGraph: {
    title: "About TIMELESS RESTAURANT | Osogbo, Osun State",
    description:
      "Serving freshly prepared Nigerian classics 24 hours everyday in Monyashau Community, Osogbo.",
    url: getCanonicalUrl("/about"),
  },
};

export default function AboutPage() {
  return (
    <div>
      <section className="border-b border-white/10 bg-[#010200] py-12 sm:py-16">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-10">
          <Breadcrumbs items={[{ label: "About" }]} />

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="space-y-6 lg:col-span-6">
              <p className="eyebrow">Monyashau Community · Jagun Onilo · Osogbo</p>
              <h1 className="font-display text-5xl font-bold leading-[0.98] text-[#f8f2f2] sm:text-6xl lg:text-[72px]">
                About Timeless
              </h1>
              <p className="text-base leading-relaxed text-[#c7c7c7] sm:text-lg">
                {RESTAURANT.name} serves guests in Osogbo, Osun State with freshly prepared
                rice dishes, traditional swallow, proteins, snacks, and shawarma.
              </p>
              <p className="text-base leading-relaxed text-[#c7c7c7]">
                Whether you visit us at Monyashau Community to dine in, pick up an order, or
                request local delivery in Osogbo, you can browse our menu online and submit
                your order or table request with clarity.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/menu"
                  className="border border-[#f4161c] bg-[#a40b07] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#f4161c]"
                >
                  Browse menu &amp; order
                </Link>
                <Link
                  href="/reservations"
                  className="border border-white/20 px-6 py-3 text-sm font-medium text-[#f8f2f2] transition-colors hover:border-white/50"
                >
                  Request a reservation
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-white/15 bg-[#090808]">
                <Image
                  src="/images/dishes/pasta-spaghetti.jpg"
                  alt="Steaming Pasta and Spaghetti served at TIMELESS RESTAURANT"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="eyebrow text-[#fdd835]">Rice · Swallow · Proteins · Shawarma</p>
                  <p className="mt-1 font-display text-2xl font-bold text-white">
                    Pasta/Spaghetti &amp; Nigerian Classics
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 bg-[#090808] py-16 sm:py-24">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-10">
          <p className="eyebrow mb-3">How We Serve</p>
          <h2 className="font-display text-3xl font-bold text-[#f8f2f2] sm:text-4xl">
            Verified services &amp; dining options
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {RESTAURANT.services.map((service, index) => (
              <div key={service.id} className="border border-white/10 bg-[#010200] p-6">
                <span className="font-stamp text-2xl text-[#f4161c]">
                  0{index + 1}
                </span>
                <h3 className="mt-3 font-display text-xl font-bold text-[#f8f2f2]">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#c7c7c7]">
                  {service.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#010200] py-16 sm:py-24">
        <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:px-10">
          <div className="border border-white/10 bg-[#090808] p-8 lg:col-span-6">
            <p className="eyebrow mb-3">Weekly Schedule</p>
            <h2 className="font-display text-3xl font-bold text-[#f8f2f2]">
              Opening hours
            </h2>
            <dl className="mt-6 divide-y divide-white/10 text-sm">
              {RESTAURANT.openingHours.map((slot) => (
                <div
                  key={slot.days}
                  className="flex items-center justify-between gap-4 py-3.5"
                >
                  <dt className="text-[#c7c7c7]">{slot.days}</dt>
                  <dd className="font-medium text-white">{slot.hours}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-col justify-between border border-white/10 bg-[#090808] p-8 lg:col-span-6">
            <div>
              <p className="eyebrow mb-3">Visit &amp; Contact</p>
              <h2 className="font-display text-3xl font-bold text-[#f8f2f2]">
                Location &amp; directions
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#c7c7c7]">
                {RESTAURANT.address}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={RESTAURANT.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-[#f4161c] bg-[#a40b07] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#f4161c]"
              >
                Open Google Maps ↗
              </a>
              <a
                href={RESTAURANT.whatsappEnquiryHref}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-white/20 bg-[#010200] px-5 py-3 text-sm font-medium text-[#f8f2f2] transition-colors hover:border-[#f4161c]"
              >
                General Enquiry ↗
              </a>
              <a
                href={RESTAURANT.phoneHref}
                className="border border-white/20 bg-[#010200] px-5 py-3 text-sm font-medium text-[#f8f2f2] transition-colors hover:border-white/50"
              >
                Call Us
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
