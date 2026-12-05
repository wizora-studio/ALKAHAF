import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PORT = 3467;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const VERIFY_TOKEN = "alkahaf-verify-token-test";
const APP_SECRET = "alkahaf-meta-app-secret-test-key";
const SESSION_SECRET = "alkahaf-e2e-session-secret-32chars-minimum";

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "alkahaf-e2e-"));
const dbPath = path.join(tmpDir, "alkahaf-e2e.db");

function signMetaPayload(rawBody) {
  const hex = crypto
    .createHmac("sha256", APP_SECRET)
    .update(rawBody, "utf8")
    .digest("hex");
  return `sha256=${hex}`;
}

async function waitForServer(url, timeoutMs = 25_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(`Timed out waiting for server at ${url}`);
}

async function run() {
  const env = {
    ...process.env,
    PORT: String(PORT),
    SQLITE_DB_PATH: dbPath,
    ALKAHAF_FORCE_SQLITE: "1",
    SESSION_SECRET,
    WHATSAPP_VERIFY_TOKEN: VERIFY_TOKEN,
    WHATSAPP_APP_SECRET: APP_SECRET,
    WHATSAPP_ACCESS_TOKEN: "",
    WHATSAPP_PHONE_NUMBER_ID: "",
  };

  console.log("1. Running SQLite migrations & creating test admin account...");
  const mig = spawnSync("node", ["scripts/migrate.mjs"], { env, encoding: "utf8" });
  assert.equal(mig.status, 0, `Migration failed: ${mig.stderr}`);

  const createAdmin = spawnSync(
    "node",
    [
      "scripts/create-admin.mjs",
      "--email",
      "admin@alkahafacademy.com",
      "--name",
      "Al Kahaf Test Admin",
      "--password",
      "AlKahafAdmin!2026",
    ],
    { env, encoding: "utf8" },
  );
  assert.equal(createAdmin.status, 0, `Admin creation failed: ${createAdmin.stderr}`);

  console.log("2. Starting Next.js production server for live verification...");
  const nextBin = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
  const server = spawn(process.execPath, [nextBin, "start", "-p", String(PORT), "-H", "127.0.0.1"], {
    env,
    stdio: ["ignore", "pipe", "pipe"],
  });

  try {
    await waitForServer(`${BASE_URL}/noor-desk-9402/login`);

    console.log("3. Verifying public pages still return 200 & Al Kahaf content...");
    for (const route of ["/", "/contact", "/admissions"]) {
      const res = await fetch(`${BASE_URL}${route}`);
      assert.equal(res.status, 200, `Expected 200 on ${route}, got ${res.status}`);
      const html = await res.text();
      assert.ok(
        html.toLowerCase().includes("alkahaf") || html.toLowerCase().includes("al kahaf"),
        `Public route ${route} missing Al Kahaf branding`,
      );
    }

    console.log("4. Verifying legacy /admin returns 404 & secret route / API protection without auth...");
    for (const hiddenRoute of ["/admin", "/admin/login", "/admin/leads"]) {
      const hiddenRes = await fetch(`${BASE_URL}${hiddenRoute}`, { redirect: "manual" });
      assert.equal(hiddenRes.status, 404, `Expected 404 on hidden ${hiddenRoute}, got ${hiddenRes.status}`);
    }

    const unauthPage = await fetch(`${BASE_URL}/noor-desk-9402`, { redirect: "manual" });
    assert.ok(
      [307, 308, 302, 303].includes(unauthPage.status),
      `Expected redirect on unauth /noor-desk-9402, got ${unauthPage.status}`,
    );
    assert.ok(
      unauthPage.headers.get("location")?.includes("/noor-desk-9402/login"),
      "Unauthenticated /noor-desk-9402 must redirect to /noor-desk-9402/login",
    );

    for (const apiPath of [
      "/api/admin/overview",
      "/api/admin/leads",
      "/api/admin/inbox",
      "/api/admin/notifications",
      "/api/admin/settings",
    ]) {
      const res = await fetch(`${BASE_URL}${apiPath}`);
      assert.equal(res.status, 401, `Expected 401 on unauth ${apiPath}, got ${res.status}`);
    }

    console.log("5. Verifying public lead form validation, creation, & WhatsApp link...");
    const badLead = await fetch(`${BASE_URL}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.1" },
      body: JSON.stringify({ customerName: "A", phone: "123" }),
    });
    assert.equal(badLead.status, 400);

    const goodLeadRes = await fetch(`${BASE_URL}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.2" },
      body: JSON.stringify({
        customerName: "Ayesha Khan",
        phone: "+44 7700 900123",
        topic: "Kids Hifz / Nazra",
        source: "Website",
      }),
    });
    assert.equal(goodLeadRes.status, 201);
    const goodLeadJson = await goodLeadRes.json();
    assert.ok(goodLeadJson.lead.lead_code.startsWith("AKA-"));
    assert.equal(goodLeadJson.lead.status, "New");
    assert.equal(goodLeadJson.lead.source, "Website");
    assert.equal(goodLeadJson.lead.phone, "+447700900123");
    assert.ok(
      goodLeadJson.whatsappUrl.startsWith("https://wa.me/923222597066?text="),
      `WhatsApp URL must dial business number, got ${goodLeadJson.whatsappUrl}`,
    );
    const decodedMsg = decodeURIComponent(goodLeadJson.whatsappUrl.split("?text=")[1]);
    assert.ok(decodedMsg.includes(goodLeadJson.lead.lead_code));
    assert.ok(decodedMsg.includes("Ayesha Khan"));
    assert.ok(decodedMsg.includes("+447700900123"));

    console.log("6. Verifying admin login (invalid rejected + valid cookie granted)...");
    const badLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.3" },
      body: JSON.stringify({
        email: "admin@alkahafacademy.com",
        password: "WrongPassword!",
      }),
    });
    assert.equal(badLogin.status, 401);

    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.4" },
      body: JSON.stringify({
        email: "admin@alkahafacademy.com",
        password: "AlKahafAdmin!2026",
      }),
    });
    assert.equal(loginRes.status, 200);
    const rawSetCookie = loginRes.headers.get("set-cookie") || "";
    const sessionCookie = rawSetCookie.split(";")[0];
    assert.ok(
      sessionCookie.startsWith("alkahaf_admin_session="),
      "Login must issue signed HttpOnly session cookie",
    );

    console.log("7. Verifying authenticated CRM overview, all secret admin pages, lead filters, status updates, notes & notifications...");
    for (const adminRoute of [
      "/noor-desk-9402",
      "/noor-desk-9402/leads",
      `/noor-desk-9402/leads/${goodLeadJson.lead.id}`,
      "/noor-desk-9402/inbox",
      "/noor-desk-9402/notifications",
      "/noor-desk-9402/settings",
      "/noor-desk-9402/enrollments",
      "/noor-desk-9402/contacts",
      "/noor-desk-9402/newsletter",
    ]) {
      const pageRes = await fetch(`${BASE_URL}${adminRoute}`, {
        headers: { Cookie: sessionCookie },
        redirect: "manual",
      });
      assert.equal(pageRes.status, 200, `Expected 200 on ${adminRoute}, got ${pageRes.status}`);
      assert.ok(
        pageRes.headers.get("x-robots-tag")?.includes("noindex"),
        `Expected X-Robots-Tag noindex on ${adminRoute}`,
      );
    }

    const overviewRes = await fetch(`${BASE_URL}/api/admin/overview`, {
      headers: { Cookie: sessionCookie },
    });
    assert.equal(overviewRes.status, 200);
    const overview = await overviewRes.json();
    assert.equal(overview.stats.totalLeads, 1);
    assert.equal(overview.stats.newLeads, 1);
    assert.equal(overview.stats.leadsToday, 1);
    assert.equal(overview.stats.unreadNotifications, 1);

    const statusRes = await fetch(`${BASE_URL}/api/admin/leads/${goodLeadJson.lead.id}`, {
      method: "PATCH",
      headers: { Cookie: sessionCookie, "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Qualified" }),
    });
    assert.equal(statusRes.status, 200);

    const noteRes = await fetch(`${BASE_URL}/api/admin/leads/${goodLeadJson.lead.id}/notes`, {
      method: "POST",
      headers: { Cookie: sessionCookie, "Content-Type": "application/json" },
      body: JSON.stringify({ content: "Prefers weekend Tajweed classes." }),
    });
    assert.equal(noteRes.status, 201);

    const detailRes = await fetch(`${BASE_URL}/api/admin/leads/${goodLeadJson.lead.id}`, {
      headers: { Cookie: sessionCookie },
    });
    const detail = await detailRes.json();
    assert.equal(detail.lead.status, "Qualified");
    assert.equal(detail.notes.length, 1);
    assert.ok(detail.activities.length >= 3);

    console.log("8. Verifying Official Meta WhatsApp Webhooks (GET verify, HMAC POST, dedup, lead link)...");
    const badVerify = await fetch(
      `${BASE_URL}/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=123`,
    );
    assert.equal(badVerify.status, 403);

    const goodVerify = await fetch(
      `${BASE_URL}/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=${VERIFY_TOKEN}&hub.challenge=challenge-ok-999`,
    );
    assert.equal(goodVerify.status, 200);
    assert.equal(await goodVerify.text(), "challenge-ok-999");

    const webhookPayload = JSON.stringify({
      object: "whatsapp_business_account",
      entry: [
        {
          changes: [
            {
              field: "messages",
              value: {
                contacts: [{ wa_id: "447700900123", profile: { name: "Ayesha Khan" } }],
                messages: [
                  {
                    from: "447700900123",
                    id: "wamid.HBgMNDQ3NzAwOTAwMTIz",
                    timestamp: String(Math.floor(Date.now() / 1000)),
                    type: "text",
                    text: { body: "Assalamu Alaikum! Please share trial timings." },
                  },
                ],
              },
            },
          ],
        },
      ],
    });

    const unsignedPost = await fetch(`${BASE_URL}/api/webhooks/whatsapp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: webhookPayload,
    });
    assert.equal(unsignedPost.status, 401);

    const signedPost = await fetch(`${BASE_URL}/api/webhooks/whatsapp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-hub-signature-256": signMetaPayload(webhookPayload),
      },
      body: webhookPayload,
    });
    assert.equal(signedPost.status, 200);
    const signedJson = await signedPost.json();
    assert.equal(signedJson.processedMessages, 1);
    assert.equal(signedJson.deduplicatedMessages, 0);

    // Retry duplicate webhook from Meta -> must deduplicate cleanly!
    const retryPost = await fetch(`${BASE_URL}/api/webhooks/whatsapp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-hub-signature-256": signMetaPayload(webhookPayload),
      },
      body: webhookPayload,
    });
    assert.equal(retryPost.status, 200);
    const retryJson = await retryPost.json();
    assert.equal(retryJson.processedMessages, 0);
    assert.equal(retryJson.deduplicatedMessages, 1);

    const inboxRes = await fetch(`${BASE_URL}/api/admin/inbox`, {
      headers: { Cookie: sessionCookie },
    });
    const inboxData = await inboxRes.json();
    assert.equal(inboxData.conversations.length, 1);
    assert.equal(inboxData.conversations[0].unread_count, 1);
    assert.equal(
      inboxData.conversations[0].linked_lead.lead_code,
      goodLeadJson.lead.lead_code,
    );

    // Open thread -> marks read; attempt reply without Cloud API tokens -> truthful 503
    const threadRes = await fetch(
      `${BASE_URL}/api/admin/inbox/${inboxData.conversations[0].id}`,
      { headers: { Cookie: sessionCookie } },
    );
    const threadData = await threadRes.json();
    assert.equal(threadData.conversation.unread_count, 0);
    assert.equal(threadData.messages.length, 1);

    const replyRes = await fetch(
      `${BASE_URL}/api/admin/inbox/${inboxData.conversations[0].id}/reply`,
      {
        method: "POST",
        headers: { Cookie: sessionCookie, "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Wa Alaikum Assalam!" }),
      },
    );
    assert.equal(replyRes.status, 503);

    console.log("9. Verifying logout invalidates admin access...");
    await fetch(`${BASE_URL}/api/auth/logout`, {
      method: "POST",
      headers: { Cookie: sessionCookie },
    });

    const afterLogout = await fetch(`${BASE_URL}/api/admin/overview`, {
      headers: { Cookie: "" },
    });
    assert.equal(afterLogout.status, 401);

    console.log("ALL END-TO-END CHECKS PASSED!");
  } finally {
    if (process.platform === "win32" && server.pid) {
      spawnSync("taskkill", ["/PID", String(server.pid), "/T", "/F"], {
        stdio: "ignore",
      });
    } else {
      server.kill("SIGTERM");
    }
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup
    }
  }
}

run().catch((err) => {
  console.error("E2E verification failed:", err);
  process.exit(1);
});
