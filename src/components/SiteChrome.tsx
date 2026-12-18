"use client";

import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { CartDrawer } from "./CartDrawer";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { StorefrontPwa } from "./StorefrontPwa";

function ChromeSwitch({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    return <main className="flex-1">{children}</main>;
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <StorefrontPwa />
    </>
  );
}

export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<main className="flex-1">{children}</main>}>
      <ChromeSwitch>{children}</ChromeSwitch>
    </Suspense>
  );
}
