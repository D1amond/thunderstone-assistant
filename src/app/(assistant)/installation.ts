type InstallPrompt = Event & { prompt(): Promise<unknown> };
type InstallOption = InstallPrompt | "share" | undefined;

export function watchInstallation(browser: Window, update: (option: InstallOption) => void) {
    const { navigator } = browser;
    const standalone = browser.matchMedia("(display-mode: standalone)");
    const iosStandalone = "standalone" in navigator ? navigator.standalone : undefined;
    if (!browser.isSecureContext || standalone.matches || iosStandalone) return;

    // iOS exposes navigator.standalone but uses the Share menu for installation.
    if (iosStandalone === false) update("share");

    function offer(event: Event) {
        const install = event as InstallPrompt;
        if (standalone.matches || typeof install.prompt !== "function") return;
        event.preventDefault();
        update(install);
    }

    function hide() {
        update(undefined);
    }

    browser.addEventListener("beforeinstallprompt", offer);
    browser.addEventListener("appinstalled", hide);
    standalone.addEventListener("change", hide);
    return () => {
        browser.removeEventListener("beforeinstallprompt", offer);
        browser.removeEventListener("appinstalled", hide);
        standalone.removeEventListener("change", hide);
    };
}

// The browser owns the offer for the lifetime of the page, across header remounts.
export function createInstallationStore() {
    let option: InstallOption;
    const listeners = new Set<() => void>();

    function update(next: InstallOption) {
        option = next;
        listeners.forEach(notify => notify());
    }

    return {
        start: (browser: Window) => watchInstallation(browser, update),
        getSnapshot: () => option,
        subscribe(notify: () => void) {
            listeners.add(notify);
            return () => listeners.delete(notify);
        },
        async prompt() {
            if (!option || option === "share") return;
            const offer = option;
            // A prompt is single-use, even if it's dismissed or fails.
            update(undefined);
            await offer.prompt();
        },
    };
}

export const installation = createInstallationStore();
