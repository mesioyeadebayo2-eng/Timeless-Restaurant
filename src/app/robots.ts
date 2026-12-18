import type { MetadataRoute } from "next";
import { getSiteUrl, isPreviewDeployment } from "@/lib/siteConfig";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  if (isPreviewDeployment()) {
    return {
      rules: [
        {
          userAgent: "*",
          disallow: "/",
        },
      ],
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/menu", "/gallery", "/about", "/reservations", "/contact"],
        disallow: ["/admin", "/admin/", "/checkout", "/track-order", "/track-order/", "/api/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
