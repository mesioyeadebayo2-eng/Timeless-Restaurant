import type { Metadata, Viewport } from "next";
import { Jost, Oswald, Plus_Jakarta_Sans } from "next/font/google";
import { CartProvider } from "@/components/CartProvider";
import { SiteChrome } from "@/components/SiteChrome";
import { MENU_ITEMS, MENU_CATEGORIES, RESTAURANT } from "@/data/restaurant";
import {
  getGoogleSiteVerification,
  getSiteUrl,
  shouldAllowIndexing,
} from "@/lib/siteConfig";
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

const SITE_URL = getSiteUrl();
const ALLOW_INDEXING = shouldAllowIndexing();
const GOOGLE_VERIFICATION = getGoogleSiteVerification();

export const viewport: Viewport = {
  themeColor: "#010200",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
  },
  manifest: "/manifest.webmanifest",
  title: {
    default: "TIMELESS RESTAURANT | Nigerian Food, Swallow & Grill in Osogbo",
    template: "%s | TIMELESS RESTAURANT Osogbo",
  },
  description:
    "TIMELESS RESTAURANT in Monyashau Community, Jagun Onilo, Osogbo, Osun State — open 24 hours everyday. Order Nigerian Jollof Rice, Fried Rice, Swallow, Soups, Proteins, Snacks, Student Combo & Shawarma for dine-in, pickup or local delivery.",
  keywords: [
    "TIMELESS RESTAURANT",
    "Timeless Restaurant Osogbo",
    "Best restaurants in Osogbo",
    "Restaurants in Osogbo",
    "Nigerian restaurants in Osogbo",
    "Food delivery in Osogbo",
    "Where to eat in Osogbo",
    "Best places to eat in Osun State",
    "Nigerian food near me",
    "Monyashau Community Osogbo restaurant",
    "Jagun Onilo Osogbo food",
  ],
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    title: "TIMELESS",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    title: "TIMELESS RESTAURANT — Nigerian Dining & 24/7 Ordering in Osogbo",
    description:
      "Freshly prepared Jollof Rice, Fried Rice, Swallow, Soups, Proteins, Snacks & Shawarma in Monyashau Community, Jagun Onilo, Osogbo.",
    url: SITE_URL,
    type: "website",
    locale: "en_NG",
    siteName: "TIMELESS RESTAURANT",
    images: [
      {
        url: "/images/dishes/jollof-rice.jpg",
        width: 1200,
        height: 900,
        alt: "Nigerian Jollof Rice from TIMELESS RESTAURANT in Osogbo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TIMELESS RESTAURANT — Nigerian Dining & Food Ordering in Osogbo",
    description:
      "Open 24 hours everyday in Monyashau Community, Osogbo. Browse Rice, Swallow, Soups, Proteins, Snacks & Shawarma.",
    images: ["/images/dishes/jollof-rice.jpg"],
  },
  verification: GOOGLE_VERIFICATION ? { google: GOOGLE_VERIFICATION } : undefined,
  robots: ALLOW_INDEXING
    ? { index: true, follow: true }
    : { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${SITE_URL}/#restaurant`,
    name: RESTAURANT.name,
    url: SITE_URL,
    logo: `${SITE_URL}/assets/timeless-restaurant-logo.webp`,
    image: `${SITE_URL}/images/dishes/jollof-rice.jpg`,
    servesCuisine: ["Nigerian", "West African"],
    currenciesAccepted: "NGN",
    priceRange: "₦100 - ₦3,500",
    acceptsReservations: true,
    telephone: RESTAURANT.phoneDisplay,
    sameAs: [RESTAURANT.whatsappBaseUrl],
    areaServed: {
      "@type": "City",
      name: "Osogbo",
    },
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
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "00:00",
        closes: "23:59",
      },
    ],
    hasMenu: {
      "@type": "Menu",
      name: "TIMELESS RESTAURANT Menu",
      url: `${SITE_URL}/menu`,
      hasMenuSection: MENU_CATEGORIES.map((category) => ({
        "@type": "MenuSection",
        name: category.name,
        hasMenuItem: MENU_ITEMS.filter((item) => item.categoryId === category.id).map(
          (item) => ({
            "@type": "MenuItem",
            name: item.name,
            offers: {
              "@type": "Offer",
              price: item.priceNaira,
              priceCurrency: "NGN",
              availability: item.available
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            },
          })
        ),
      })),
    },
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
        <CartProvider>
          <SiteChrome>{children}</SiteChrome>
        </CartProvider>
      </body>
    </html>
  );
}
