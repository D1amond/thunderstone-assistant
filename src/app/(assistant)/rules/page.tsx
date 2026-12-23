import type { Metadata } from "next";
import { readRules } from "./reference";
import RulesLookup from "./rules-lookup";

export const metadata: Metadata = {
    title: "Rules Lookup",
    description: "Search Thunderstone Advance rules, card rulings and clarifications by topic, keyword or card name.",
};

export default function RulesPage() {
    return <RulesLookup rules={readRules()} />;
}
