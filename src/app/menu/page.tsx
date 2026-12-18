import type { Metadata } from "next";
import { MenuExplorer } from "@/components/MenuExplorer";
import { getCanonicalUrl } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Menu & Food Delivery in Osogbo",
  description:
    "Explore the TIMELESS RESTAURANT menu in Osogbo: Jollof Rice, Fried Rice, Swallow, Soups, Proteins, Snacks, Student Combo & Shawarma for pickup or Osogbo food delivery.",
  alternates: { canonical: getCanonicalUrl("/menu") },
  openGraph: {
    title: "Menu & Food Ordering | TIMELESS RESTAURANT Osogbo",
    description:
      "Browse all 7 food categories with verified prices in Naira — order pickup or Osogbo delivery.",
    url: getCanonicalUrl("/menu"),
  },
};

export default function MenuPage() {
  return <MenuExplorer />;
}
