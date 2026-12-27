import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { watchInstallation } from "../src/app/(assistant)/installation.ts";

const manifest = JSON.parse(readFileSync(new URL("../src/app/manifest.webmanifest", import.meta.url), "utf8"));

test("the app launches within its deployment and loads its own icons at both supported paths", () => {
    assert.equal(manifest.display, "standalone");
    for (const base of ["http://localhost:3000/", "https://example.com/thunderstone-assistant/"]) {
        const url = new URL("manifest.webmanifest", base);
        assert.equal(new URL(manifest.start_url, url).href, base);
        assert.equal(new URL(manifest.scope, url).href, base);
        for (const icon of manifest.icons) {
            assert.ok(new URL(icon.src, url).href.startsWith(base));
        }
    }
});

test("the manifest and Apple touch icon ship PNGs at the advertised sizes", () => {
    function checkPng(path, size) {
        const png = readFileSync(new URL(path, import.meta.url));
        assert.equal(png.toString("ascii", 1, 4), "PNG");
        assert.equal(png.readUInt32BE(16), size);
        assert.equal(png.readUInt32BE(20), size);
    }
    for (const size of [192, 512]) {
        const icon = manifest.icons.find(icon => icon.sizes === `${size}x${size}` && (icon.purpose ?? "any") === "any");
        assert.equal(icon.type, "image/png");
        checkPng(`../public/${icon.src}`, size);
    }
    checkPng("../src/app/apple-icon.png", 180);
});

function browser(standalone = false) {
    const display = Object.assign(new EventTarget(), { matches: standalone });
    return Object.assign(new EventTarget(), {
        isSecureContext: true, navigator: {}, matchMedia: () => display,
    });
}

test("a native install offer is deferred until requested and cleared after installation", () => {
    const tab = browser();
    let option;
    const stop = watchInstallation(tab, value => { option = value; });
    assert.equal(option, undefined);
    const event = new Event("beforeinstallprompt", { cancelable: true });
    event.prompt = () => assert.fail("Prompt requires a user action");
    tab.dispatchEvent(event);
    assert.ok(event.defaultPrevented);
    assert.equal(option, event);
    tab.dispatchEvent(new Event("appinstalled"));
    assert.equal(option, undefined);
    stop();
    tab.dispatchEvent(event);
    assert.equal(option, undefined);
});

test("the Share instructions are available in iOS browser tabs only", () => {
    const tab = browser();
    tab.navigator.standalone = false;
    const options = [];
    const stop = watchInstallation(tab, option => options.push(option));
    assert.deepEqual(options, ["share"]);
    stop();
    tab.navigator.standalone = true;
    watchInstallation(tab, () => assert.fail("Already launched from the Home Screen"));
});

test("standalone and insecure pages do not offer installation", () => {
    for (const tab of [browser(true), Object.assign(browser(), { isSecureContext: false })]) {
        tab.navigator.standalone = false;
        const options = [];
        watchInstallation(tab, option => options.push(option));
        tab.dispatchEvent(Object.assign(new Event("beforeinstallprompt"), { prompt() {} }));
        assert.deepEqual(options, []);
    }
});
