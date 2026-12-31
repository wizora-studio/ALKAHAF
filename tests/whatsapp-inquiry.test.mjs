import assert from "node:assert/strict";
import { register } from "node:module";
import { it } from "node:test";

register(new URL("./ts-alias-loader.mjs", import.meta.url));
const { submitWhatsAppInquiry } = await import("@/lib/whatsapp-inquiry");

const lead = {
  customerName: "TEST",
  phone: "+12025550134",
  topic: "Online Quran & Tajweed",
  message: "Mon & Thu + Saturday? 5:30 #1",
  source: "Website",
};
const message = [lead.customerName, lead.phone, lead.topic, lead.message].join("\n");

function setup(t, width, touches, save, blocked = false) {
  const calls = [];
  const tab = { opener: {} };
  const location = { href: "" };
  const open = t.mock.fn(() => {
    calls.push("open");
    return blocked ? null : tab;
  });
  const fetch = t.mock.method(globalThis, "fetch", (url, options) => {
    calls.push("save");
    return save(url, options);
  });
  globalThis.window = { innerWidth: width, location, open };
  Object.defineProperty(navigator, "maxTouchPoints", { configurable: true, value: touches });
  t.after(() => {
    delete globalThis.window;
    delete navigator.maxTouchPoints;
  });
  submitWhatsAppInquiry(lead, message);
  assert.equal(fetch.mock.callCount(), 1);
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, "/api/leads");
  assert.equal(options.method, "POST");
  assert.equal(options.keepalive, true);
  assert.deepEqual(JSON.parse(options.body), lead);
  return { calls, location, open, tab };
}

for (const [width, touches] of [[390, 5], [768, 0], [1024, 5]]) {
  it(`opens wa.me in the same tab immediately at ${width}px with ${touches} touch points`, t => {
    const { open, location } = setup(t, width, touches, () => new Promise(() => {}));
    assert.equal(open.mock.callCount(), 0);
    const url = new URL(location.href);
    assert.equal(url.origin + url.pathname, "https://wa.me/923222597066");
    assert.equal(url.searchParams.get("text"), message);
  });
}

it("opens WhatsApp Web in a new desktop tab before the save completes", t => {
  const { calls, location, open, tab } = setup(t, 1366, 0, () => new Promise(() => {}));
  assert.deepEqual(calls, ["save", "open"]);
  assert.equal(location.href, "");
  assert.equal(tab.opener, null);
  const [href, target] = open.mock.calls[0].arguments;
  const url = new URL(href);
  assert.equal(target, "_blank");
  assert.equal(url.origin + url.pathname, "https://web.whatsapp.com/send");
  assert.equal(url.searchParams.get("phone"), "923222597066");
  assert.equal(url.searchParams.get("text"), message);
});

it("continues if the network throws and the desktop popup is blocked", t => {
  t.mock.method(console, "error", () => {});
  const { location } = setup(t, 1366, 0, () => { throw Error("offline"); }, true);
  assert.equal(new URL(location.href).searchParams.get("text"), message);
});

it("continues on mobile even when the server rejects the lead", async t => {
  const log = t.mock.method(console, "error", () => {});
  const { location } = setup(t, 390, 5, async () => new Response(null, { status: 429 }));
  assert.equal(new URL(location.href).searchParams.get("text"), message);
  await Promise.resolve();
  assert.equal(log.mock.callCount(), 1);
});
