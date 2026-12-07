import type { Metadata } from "next";
import { MenuExplorer } from "@/components/MenuExplorer";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "Browse the TIMELESS RESTAURANT menu in Osogbo: Nigerian rice dishes, pepper stew, swallow & soups, proteins, pizza, burgers, shawarma, small chops, parfaits, and drinks.",
};

export default function MenuPage() {
  return <MenuExplorer />;
}
