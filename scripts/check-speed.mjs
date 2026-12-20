// Run with Node 24. Optionally pass the origin of a local production build.
const origin = new URL(process.argv[2] || "https://www.alkahafacademy.com").origin;
const routes = [
  "/", "/programs", "/courses/tajweed", "/pricing", "/blog",
  "/blog/madd-rules-in-tajweed-for-beginners", "/sitemap.xml",
];

async function sample(path) {
  const start = performance.now();
  const response = await fetch(origin + path, {
    redirect: "manual",
    signal: AbortSignal.timeout(20_000),
  });
  const ms = Math.round(performance.now() - start);
  await response.arrayBuffer();
  if (response.status !== 200) throw new Error(`HTTP ${response.status}`);
  const cache = response.headers.get("x-vercel-cache") ?? response.headers.get("x-nextjs-cache") ?? "-";
  return { ms, cache };
}

console.log(`${origin}  |  Time to response headers (ms), including network. First request may already be cached.`);
for (const path of routes) {
  try {
    const first = await sample(path);
    const repeats = [];
    for (let i = 0; i < 3; i++) repeats.push(await sample(path));
    const times = repeats.map(({ ms }) => ms).sort((a, b) => a - b);
    const cache = [first, ...repeats].map((r) => r.cache).join("/");
    console.log(`${path}  first ${first.ms}  repeat median ${times[1]}  max ${Math.max(first.ms, ...times)}  cache ${cache}`);
  } catch (error) {
    console.error(path, error.cause?.message || error.message);
    process.exitCode = 1;
  }
}
