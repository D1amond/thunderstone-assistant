export const decks = {
    hero: {
        color: "cardFrames.hero",
        label: "Heroes",
        emblem: (
            <path d="M32 5 55 14v14c0 15-10 24-23 32C19 52 9 43 9 28V14L32 5Zm0 5-18 7v11c0 11 7 19 18 26 11-7 18-15 18-26V17L32 10Zm0 4 4 7-2 16 9-2-2 5-7 1v5l-2 3-2-3v-5l-7-1-2-5 9 2-2-16Z" fillRule="evenodd" />
        ),
    },
    monster: {
        color: "cardFrames.monster",
        label: "Monsters",
        emblem: (
            <path d="M3 5q4 11 18 14l-4-10 12 8h6L47 9l-4 10Q57 16 61 5q0 15-12 23l3 5-5 10-6 2-2 10-4 3v-8h-2v10h-2V50h-2v8l-4-3-2-10-6-2-5-10 3-5Q3 20 3 5Zm14 23q1 14 12 8Zm30 0-12 8q11 6 12-8ZM32 38l-4 8 4-2 4 2Z" fillRule="evenodd" />
        ),
    },
    village: {
        color: "cardFrames.village",
        label: "Village",
        emblem: (
            <path d="M31 4h2v2l12 2-12 4v4l10 14H21l10-14ZM8 19l9 13H1Zm48 0 7 13H47ZM4 35h11v16h6V33h22v18h6V35h11v22H38V46a6 6 0 0 0-12 0v11H4Zm4 3v7h3v-7Zm45 0v7h3v-7ZM30 24v4h4v-4Z" fillRule="evenodd" />
        ),
    },
};

export type DeckType = keyof typeof decks;

// Card backs and headings share the same seal. Thicken the fine lines at heading size.
export function DeckSeal({ deck, compact = false }: { deck?: typeof decks[DeckType]; compact?: boolean }) {
    return (
        <g>
            <g fill="none" stroke="currentColor" strokeWidth={compact ? 2.5 : 1}>
                <path d="M75 25 127 89 75 153 23 89ZM75 36 135 89 75 142 15 89Z" opacity=".3" />
                <circle cx="75" cy="89" r="42" opacity=".6" />
                <circle cx="75" cy="89" r="38" strokeDasharray={compact ? "2 5" : "1 3"} opacity=".7" />
            </g>
            <g fill="currentColor" transform="translate(43 57)">
                {deck?.emblem ?? <path d="M32 5 42 22 59 32 42 42 32 59 22 42 5 32 22 22Z" />}
            </g>
        </g>
    );
}
