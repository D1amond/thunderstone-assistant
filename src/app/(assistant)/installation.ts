type InstallPrompt = Event & { prompt(): Promise<unknown> };
export type InstallOption = InstallPrompt | "share" | undefined;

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
