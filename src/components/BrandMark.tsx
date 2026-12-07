import Link from "next/link";

interface BrandMarkProps {
  compact?: boolean;
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f4161c]"
      aria-label="Timeless Restaurant — Home"
    >
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center border border-white/20 bg-[#090808] transition-colors duration-300 group-hover:border-[#f4161c]">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-[#f8f2f2]"
        >
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.85" />
          <path d="M8 8.5H16M12 8.5V16.5" stroke="#f4161c" strokeWidth="1.8" strokeLinecap="square" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-bold tracking-[-0.03em] text-[#f8f2f2] transition-colors group-hover:text-white">
          TIMELESS
        </span>
        {!compact && (
          <span className="mt-0.5 text-[10px] uppercase tracking-[0.22em] text-[#c7c7c7]">
            Osogbo
          </span>
        )}
      </span>
    </Link>
  );
}
