import assert from "node:assert/strict";
import { register } from "node:module";
import { describe, it } from "node:test";
register(new URL("./ts-alias-loader.mjs", import.meta.url));

const {
  formatSpeedSummary,
  measurePageResponseSamples,
  summarizeResponseSamples,
} = await import("@/lib/page-speed");

function mockResponse(html = "<html></html>", status = 200) {
  let cancelled = false;
  let read = false;
  return {
    ok: status >= 200 && status < 300,
    status,
    body: {
      cancel: async () => {
        cancelled = true;
      },
    },
    text: async () => {
      read = true;
      return html;
    },
    get cancelled() {
      return cancelled;
    },
    get read() {
      return read;
    },
  };
}

describe("Page speed 3-sample median measurement", () => {
  it("reports median 310 ms and range 280–900 ms without flagging a single slow sample", () => {
    const summary = summarizeResponseSamples([900, 280, 310]);
    assert.ok(summary);
    assert.equal(summary.median, 310);
    assert.equal(summary.min, 280);
    assert.equal(summary.max, 900);
    assert.equal(summary.count, 3);
    assert.equal(summary.slow, false);
    const formatted = formatSpeedSummary(summary);
    assert.equal(formatted.headline, "Typical response 310 ms");
    assert.equal(formatted.range, "Range 280–900 ms");
  });

  it("flags slow warning only when median exceeds 1000 ms and preserves exact values", () => {
    const oneSlow = summarizeResponseSamples([250, 290, 2450]);
    assert.ok(oneSlow);
    assert.equal(oneSlow.median, 290);
    assert.equal(oneSlow.max, 2450);
    assert.equal(oneSlow.slow, false);

    const medianSlow = summarizeResponseSamples([900, 1200, 2450]);
    assert.ok(medianSlow);
    assert.equal(medianSlow.median, 1200);
    assert.equal(medianSlow.min, 900);
    assert.equal(medianSlow.max, 2450);
    assert.equal(medianSlow.slow, true);
  });

  it("runs 3 requests sequentially and only reads HTML on the first response", async () => {
    const timings = [280, 310, 900];
    let clock = 0;
    let active = 0;
    let maxActive = 0;
    let callIndex = 0;
    const responses = [];

    const result = await measurePageResponseSamples({
      target: "/",
      captureFirstHtml: true,
      signal: new AbortController().signal,
      now: () => clock,
      fetchImpl: async () => {
        active++;
        maxActive = Math.max(maxActive, active);
        const res = mockResponse(`<img src="/api/media/asset/a.webp">`, 200);
        responses.push(res);
        clock += timings[callIndex++];
        await Promise.resolve();
        active--;
        return res;
      },
    });

    assert.equal(maxActive, 1);
    assert.equal(callIndex, 3);
    assert.ok(result && result.ok);
    assert.equal(result.summary.median, 310);
    assert.equal(result.summary.min, 280);
    assert.equal(result.summary.max, 900);
    assert.equal(result.firstHtml, `<img src="/api/media/asset/a.webp">`);
    assert.equal(responses[0].read, true);
    assert.equal(responses[1].cancelled, true);
    assert.equal(responses[2].cancelled, true);
  });

  it("aborts cleanly on page switch without completing remaining requests", async () => {
    const controller = new AbortController();
    let calls = 0;
    const result = await measurePageResponseSamples({
      target: "/about",
      signal: controller.signal,
      fetchImpl: async () => {
        calls++;
        controller.abort();
        return mockResponse();
      },
    });
    assert.equal(result, null);
    assert.equal(calls, 1);
  });

  it("reports timeout with completed count when a request exceeds timeoutMs", async () => {
    let calls = 0;
    let clock = 0;
    const result = await measurePageResponseSamples({
      target: "/blog",
      timeoutMs: 30,
      signal: new AbortController().signal,
      now: () => clock,
      fetchImpl: async (_url, init) => {
        calls++;
        if (calls === 1) {
          clock += 240;
          return mockResponse();
        }
        return await new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            reject(new DOMException("Aborted", "AbortError"));
          });
        });
      },
    });
    assert.ok(result && !result.ok);
    assert.equal(result.kind, "timeout");
    assert.equal(result.completed, 1);
    assert.equal(result.total, 3);
  });

  it("reports insufficient samples on partial HTTP failure and unavailable on first failure", async () => {
    let i = 0;
    let clock = 0;
    const partial = await measurePageResponseSamples({
      target: "/courses",
      signal: new AbortController().signal,
      now: () => clock,
      fetchImpl: async () => {
        i++;
        clock += 200;
        return mockResponse("", i === 3 ? 500 : 200);
      },
    });
    assert.ok(partial && !partial.ok);
    assert.equal(partial.kind, "insufficient");
    assert.equal(partial.completed, 2);

    const none = await measurePageResponseSamples({
      target: "/missing",
      signal: new AbortController().signal,
      fetchImpl: async () => mockResponse("", 503),
    });
    assert.ok(none && !none.ok);
    assert.equal(none.kind, "unavailable");
    assert.equal(none.completed, 0);
  });
});
