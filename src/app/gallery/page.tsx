import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { GalleryGrid } from "@/components/GalleryGrid";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Food photography showcase from TIMELESS RESTAURANT in Osogbo — pepper stew, small chops platters, burgers, shawarma, and yogurt parfaits.",
};

export default function GalleryPage() {
  return (
    <div className="mx-auto max-w-[1380px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <Breadcrumbs items={[{ label: "Gallery" }]} />

      <header className="mb-12 border-b border-white/10 pb-10">
        <p className="eyebrow mb-3">Visual Showcase</p>
        <h1 className="font-display text-5xl font-extrabold leading-[0.95] text-[#f8f2f2] sm:text-6xl lg:text-[72px]">
          Food gallery
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#c7c7c7] sm:text-lg">
          A closer look at dishes served across our kitchen — click any photograph to inspect
          full screen.
        </p>
      </header>

      <GalleryGrid />
    </div>
  );
}
