// The layout keeps this store alive across page changes, even if the browser
// blocks localStorage. Only explicit edits write data, never initial hydration.
export function createLocalStore<T>(key: string, initial: T, restore: (data: unknown) => T,
    storage: () => Pick<Storage, "getItem" | "setItem"> = () => window.localStorage) {
    const server = { value: initial, temporary: false };
    let current: typeof server | undefined;
    const listeners = new Set<() => void>();

    function read() {
        let raw;
        try {
            raw = storage().getItem(key);
        } catch {
            return { value: initial, temporary: true };
        }
        if (!raw) return server;
        try {
            return { value: restore(JSON.parse(raw)), temporary: false };
        } catch {
            return server;
        }
    }

    function save(value: T) {
        try {
            storage().setItem(key, JSON.stringify(value));
            current = { value, temporary: false };
        } catch {
            current = { value, temporary: true };
        }
        listeners.forEach(notify => notify());
    }

    return {
        getServerSnapshot: () => server,
        getSnapshot: () => current ??= read(),
        subscribe(notify: () => void) {
            listeners.add(notify);
            return () => listeners.delete(notify);
        },
        save,
    };
}
