import type { Metadata } from "next";
import { Jost, Oswald, Plus_Jakarta_Sans } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { RESTAURANT } from "@/data/restaurant";
import "./globals.css";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const oswald = Oswald({
  variable: "--font-koulen",
  subsets: ["latin"],
  weight: ["500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "TIMELESS RESTAURANT | Dining, Takeaway & Delivery in Osogbo",
    template: "%s | TIMELESS RESTAURANT",
  },
  description:
    "TIMELESS RESTAURANT in Monyashau Community, Jagun Onilo, Osogbo, Osun State. Explore our Nigerian dishes, pepper stew, small chops, burgers, shawarma, pastries, and request a table.",
  keywords: [
    "TIMELESS RESTAURANT",
    "Timeless Restaurant Osogbo",
    "Osogbo restaurant",
    "Monyashau Community restaurant",
    "Jagun Onilo Osogbo food",
    "Nigerian food Osogbo",
  ],
  openGraph: {
    title: "TIMELESS RESTAURANT — Osogbo, Osun State",
    description:
      "Dine-in, takeaway, and local delivery in Monyashau Community, Jagun Onilo, Osogbo. View the menu, food gallery, directions, and request a table.",
    type: "website",
    locale: "en_NG",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: RESTAURANT.name,
    telephone: RESTAURANT.phoneDisplay,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Monyashau Community, Jagun Onilo",
      addressLocality: "Osogbo",
      addressRegion: "Osun State",
      addressCountry: "NG",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: RESTAURANT.coordinates.lat,
      longitude: RESTAURANT.coordinates.lng,
    },
    hasMap: RESTAURANT.googleMapsUrl,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Friday", "Saturday"],
        opens: "08:00",
        closes: "22:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Thursday", "Sunday"],
        opens: "10:00",
        closes: "22:00",
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${jost.variable} ${plusJakarta.variable} ${oswald.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#010200] text-[#f8f2f2]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
