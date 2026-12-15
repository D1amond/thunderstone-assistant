import type { Metadata } from "next";
import Catalog from "./catalog";

export const metadata: Metadata = {
  title: "Card Catalog · Thunderstone",
  description: "Browse Thunderstone cards by set, type, and class.",
};

export default function CatalogPage() {
  return <Catalog />;
}
