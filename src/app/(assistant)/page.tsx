import type { Metadata } from "next";
import Randomizer from "./randomizer/randomizer";

export const metadata: Metadata = {
    title: "Randomizer",
    description: "Randomize a Thunderstone Advance game or choose an official setup from the rulebooks.",
};

export default function RandomizerPage() {
    return <Randomizer />;
}
