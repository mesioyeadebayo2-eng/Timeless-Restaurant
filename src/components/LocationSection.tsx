import Link from "next/link";
import { RESTAURANT } from "@/data/restaurant";
import { SocialLinksBar } from "./SocialLinksBar";

export function LocationSection() {
  return (
    <section
      aria-labelledby="find-us-heading"
      className="bg-[#010200] py-20 sm:py-28"
    >
      <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-start lg:px-10">
        <div className="lg:col-span-5 space-y-8">
          <div>
            <p className="eyebrow mb-3">Location &amp; Hours</p>
            <h2
              id="find-us-heading"
              className="font-display text-4xl font-bold leading-[0.98] text-[#f8f2f2] sm:text-5xl lg:text-[56px]"
            >
              Find us.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#c7c7c7]">
              {RESTAURANT.address}
            </p>
          </div>

          <div className="border-y border-white/10 py-6">
            <h3 className="eyebrow mb-4 text-white/90">Opening Hours</h3>
            <dl className="space-y-2.5 text-sm">
              {RESTAURANT.openingHours.map((slot) => (
                <div key={slot.days} className="flex items-center justify-between gap-4">
                  <dt className="text-[#c7c7c7]">{slot.days}</dt>
                  <dd className="font-medium text-[#f8f2f2]">{slot.hours}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="space-y-3 text-sm">
            <p className="text-[#c7c7c7]">
              Phone:{" "}
              <a
                href={RESTAURANT.phoneHref}
                className="font-medium text-white underline decoration-[#a40b07] underline-offset-4 hover:text-[#f4161c]"
              >
                {RESTAURANT.phoneDisplay}
              </a>
            </p>
            <p className="text-[#c7c7c7]">{RESTAURANT.deliveryPlatformNote}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={RESTAURANT.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center border border-[#f4161c] bg-[#a40b07] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#f4161c]"
            >
              Get directions ↗
            </a>
            <a
              href={RESTAURANT.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center border border-white/20 bg-[#090808] px-5 py-3 text-sm font-medium text-[#f8f2f2] transition-colors hover:border-white/50"
            >
              WhatsApp us
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center border border-white/15 px-5 py-3 text-sm text-[#c7c7c7] transition-colors hover:border-white/40 hover:text-white"
            >
              Send an enquiry
            </Link>
          </div>

          <div className="pt-2">
            <p className="eyebrow mb-3">Social Media</p>
            <SocialLinksBar />
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="overflow-hidden border border-white/15 bg-[#090808]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 text-xs uppercase tracking-[0.14em] text-[#c7c7c7]">
              <span>TIMELESS RESTAURANT · Osogbo</span>
              <a
                href={RESTAURANT.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#f8f2f2] hover:text-[#f4161c]"
              >
                Open in Google Maps ↗
              </a>
            </div>
            <div className="relative aspect-[4/3] w-full bg-[#121010] sm:aspect-[16/11]">
              <iframe
                title="Map showing TIMELESS RESTAURANT in Monyashau Community, Jagun Onilo, Osogbo"
                src={RESTAURANT.googleMapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0 grayscale-[25%] contrast-[1.06]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
