"use client";

import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from "react";
import Alert from "@mui/material/Alert";
import { createLocalStore } from "./local-data";
import {
    applyCollection, defaults, restorePreferences, updateSettings,
    type Pool, type Preferences, type Releases, type Settings,
} from "./randomizer/setup";

type PreferenceContext = Preferences & {
    pool: Pool;
    releases: Releases;
    temporary: boolean;
    setOwned: (sets: string[]) => void;
    changeOptions: (changes: Partial<Settings>) => void;
    resetOptions: () => void;
};

const Context = createContext<PreferenceContext | null>(null);

export function usePreferences() {
    const context = useContext(Context);
    if (!context) throw new Error("Missing PreferencesProvider");
    return context;
}

export default function PreferencesProvider({ children, pool, releases }: {
    children: ReactNode;
    pool: Pool;
    releases: Releases;
}) {
    const [store] = useState(() => createLocalStore<Preferences>(
        "thunderstone-assistant.preferences.v1", { owned: [], options: defaults }, data => restorePreferences(pool, data),
    ));
    const { value: { owned, options }, temporary } = useSyncExternalStore(
        store.subscribe, store.getSnapshot, store.getServerSnapshot,
    );

    return (
        <Context.Provider value={{
            owned, options, pool, releases, temporary,
            setOwned: sets => store.save(applyCollection(pool, sets, options)),
            changeOptions: changes => store.save({ owned, options: updateSettings(pool, options, changes) }),
            resetOptions: () => store.save(applyCollection(pool, owned)),
        }}>
            {temporary && (
                <Alert severity="warning" sx={{ mb: 2 }}>
                    This browser couldn’t save your collection and game settings. Changes will last until you reload or close this tab.
                </Alert>
            )}
            {children}
        </Context.Provider>
    );
}
