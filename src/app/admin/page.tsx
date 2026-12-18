import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Owner Admin",
  description: "Protected owner management portal for TIMELESS RESTAURANT orders and menu.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-[1380px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <Breadcrumbs items={[{ label: "Admin" }]} />

      <header className="mb-10 border-b border-white/10 pb-8">
        <p className="eyebrow mb-3">Protected Operations</p>
        <h1 className="font-display text-4xl font-bold text-[#f8f2f2] sm:text-5xl">
          Owner &amp; Order Management
        </h1>
      </header>

      <AdminDashboard />
    </div>
  );
}
