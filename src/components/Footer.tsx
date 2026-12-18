import Link from "next/link";
import { RESTAURANT } from "@/data/restaurant";
import { BrandMark } from "./BrandMark";
import { StorefrontPwa } from "./StorefrontPwa";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#010200] text-[#c7c7c7]">
      <div className="mx-auto max-w-[1380px] px-5 py-16 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <BrandMark size="footer" />
            <p className="max-w-md text-sm leading-relaxed text-[#c7c7c7]">
              {RESTAURANT.address}. Browse our approved Nigerian meals, swallow, proteins,
              snacks, and shawarma for pickup or local delivery.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={RESTAURANT.whatsappEnquiryHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center border border-[#f4161c] bg-[#a40b07] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#f4161c]"
              >
                General Enquiry ↗
              </a>
              <a
                href={RESTAURANT.phoneHref}
                className="inline-flex items-center justify-center border border-white/20 bg-[#090808] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-white transition-colors hover:border-[#f4161c]"
              >
                Call Us
              </a>
              <StorefrontPwa mode="footer-button" />
            </div>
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
                  <Link href="/checkout" className="transition-colors hover:text-white">
                    Checkout
                  </Link>
                </li>
                <li>
                  <Link href="/track-order" className="transition-colors hover:text-white">
                    Track Order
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
              <h2 className="eyebrow mb-4 text-white/90">Location</h2>
              <div className="space-y-4 text-sm">
                <p className="leading-relaxed">{RESTAURANT.address}</p>
                <a
                  href={RESTAURANT.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center border border-white/20 bg-[#090808] px-4 py-2 text-xs font-medium uppercase tracking-[0.1em] text-white transition-colors hover:border-[#f4161c]"
                >
                  Google Maps ↗
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/50 sm:flex-row sm:items-center">
          <p>© 2026 {RESTAURANT.name}. Monyashau Community, Osogbo, Osun State.</p>
          <p>Fresh Nigerian meals in Monyashau Community, Osogbo.</p>
        </div>
      </div>
    </footer>
  );
}
