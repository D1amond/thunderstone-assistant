import type { Metadata } from "next";
import Collection from "./collection";

export const metadata: Metadata = {
    title: "My Collection",
    description: "Choose the Thunderstone Advance base sets and expansions you own.",
};

export default function CollectionPage() {
    return <Collection />;
}
