import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/siteConfig";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const routes = [
    { path: "", priority: 1.0, changeFrequency: "daily" as const },
    { path: "/menu", priority: 0.95, changeFrequency: "daily" as const },
    { path: "/reservations", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/gallery", priority: 0.75, changeFrequency: "weekly" as const },
    { path: "/about", priority: 0.75, changeFrequency: "monthly" as const },
    { path: "/contact", priority: 0.8, changeFrequency: "monthly" as const },
  ];

  return routes.map((route) => ({
    url: `${siteUrl}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
