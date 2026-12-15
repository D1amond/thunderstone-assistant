import type { Metadata } from "next";
import Catalog from "./catalog";

export const metadata: Metadata = {
  title: "Catalogue des cartes · Thunderstone",
  description: "Explorez les cartes Thunderstone par extension, type et classe.",
};

export default function CatalogPage() {
  return <Catalog />;
}
