import Link from "next/link";
import { RESTAURANT } from "@/data/restaurant";
import { BrandMark } from "./BrandMark";
import { SocialLinksBar } from "./SocialLinksBar";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#010200] text-[#c7c7c7]">
      <div className="mx-auto max-w-[1380px] px-5 py-16 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <BrandMark />
            <p className="max-w-md text-sm leading-relaxed text-[#c7c7c7]">
              Dine-in, takeaway, and local delivery in Osogbo. Serving Nigerian staples,
              pepper stews, small chops, burgers, shawarma, pastries, and chilled drinks.
            </p>
            <SocialLinksBar compact />
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h2 className="eyebrow mb-4 text-white/90">Explore</h2>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link href="/" className="transition-colors hover:text-white">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/menu" className="transition-colors hover:text-white">
                    Menu
                  </Link>
                </li>
                <li>
                  <Link href="/gallery" className="transition-colors hover:text-white">
                    Gallery
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="transition-colors hover:text-white">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/reservations" className="transition-colors hover:text-white">
                    Reservations
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="transition-colors hover:text-white">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="eyebrow mb-4 text-white/90">Hours</h2>
              <ul className="space-y-2 text-sm">
                {RESTAURANT.openingHours.map((slot) => (
                  <li key={slot.days} className="flex flex-col">
                    <span className="text-white/90">{slot.shortDays}</span>
                    <span className="text-xs text-[#c7c7c7]">{slot.hours}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h2 className="eyebrow mb-4 text-white/90">Visit & Call</h2>
              <div className="space-y-3 text-sm">
                <p className="leading-relaxed">{RESTAURANT.address}</p>
                <p>
                  <a
                    href={RESTAURANT.phoneHref}
                    className="text-white transition-colors hover:text-[#f4161c]"
                  >
                    {RESTAURANT.phoneDisplay}
                  </a>
                </p>
                <p>
                  <a
                    href={RESTAURANT.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] text-[#f8f2f2] underline decoration-[#a40b07] underline-offset-4 transition-colors hover:text-[#f4161c]"
                  >
                    Google Maps Directions ↗
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/50 sm:flex-row sm:items-center">
          <p>© 2026 {RESTAURANT.name}. Monyashau Community, Osogbo, Osun State.</p>
          <p>Prototype build — verified restaurant details &amp; menu preview.</p>
        </div>
      </div>
    </footer>
  );
}
