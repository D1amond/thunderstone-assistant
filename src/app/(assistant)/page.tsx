import type { Metadata } from "next";
import catalog from "../../../public/cards.json";
import Randomizer from "./randomizer/randomizer";
import { buildPool } from "./randomizer/setup";

export const metadata: Metadata = {
    title: "Randomizer",
    description: "Randomize a Thunderstone Advance game or choose an official setup from the rulebooks.",
};

export default function RandomizerPage() {
    const releases = Object.fromEntries(catalog.map(({ abbr, set }) => [abbr, set]));
    return <Randomizer pool={buildPool(catalog)} releases={releases} />;
}
