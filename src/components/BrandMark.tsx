import Image from "next/image";
import Link from "next/link";

interface BrandMarkProps {
  size?: "nav" | "footer";
}

export function BrandMark({ size = "nav" }: BrandMarkProps) {
  const sizeClasses =
    size === "footer"
      ? "h-14 w-auto sm:h-16"
      : "h-10 w-auto sm:h-12";

  return (
    <Link
      href="/"
      className="group inline-flex shrink-0 items-center bg-white px-2 py-1 ring-1 ring-white/15 transition-all duration-200 hover:ring-[#f4161c] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f4161c]"
      aria-label="TIMELESS RESTAURANT — Home"
    >
      <Image
        src="/assets/timeless-restaurant-logo.webp"
        alt="TIMELESS RESTAURANT official logo"
        width={1024}
        height={869}
        priority
        unoptimized
        className={`${sizeClasses} block object-contain`}
      />
    </Link>
  );
}
