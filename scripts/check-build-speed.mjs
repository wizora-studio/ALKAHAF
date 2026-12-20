import { readFileSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { parse } from "node-html-parser";
import sharp from "sharp";

export const budgets = { scriptsAndStyles: 350 * 1024, html: 90 * 1024, rawImage: 550 * 1024, eagerImages: 5 };

export function checkRenderBudget(path, route) {
  const seconds = route?.initialRevalidateSeconds;
  if (seconds === false) return [];
  // Scheduling is also checked on the blog listing and sitemap between cron runs.
  const minimum = path === "/blog" || path === "/sitemap.xml" ? 60 : 3600;
  if (typeof seconds !== "number" || seconds <= 0) return [path + " lost prerendering"];
  return seconds < minimum ? [path + " regenerates too often: " + seconds + "s"] : [];
}

export function evaluatePage(route, metrics) {
  const problems = [];
  for (const [metric, limit] of Object.entries(budgets)) {
    if (metrics[metric] > limit) problems.push(route + " " + metric + " " + metrics[metric] + " exceeds " + limit);
  }
  return problems;
}

// This check runs inside the build. It makes no network calls, uses real
// emitted assets and fails before Vercel promotes the new deployment.
export async function checkBuild(root = process.cwd()) {
  const read = file => readFileSync(resolve(root, file), "utf8");
  const { routes } = JSON.parse(read(".next/prerender-manifest.json"));
  const sitemap = read(".next/server/app/sitemap.xml.body");
  const paths = new Set(["/", "/blog", "/programs", "/pricing", "/courses/tajweed"]);
  for (const [, loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) paths.add(new URL(loc).pathname);
  for (const path of Object.keys(routes)) if (path.startsWith("/blog/")) paths.add(path);
  const problems = [];
  const files = new Map();
  const optimized = new Map();
  const maxima = { html: 0, scriptsAndStyles: 0, rawImage: 0, eagerImages: 0 };
  problems.push(...checkRenderBudget("/sitemap.xml", routes["/sitemap.xml"]));
  for (const path of paths) {
    problems.push(...checkRenderBudget(path, routes[path]));
    if (!routes[path] || routes[path].initialRevalidateSeconds === 0) continue;
    const html = read(".next/server/app" + (path === "/" ? "/index" : path) + ".html");
    const doc = parse(html);
    const chunks = new Set();
    for (const tag of doc.querySelectorAll("script[src], link[href]")) {
      const url = (tag.getAttribute("src") || tag.getAttribute("href")).split("?")[0];
      if (url.startsWith("/_next/static/") && /\.(js|css)$/.test(url)) chunks.add(url);
    }
    if (!chunks.size) problems.push(path + " has no measurable Next chunks");
    let scriptsAndStyles = 0;
    for (const chunk of chunks) {
      if (!files.has(chunk)) files.set(chunk, gzipSync(read(".next/" + chunk.slice(7))).length);
      scriptsAndStyles += files.get(chunk);
    }
    let eagerImages = 0, rawImage = 0;
    for (const img of doc.querySelectorAll("img")) {
      if (img.getAttribute("loading") === "lazy") continue;
      eagerImages++;
      const src = img.getAttribute("src") || "";
      if (src.startsWith("data:")) rawImage += src.length;
      // Estimate the mobile WebP delivered by Next, not the size of the source PNG.
      if (src.startsWith("/_next/image?")) {
        const params = new URL(src, "http://localhost").searchParams;
        const original = params.get("url") || "";
        if (original.startsWith("/images/")) {
          const file = resolve(root, "public", "." + original.split(/[?#]/)[0]);
          if (!file.startsWith(resolve(root, "public/images") + sep)) throw new Error("Bad image path");
          const width = Math.min(828, Number(params.get("w")) || 828);
          if (!optimized.has(src)) {
            const buffer = await sharp(file).rotate().resize({ width, withoutEnlargement: true })
              .webp({ quality: Number(params.get("q")) || 75 }).toBuffer();
            optimized.set(src, buffer.length);
          }
          rawImage += optimized.get(src);
        }
      }
      if (!src.startsWith("/images/") || img.getAttribute("srcset")) continue;
      const file = resolve(root, "public", "." + src.split(/[?#]/)[0]);
      if (file.startsWith(resolve(root, "public/images") + sep)) rawImage += statSync(file).size;
    }
    const metrics = { html: gzipSync(html).length, scriptsAndStyles, rawImage, eagerImages };
    problems.push(...evaluatePage(path, metrics));
    for (const key in maxima) maxima[key] = Math.max(maxima[key], metrics[key]);
  }
  console.log("Build speed check", paths.size, "pages. Largest values", maxima);
  if (problems.length) throw new Error(problems.join("\n"));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await checkBuild();
