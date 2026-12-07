"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { RESTAURANT } from "@/data/restaurant";
import { BrandMark } from "./BrandMark";

const NAV_ITEMS = [
  { href: "/menu", label: "Menu" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/reservations", label: "Reservations" },
];

export function Navbar() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const mobileOpen = openPath === pathname;

  const toggleMobile = () => {
    setOpenPath((prev) => (prev === pathname ? null : pathname));
  };

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#010200]/90 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-[1380px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
        <BrandMark />

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-1 text-[15px] tracking-[-0.01em] transition-colors duration-200 ${
                  active
                    ? "text-white font-medium"
                    : "text-[#c7c7c7] hover:text-white"
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-1 h-[2px] bg-[#f4161c]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop right actions */}
        <div className="hidden items-center gap-5 lg:flex">
          <a
            href={RESTAURANT.phoneHref}
            className="text-sm tracking-[0.02em] text-[#c7c7c7] transition-colors hover:text-white"
          >
            {RESTAURANT.phoneDisplay}
          </a>
          <Link
            href="/reservations"
            className="inline-flex items-center justify-center border border-[#f4161c] bg-[#a40b07] px-5 py-2.5 text-sm font-medium tracking-[0.02em] text-white transition-all duration-200 hover:bg-[#f4161c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Reserve a table
          </Link>
        </div>

        {/* Mobile actions & drawer trigger */}
        <div className="flex items-center gap-3 lg:hidden">
          <Link
            href="/reservations"
            className="border border-[#f4161c] bg-[#a40b07] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#f4161c]"
          >
            Reserve
          </Link>
          <button
            type="button"
            onClick={toggleMobile}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 flex-col items-center justify-center gap-1.5 border border-white/15 bg-[#090808] text-white transition-colors hover:border-white/40"
          >
            <span
              className={`h-[1.5px] w-5 bg-current transition-transform duration-200 ${
                mobileOpen ? "translate-y-[4.5px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-[1.5px] w-5 bg-current transition-transform duration-200 ${
                mobileOpen ? "-translate-y-[4.5px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-white/10 bg-[#010200] px-5 pb-8 pt-6 lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-white/10">
            <Link
              href="/"
              className={`py-4 font-display text-2xl font-bold ${
                pathname === "/" ? "text-[#f4161c]" : "text-[#f8f2f2]"
              }`}
            >
              Home
            </Link>
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center justify-between py-4 font-display text-2xl font-bold ${
                    active ? "text-[#f4161c]" : "text-[#f8f2f2]"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-sm font-sans font-normal text-white/50">→</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <a
              href={RESTAURANT.phoneHref}
              className="flex items-center justify-center border border-white/20 bg-[#090808] px-4 py-3 text-sm font-medium text-[#f8f2f2] transition-colors hover:border-white/50"
            >
              Call {RESTAURANT.phoneDisplay}
            </a>
            <a
              href={RESTAURANT.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center border border-white/20 bg-[#090808] px-4 py-3 text-sm font-medium text-[#f8f2f2] transition-colors hover:border-white/50"
            >
              WhatsApp Restaurant
            </a>
          </div>

          <p className="mt-5 text-xs leading-relaxed text-[#c7c7c7]">
            {RESTAURANT.address}
            <br />
            {RESTAURANT.openingHoursSummary}
          </p>
        </div>
      )}
    </header>
  );
}
