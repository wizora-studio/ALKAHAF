"use client";

import { useEffect, useState } from "react";
import { imageWarning, isManagedPhoto, type ImageProfile } from "@/lib/media-performance";

const kb = (n: number) => Math.ceil(n / 1024) + " KB";
const publicPath = /^\/(?!api\/|noor-desk-9402)(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/i;

export function PageSpeedPanel({ path, revision, sources, dashboard = false }: {
  path?: string;
  revision?: string | number;
  sources?: string[];
  dashboard?: boolean;
}) {
  const [selected, setSelected] = useState("/");
  const [routes, setRoutes] = useState(["/", "/blog", "/programs", "/pricing"]);
  const target = dashboard ? selected : path;
  const [run, setRun] = useState(0);
  const [timing, setTiming] = useState<number | null>(null);
  const [liveImages, setLiveImages] = useState<string[]>([]);
  const [profiles, setProfiles] = useState<Record<string, ImageProfile> | null>(null);
  const [mediaError, setMediaError] = useState(false);

  useEffect(() => {
    if (!dashboard) return;
    const controller = new AbortController();
    fetch("/sitemap.xml", { signal: controller.signal }).then(r => r.text()).then(xml => {
      const paths = Array.from(new DOMParser().parseFromString(xml, "application/xml").querySelectorAll("loc"),
        loc => new URL(loc.textContent || "/", location.origin).pathname).filter(p => publicPath.test(p));
      if (paths.length) setRoutes([...new Set(["/", ...paths])]);
    }).catch(() => {});
    return () => controller.abort();
  }, [dashboard, revision]);

  useEffect(() => {
    setTiming(null);
    setLiveImages([]);
    if (!target || !publicPath.test(target)) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      const start = performance.now();
      try {
        const res = await fetch(target, {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]),
          credentials: "omit", redirect: "error", cache: "no-store",
        });
        if (!res.ok) throw new Error();
        const elapsed = Math.round(performance.now() - start);
        const html = await res.text();
        if (controller.signal.aborted) return;
        setTiming(elapsed);
        if (dashboard) {
          // Template content is inert. Do not load or execute resources from the checked page.
          const template = document.createElement("template");
          template.innerHTML = html;
          setLiveImages(Array.from(template.content.querySelectorAll("img"), img => img.getAttribute("src") || ""));
        }
      } catch {
        if (!controller.signal.aborted) setTiming(-1);
      }
    }, 450);
    return () => { controller.abort(); clearTimeout(timer); };
  }, [target, revision, run, dashboard]);

  const photos = [...new Set((sources ?? liveImages).filter(Boolean))];
  const managed = photos.filter(isManagedPhoto);
  const external = photos.filter(url => /^https?:/.test(url) && !isManagedPhoto(url));
  const key = JSON.stringify(managed.slice(0, 60));
  useEffect(() => {
    setProfiles(null);
    setMediaError(false);
    if (key === "[]") return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/admin/media/profiles", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: key,
          signal: controller.signal,
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!controller.signal.aborted) setProfiles(data);
      } catch { if (!controller.signal.aborted) setMediaError(true); }
    }, 300);
    return () => { controller.abort(); clearTimeout(timer); };
  }, [key, run, revision]);

  const measured = Object.values(profiles ?? {});
  const total = measured.reduce((sum, p) => sum + p.mobileBytes, 0);
  const heavy = measured.filter(p => imageWarning(p));
  const slow = timing !== null && timing > 1000;
  return (
    <section className="rounded-2xl border border-[#EAE3D6] bg-white p-4 space-y-2 text-xs text-[#544033]" aria-label="Page speed">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-[#0B362A]">Page speed</h3>
        {target && <button type="button" onClick={() => setRun(n => n+1)}
          className="font-semibold underline underline-offset-2">Check again</button>}
      </div>
      {dashboard && <select aria-label="Page to check" value={selected} onChange={e => setSelected(e.target.value)}
        className="w-full max-w-md rounded-lg border border-[#EAE3D6] p-2">
        {routes.map(p => <option key={p}>{p}</option>)}
      </select>}
      <div aria-live="polite" className="space-y-1">
        <p className={slow ? "font-semibold text-amber-900" : ""}>
          {!target ? "Live timing available after publish." : timing === null ? "Checking published page…" :
           timing < 0 ? "Published page unavailable. Try again." :
           "Published page response in " + timing + " ms" + (slow ? " · Slow response. Retest to confirm." : "")}
        </p>
        {managed.length > 0 && <p>{mediaError ? "Could not check uploaded images." : !profiles ? "Checking uploaded images…" :
          measured.length + (measured.length === 1 ? " upload" : " uploads") + " measured · " + kb(total) + " at up to 800px each"}</p>}
        {profiles && measured.length < managed.length && <p>Some image sizes are unavailable.</p>}
        {heavy.length > 0 && <p className="font-semibold text-amber-900">{heavy.length} large or unverified uploads. {imageWarning(heavy[0])}</p>}
        {total > 1024 * 1024 && <p className="text-amber-900">Uploads exceed 1 MB together. Consider fewer images.</p>}
        {external.length > 0 && <p className="text-amber-900">External images can bypass resizing. Upload through the media library.</p>}
      </div>
      <p className="text-[11px] text-[#745F4F]">Timing includes the network up to the first response headers. Upload estimates exclude static site images.</p>
    </section>
  );
}
