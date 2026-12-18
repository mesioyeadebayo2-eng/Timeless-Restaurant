import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/AdminShell";

export const metadata: Metadata = {
  title: {
    absolute: "TIMELESS ADMIN | Operations PWA",
  },
  description: "Standalone owner operations app for TIMELESS RESTAURANT orders and menu management.",
  manifest: "/admin-manifest.webmanifest",
  robots: { index: false, follow: false },
  appleWebApp: {
    capable: true,
    title: "Timeless Admin",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#010200",
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
