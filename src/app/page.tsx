import Image from "next/image";
import Link from "next/link";
import { GalleryStrip } from "@/components/GalleryStrip";
import { LocationSection } from "@/components/LocationSection";
import { MenuShowcaseCarousel } from "@/components/MenuShowcaseCarousel";
import { TonightSection } from "@/components/TonightSection";
import { RESTAURANT } from "@/data/restaurant";

const MARQUEE_ITEMS = [
  "TIMELESS RESTAURANT · OSOGBO",
  "DINE-IN · TAKEAWAY · LOCAL DELIVERY",
  "MONYASHAU COMMUNITY, JAGUN ONILO",
  "MON–WED & FRI–SAT 08:00–22:00",
  "THU & SUN 10:00–22:00",
  `CALL ${RESTAURANT.phoneDisplay}`,
];

export default function HomePage() {
  return (
    <div>
      {/* 1. Sora-inspired Editorial Dark Hero */}
      <section className="relative flex min-h-[calc(100vh-4.5rem)] flex-col justify-between overflow-hidden border-b border-white/10 bg-[#010200]">
        {/* Ambient radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_42%,rgba(164,11,7,0.22),transparent_55%)]"
        />

        {/* Hero Inner */}
        <div className="relative z-10 mx-auto grid w-full max-w-[1380px] flex-1 grid-cols-1 items-center gap-10 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-12">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-5 inline-flex items-center gap-2.5 border border-white/15 bg-[#090808]/90 px-3.5 py-1.5 text-[#f8f2f2]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f4161c]" aria-hidden="true" />
              Monyashau Community, Osogbo · Dine-in · Takeaway · Delivery
            </p>

            <h1 className="font-display text-[44px] font-bold leading-[1.03] tracking-[-0.025em] text-[#f8f2f2] sm:text-[64px] lg:text-[78px]">
              Nigerian classics,
              <br />
              freshly served.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#c7c7c7] sm:text-lg">
              Welcome to <strong className="font-medium text-white">{RESTAURANT.name}</strong>{" "}
              in Jagun Onilo, Osogbo — serving rice dishes, pepper stew, swallow, small chops,
              burgers, shawarma, pastries, and chilled drinks.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/reservations"
                className="inline-flex items-center justify-center border border-[#f4161c] bg-[#a40b07] px-7 py-3.5 text-sm font-medium tracking-[0.02em] text-white transition-all duration-200 hover:bg-[#f4161c]"
              >
                Reserve a table
              </Link>
              <Link
                href="/menu"
                className="inline-flex items-center justify-center border border-white/25 bg-[#090808] px-7 py-3.5 text-sm font-medium tracking-[0.02em] text-[#f8f2f2] transition-colors hover:border-white hover:text-white"
              >
                See the menu
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto aspect-[4/4.6] w-full max-w-[440px] overflow-hidden border border-white/15 bg-[#090808] shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
              <Image
                src="/images/dishes/crispy-burger.jpg"
                alt="Signature crispy chicken burger served hot at Timeless Restaurant"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 440px"
                className="object-cover object-bottom"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/15"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#fdd835]">
                    Grill &amp; Fast Bites
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-white">
                    Crispy Chicken Burger
                  </p>
                </div>
                <span className="border border-white/20 bg-[#010200]/90 px-3 py-1 text-sm font-medium text-white">
                  ₦3,000
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Hero Bottom Metadata Strip */}
        <div className="relative z-10 border-t border-white/10 bg-[#010200]/90 backdrop-blur-sm">
          <div className="mx-auto flex max-w-[1380px] flex-col justify-between gap-2 px-5 py-3.5 text-xs tracking-[0.06em] text-[#c7c7c7] sm:flex-row sm:items-center sm:px-8 lg:px-10">
            <p>{RESTAURANT.openingHoursSummary}</p>
            <p>
              {RESTAURANT.address} ·{" "}
              <a href={RESTAURANT.phoneHref} className="text-white hover:text-[#f4161c]">
                {RESTAURANT.phoneDisplay}
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* 2. Scrolling Service Band */}
      <div
        aria-label="Restaurant service highlights"
        className="overflow-hidden border-b border-white/10 bg-[#a40b07] py-3 text-white"
      >
        <div className="animate-marquee flex items-center gap-10 whitespace-nowrap text-xs font-medium uppercase tracking-[0.18em]">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((entry, index) => (
            <span key={`${entry}-${index}`} className="inline-flex items-center gap-10">
              <span>{entry}</span>
              <span aria-hidden="true" className="text-[#fdd835]">
                ◆
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* 3. Featured Menu Preview Carousel */}
      <MenuShowcaseCarousel />

      {/* 4. Asymmetric Restaurant Introduction (Sora "Two coasts, one table" split) */}
      <section
        aria-labelledby="about-intro-heading"
        className="border-b border-white/10 bg-[#010200] py-20 sm:py-28"
      >
        <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-16 lg:px-10">
          <div className="lg:col-span-6 space-y-6">
            <p className="eyebrow">The Kitchen &amp; Experience</p>
            <h2
              id="about-intro-heading"
              className="font-display text-4xl font-bold leading-[0.98] text-[#f8f2f2] sm:text-5xl lg:text-[56px]"
            >
              Everyday warmth,
              <br />
              timeless taste.
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-[#c7c7c7] sm:text-lg">
              Situated in the Monyashau Community along Jagun Onilo, TIMELESS RESTAURANT brings
              together comforting Nigerian meals and modern quick bites under one roof — whether
              you are dining in, picking up takeaway, or ordering across Osogbo.
            </p>

            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
              {RESTAURANT.services.map((service) => (
                <div
                  key={service.id}
                  className="border border-white/10 bg-[#090808] p-4"
                >
                  <h3 className="font-display text-base font-bold text-[#f8f2f2]">
                    {service.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#c7c7c7]">
                    {service.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.12em] text-[#f8f2f2] underline decoration-[#a40b07] underline-offset-8 transition-colors hover:text-[#f4161c]"
              >
                About Timeless Restaurant →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/5] w-full overflow-hidden border border-white/15 bg-[#090808]">
              <Image
                src="/images/dishes/pepper-stew.jpg"
                alt="Rich Nigerian pepper stew simmered with fish and assorted cuts"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <p className="eyebrow text-[#fdd835]">House Kitchen · Osogbo</p>
                <p className="mt-1 font-display text-2xl font-bold text-white">
                  Nigerian Pepper Stew &amp; Mains
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Horizontal Food Gallery Strip */}
      <GalleryStrip />

      {/* 6. Interactive Today / Dining Guide */}
      <TonightSection />

      {/* 7. Location & Google Maps Directions */}
      <LocationSection />
    </div>
  );
}
