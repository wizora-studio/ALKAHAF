import assert from "node:assert/strict";
import { after, test } from "node:test";
import { register } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { evaluatePage, budgets, checkRenderBudget } from "../scripts/check-build-speed.mjs";

register(new URL("./ts-alias-loader.mjs", import.meta.url));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "alka-speed-"));
process.env.ALKAHAF_FORCE_SQLITE = "1";
process.env.SQLITE_DB_PATH = path.join(dir, "media.db");
process.env.CMS_UPLOADS_DIR = path.join(dir, "uploads");
const { closeSqliteDb } = await import("@/lib/db/local-sqlite");
const { uploadMediaAsset, replaceMediaAssetFile } = await import("@/services/media.service");
const { getImageProfiles } = await import("@/services/media-profiles");
const { imageWarning, mobileBudget } = await import("@/lib/media-performance");
const { createRedirectIndex } = await import("@/services/redirect-index");
const admin = {email: "editor@example.test"};

after(() => {
  closeSqliteDb();
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 4 });
});

test("each over-budget metric fails the build check, including uncached image payloads", () => {
  assert.deepEqual(evaluatePage("/", budgets), []);
  for (const [key,value] of Object.entries(budgets)) {
    assert.equal(evaluatePage("/blog", {...budgets,[key]:value+1}).length, 1);
  }
});

test("public routes retain ISR budgets, including articles and scheduling exceptions", () => {
  const route = seconds => ({ initialRevalidateSeconds: seconds });
  for (const path of ["/", "/blog/guide", "/pricing", "/courses/tajweed"]) {
    assert.equal(checkRenderBudget(path, route(60)).length, 1);
    assert.deepEqual(checkRenderBudget(path, route(21600)), []);
    assert.deepEqual(checkRenderBudget(path, route(false)), []);
  }
  for (const path of ["/blog", "/sitemap.xml"]) {
    assert.deepEqual(checkRenderBudget(path, route(60)), []);
    assert.equal(checkRenderBudget(path, undefined).length, 1);
    assert.equal(checkRenderBudget(path, route(0)).length, 1);
  }
});

test("a burst across different routes shares a bounded redirect index and refreshes after expiry", async () => {
  let calls = 0, now = 0;
  const signal = new AbortController().signal;
  const check = createRedirectIndex(async () => {
    calls++;
    return new Set([now ? "/new" : "/old"]);
  }, () => now);
  const paths = ["/old", "/courses", "/blog", "/pricing", "/new"];
  assert.deepEqual(await Promise.all(paths.map(p => check(p, signal))), [true,false,false,false,false]);
  assert.equal(await check("/about", signal), false);
  assert.equal(calls, 1);
  now = 15001;
  assert.equal(await check("/new", signal), true);
  assert.equal(await check("/old", signal), false);
  assert.equal(calls, 2);
});

test("repeat pages don't wait for the shared refresh, but new paths and hard expiry do", async () => {
  let now = 0, calls = 0;
  const signal = new AbortController().signal;
  const jobs = [];
  const defer = work => jobs.push(work);
  const refresh = Promise.withResolvers();
  const check = createRedirectIndex(async () => {
    calls++;
    if (calls === 1) return new Set(["/old"]);
    if (calls === 2) return refresh.promise;
    return new Set(["/changed"]);
  }, () => now);
  assert.equal(await check("/about", signal, defer), false);
  assert.equal(await check("/old", signal, defer), true);
  now = 16000;
  assert.equal(await check("/about", signal, defer), false);
  assert.equal(await check("/old", signal, defer), true);
  const unfamiliar = check("/new", signal, defer);
  assert.equal(calls, 2);
  assert.equal(jobs.length, 2);
  refresh.resolve(new Set(["/about", "/new"]));
  await Promise.all(jobs);
  assert.equal(await unfamiliar, true);
  assert.equal(await check("/about", signal, defer), true);
  now += 60000;
  assert.equal(await check("/about", signal, defer), false);
  assert.equal(calls, 3);
});

test("a failed or truncated index never suppresses active redirect lookups", async () => {
  let calls = 0;
  const signal = new AbortController().signal;
  const check = createRedirectIndex(async () => {
    if (++calls === 1) throw new Error("timeout");
    return null;
  });
  await assert.rejects(check("/old", signal), /timeout/);
  assert.equal(await check("/old", signal), true);
  assert.equal(await check("/other", signal), true);
  assert.equal(calls, 2);
});

test("CMS uses actual WebP variants and refreshes image URLs after replacement", async () => {
  const asset = await uploadMediaAsset({
    buffer: fs.readFileSync("public/images/quran-hero.png"), originalFilename: "hero.png", admin,
  });
  const profile = (await getImageProfiles([asset.public_url]))[asset.public_url];
  assert(profile.width <= 1600);
  assert(profile.width > 800);
  assert.match(profile.srcSet, /480w\.webp\?v=\S+ 480w/);
  assert.match(profile.srcSet, /800w\.webp\?v=\S+ 800w/);
  assert.equal(profile.mobileBytes, asset.variants.md.size_bytes);
  assert(imageWarning({...profile, mobileBytes:mobileBudget+1}));
  for (const image of Object.values(asset.variants)) {
    const meta = await sharp(fs.readFileSync(path.join(process.env.CMS_UPLOADS_DIR, image.storage_path))).metadata();
    assert.equal(meta.width,image.width);
    assert.equal(meta.format,"webp");
    assert(image.width < asset.width);
  }
  const pixels = Buffer.from([55,160,5,200,254,20,154,255]);
  const tiny = await sharp(pixels, {raw:{width:2,height:1,channels:4}}).png().toBuffer();
  const next = await replaceMediaAssetFile({id:asset.id,originalFilename:"logo.png", buffer:tiny});
  assert.equal(next.public_url,asset.public_url);
  const changed = (await getImageProfiles([next.public_url]))[next.public_url];
  assert.notEqual(changed.thumbnail,profile.thumbnail);
  assert.equal(changed.width,2);
  assert.deepEqual(next.variants,{});
  assert.deepEqual(await sharp(fs.readFileSync(path.join(process.env.CMS_UPLOADS_DIR,next.storage_path))).raw().toBuffer(),pixels);
  assert.deepEqual(await getImageProfiles(["https://example.test/a.png","/images/quran-hero.png"]),{});
});

test("reject corrupt media even with a valid PNG signature", async () => {
  const buffer = fs.readFileSync("public/images/quran-hero.png").subarray(0, 32);
  await assert.rejects(uploadMediaAsset({buffer,originalFilename:"bad.png",admin}),
    err=>["IMAGE_PROCESSING_FAILED","INVALID_IMAGE"].includes(err.code));
});
