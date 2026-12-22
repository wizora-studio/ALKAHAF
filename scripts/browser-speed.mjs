import { chromium } from "playwright-core";
import { existsSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";

const live = process.argv.includes("--live");
const origin = live ? "https://www.alkahafacademy.com" : "http://127.0.0.1:3296";
const previous = live && existsSync("previous-speed.json")
  ? JSON.parse(readFileSync("previous-speed.json", "utf8")).metrics : {};
const metrics = {};
const median = values => [...values].sort((a,b) => a-b)[Math.floor(values.length / 2)];
const rows = ["| Device and route | TTFB ms | LCP ms | CLS | Previous LCP ms | Idle prefetch requests (max) |", "|---|---:|---:|---:|---:|---:|"];
let server, browser;

async function waitForSite() {
  for (let i=0; i<40; i++) {
    if (server?.exitCode != null) throw new Error("Next server exited during startup");
    try {
      const res = await fetch(origin + "/", {signal: AbortSignal.timeout(8000)});
      const html = await res.text();
      if (res.ok && (!live || !process.env.EXPECT_RELEASE ||
        html.includes('data-release="' + process.env.EXPECT_RELEASE.slice(0, 12) + '"'))) return;
    } catch { /* startup or DNS delay */ }
    await wait(live ? 3000 : 500);
  }
  throw new Error("Expected deployment did not become ready");
}

async function sample(route, mobile) {
  const page = await browser.newPage(mobile
    ? { viewport: {width:390,height:844}, isMobile:true, hasTouch:true, deviceScaleFactor:2 }
    : { viewport: {width:1360,height:900} });
  try {
    let prefetches = 0;
    page.on("request", request => {
      const headers = request.headers();
      if (headers.rsc === "1" || headers["next-router-prefetch"] || headers["next-router-segment-prefetch"]) prefetches++;
    });
    await page.addInitScript(() => {
      window.vitals = {lcp:0,cls:0};
      new PerformanceObserver(list => {
        window.vitals.lcp = Math.round(list.getEntries().at(-1).startTime);
      }).observe({type:"largest-contentful-paint",buffered:true});
      let start=0, last=0, score=0;
      new PerformanceObserver(list => {
        for(const e of list.getEntries()){
          if(e.hadRecentInput) continue;
          if(e.startTime-last >= 1000 || e.startTime-start >= 5000 || !start){
            start=e.startTime;
            score=0;
          }
          last=e.startTime;
          score+=e.value;
          window.vitals.cls=Math.max(window.vitals.cls,score);
        }
      }).observe({type:"layout-shift",buffered:true});
    });
    const response = await page.goto(origin+route,{waitUntil:"load",timeout:40000});
    if(response?.status()!==200 || new URL(page.url()).pathname!==route) throw new Error("Failed route " + route);
    await page.locator("h1").first().waitFor({timeout:5000});
    await page.waitForTimeout(1200);
    const result=await page.evaluate(()=>({
      ...window.vitals, ttfb:Math.round(performance.getEntriesByType("navigation")[0].responseStart),
      broken:[...document.images].some(img=>img.loading!=="lazy" && !img.naturalWidth)
    }));
    if(!result.lcp || result.broken) throw new Error("Missing LCP or broken priority image at " + route);
    return { ...result, prefetches };
  } finally { await page.close(); }
}

// Check the high fan-out surfaces once per local CI build. Do not generate
// artificial menu traffic on the production deployment.
async function checkNavigation() {
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
  const targets = [];
  page.on("request", request => {
    if (request.headers().rsc === "1") targets.push(new URL(request.url()).pathname);
  });
  try {
    await page.goto(origin + "/blog", {waitUntil:"load"});
    await page.locator("footer").last().scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    if (targets.length) throw new Error("Unexpected idle navigation: " + targets.join(", "));
    await page.evaluate(() => window.scrollTo({top:0, behavior:"instant"}));
    await page.waitForTimeout(100);
    await page.mouse.move(550,150);
    await page.waitForTimeout(800);
    const allowed = new Set(["/", "/about", "/contact", "/admissions", "/free-trial"]);
    if (!targets.includes("/about") || targets.some(path => !allowed.has(path))) {
      throw new Error("Unexpected main menu prefetch: " + targets.join(", "));
    }
    await page.getByRole("button", {name:"Programs", exact:true}).hover();
    const course = page.locator('nav a[href="/courses/tajweed"]:visible');
    await course.waitFor({timeout:5000});
    await page.waitForTimeout(1200);
    for (const path of ["/courses/tajweed","/courses/noorani-qaida","/courses/hifz","/courses/arabic","/programs"]) {
      allowed.add(path);
    }
    if (!targets.includes("/courses/tajweed") || targets.some(path => !allowed.has(path)) ||
        targets.length > allowed.size * 2) throw new Error("Unexpected menu traffic: " + targets.join(", "));
    targets.length = 0;
    await course.click();
    await page.waitForURL(origin + "/courses/tajweed", {timeout:10000});
    await page.locator("h1").first().waitFor({timeout:5000});
    if (targets.includes("/courses/tajweed")) throw new Error("Warm course click waited for another route request");
    console.log("Navigation passed: no idle routes, bounded menu traffic, warm course opened from memory.");

    // Hold a real navigation open to expose late hover timers and loader flashes.
    let requests = 0;
    await page.route("**/schedule?*", async route => {
      if (route.request().headers().rsc === "1") {
        requests++;
        await wait(900);
      }
      await route.continue();
    });
    const schedule = page.locator('footer a[href="/schedule"]:visible').first();
    await schedule.hover();
    await page.waitForTimeout(180);
    await schedule.click();
    const progress = page.locator('[data-smart-loader="true"]');
    await progress.locator(":scope > div").first().waitFor({timeout:3000});
    await page.waitForTimeout(200);
    if (await progress.locator("svg").count()) throw new Error("Full card appeared on a short wait");
    await page.waitForURL(origin + "/schedule", {timeout:10000});
    await progress.waitFor({state:"detached",timeout:3000});
    if (requests !== 1) throw new Error("Expected one Schedule route request on quick click, saw " + requests);
    console.log("Quick click passed: one route request and no full-screen card.");
  } finally { await page.close(); }
}

try {
  if (!live && !process.argv.includes("--running")) {
    if(process.env.ALKAHAF_FORCE_SQLITE!=="1" || !process.env.SQLITE_DB_PATH) {
      throw new Error("Use an isolated SQLite fixture for local checks or --running for an existing test server.");
    }
    server=spawn(process.execPath, ["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3296"],
      {stdio:"inherit",windowsHide:true});
  }
  await waitForSite();
  const sitemap = await (await fetch(origin + "/sitemap.xml")).text();
  const blogs = [...sitemap.matchAll(/<loc>https:\/\/www\.alkahafacademy\.com(\/blog\/[a-z0-9-]+)<\/loc>/g)].map(m=>m[1]);
  if(!blogs.length) throw new Error("No articles in sitemap");
  const article=blogs.find(p=>p.includes("madd-rules-in-tajweed")) ?? blogs[0];
  browser=await chromium.launch({channel:"chrome",args:["--disable-background-networking"]});
  if (!live) await checkNavigation();
  for(const mobile of [true,false]) {
    for(const route of ["/","/programs","/blog",article]){
      const key=(mobile?"Mobile ":"Desktop ")+route;
      const results=[];
      for(let n=0;n<3;n++) {
        try {
          results.push(await sample(route,mobile));
        } catch (error) {
          console.warn("::warning::Retrying " + key + " after " + error.message.split("\n")[0]);
          results.push(await sample(route,mobile));
        }
      }
      const ttfb=median(results.map(r=>r.ttfb)), lcp=median(results.map(r=>r.lcp));
      const cls=Number(median(results.map(r=>r.cls)).toFixed(3));
      const prefetches=Math.max(...results.map(r=>r.prefetches));
      metrics[key]={ttfb,lcp,cls,prefetches};
      const old=previous[key];
      const slower=old && (lcp>old.lcp*1.3+300 || ttfb>old.ttfb*1.4+200 || cls>old.cls+0.1);
      const line="| "+[key,ttfb,lcp,cls,old?.lcp??"—",prefetches].join(" | ")+" |";
      rows.push(line);
      console.log(line);
      if(slower || ttfb>1000 || lcp>2500 || cls>0.1) console.warn("::warning::Slow page or regression "+line);
      if(ttfb>2000 || lcp>4000 || cls>0.25) process.exitCode=1;
      if(prefetches>0) {
        console.error("::error::Unexpected automatic route prefetch on "+key);
        process.exitCode=1;
      }
    }
  }
  if(live) writeFileSync("live-speed.json",JSON.stringify({
    release:process.env.EXPECT_RELEASE, measuredAt:new Date().toISOString(), metrics
  },null,2));
} finally {
  if(process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY,rows.join("\n")+"\n");
  await browser?.close();
  if(server && server.exitCode===null) {
    const closed=once(server,"exit");
    server.kill();
    await closed;
  }
}
