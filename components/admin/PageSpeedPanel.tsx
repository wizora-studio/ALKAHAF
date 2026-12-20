"use client";

import { useEffect, useRef, useState } from "react";
import { imageWarning, isManagedPhoto, type ImageProfile } from "@/lib/media-performance";
import {
  formatSpeedSummary,
  measurePageResponseSamples,
  SPEED_SAMPLE_COUNT,
  type SpeedErrorKind,
  type SpeedSummary,
} from "@/lib/page-speed";

const kb = (n: number) => Math.ceil(n / 1024) + " KB";
const publicPath = /^\/(?!api\/|noor-desk-9402)(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/i;

type SpeedState =
  | { status: "idle" }
  | { status: "checking"; step: number; total: number }
  | { status: "done"; summary: SpeedSummary; checkedAt: string }
  | { status: "error"; kind: SpeedErrorKind; message: string; completed: number; total: number };

export function PageSpeedPanel({
  path,
  revision,
  sources,
  dashboard = false,
}: {
  path?: string;
  revision?: string | number;
  sources?: string[];
  dashboard?: boolean;
}) {
  const [selected, setSelected] = useState("/");
  const [routes, setRoutes] = useState(["/", "/blog", "/programs", "/pricing"]);
  const target = dashboard ? selected : path;
  const [run, setRun] = useState(0);
  const [speed, setSpeed] = useState<SpeedState>({ status: "idle" });
  const [liveImages, setLiveImages] = useState<string[]>([]);
  const [profiles, setProfiles] = useState<Record<string, ImageProfile> | null>(null);
  const [mediaError, setMediaError] = useState(false);
  const inFlightRef = useRef(false);

  useEffect(() => {
    if (!dashboard) return;
    const controller = new AbortController();
    fetch("/sitemap.xml", { signal: controller.signal })
      .then((r) => r.text())
      .then((xml) => {
        const paths = Array.from(
          new DOMParser().parseFromString(xml, "application/xml").querySelectorAll("loc"),
          (loc) => new URL(loc.textContent || "/", location.origin).pathname,
        ).filter((p) => publicPath.test(p));
        if (paths.length) setRoutes([...new Set(["/", ...paths])]);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [dashboard, revision]);

  useEffect(() => {
    setLiveImages([]);
    if (!target || !publicPath.test(target)) {
      inFlightRef.current = false;
      setSpeed({ status: "idle" });
      return;
    }

    const controller = new AbortController();
    inFlightRef.current = true;
    setSpeed({ status: "checking", step: 1, total: SPEED_SAMPLE_COUNT });

    const timer = setTimeout(async () => {
      const result = await measurePageResponseSamples({
        target,
        captureFirstHtml: dashboard,
        signal: controller.signal,
        onProgress: (step, total) => {
          if (!controller.signal.aborted) {
            setSpeed({ status: "checking", step, total });
          }
        },
      });

      if (!result || controller.signal.aborted) return;
      inFlightRef.current = false;

      if (result.ok) {
        setSpeed({ status: "done", summary: result.summary, checkedAt: result.checkedAt });
        if (dashboard && result.firstHtml) {
          // Template content is inert. Do not load or execute resources from the checked page.
          const template = document.createElement("template");
          template.innerHTML = result.firstHtml;
          setLiveImages(
            Array.from(template.content.querySelectorAll("img"), (img) => img.getAttribute("src") || ""),
          );
        }
      } else {
        setSpeed({
          status: "error",
          kind: result.kind,
          message: result.message,
          completed: result.completed,
          total: result.total,
        });
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
      inFlightRef.current = false;
    };
  }, [target, revision, run, dashboard]);

  const photos = [...new Set((sources ?? liveImages).filter(Boolean))];
  const managed = photos.filter(isManagedPhoto);
  const external = photos.filter((url) => /^https?:/.test(url) && !isManagedPhoto(url));
  const key = JSON.stringify(managed.slice(0, 60));

  useEffect(() => {
    setProfiles(null);
    setMediaError(false);
    if (key === "[]") return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/admin/media/profiles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: key,
          signal: controller.signal,
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!controller.signal.aborted) setProfiles(data);
      } catch {
        if (!controller.signal.aborted) setMediaError(true);
      }
    }, 300);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [key, run, revision]);

  const measured = Object.values(profiles ?? {});
  const total = measured.reduce((sum, p) => sum + p.mobileBytes, 0);
  const heavy = measured.filter((p) => imageWarning(p));
  const isChecking = speed.status === "checking";
  const isError = speed.status === "error";
  const canCheck = Boolean(target && publicPath.test(target));
  const formatted = speed.status === "done" ? formatSpeedSummary(speed.summary) : null;
  const lastChecked =
    speed.status === "done"
      ? new Date(speed.checkedAt).toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
          second: "2-digit",
        })
      : null;

  function handleRecheck() {
    if (!canCheck || isChecking || inFlightRef.current) return;
    inFlightRef.current = true;
    setRun((n) => n + 1);
  }

  return (
    <section
      className="w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-[#EAE3D6] bg-white p-3.5 sm:p-4 space-y-2.5 text-xs text-[#544033]"
      aria-label="Page speed"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 min-w-0">
        <h3 className="font-bold text-[#0B362A] text-xs sm:text-sm leading-tight">
          Page speed
        </h3>
        {canCheck && (
          <button
            type="button"
            onClick={handleRecheck}
            disabled={isChecking}
            className="shrink-0 whitespace-nowrap rounded-lg border border-[#EAE3D6] bg-[#FCFBF8] hover:bg-[#FAF7F2] px-2.5 py-1.5 text-[11px] font-semibold text-[#0B362A] underline-offset-2 disabled:opacity-55 disabled:cursor-not-allowed transition-colors"
          >
            {isChecking ? "Checking…" : isError ? "Retry" : "Check again"}
          </button>
        )}
      </div>

      {dashboard && (
        <select
          aria-label="Page to check"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="w-full min-w-0 max-w-full sm:max-w-md rounded-lg border border-[#EAE3D6] bg-[#FCFBF8] px-2.5 py-2 text-xs text-[#2D1C13] truncate focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40"
        >
          {routes.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      )}

      <div aria-live="polite" className="min-w-0 space-y-1.5 break-words [overflow-wrap:anywhere]">
        {!canCheck && <p>Live timing available after publish.</p>}

        {canCheck && speed.status === "checking" && (
          <p className="text-[#544033] tabular-nums">
            Checking published page ({speed.step}/{speed.total})…
          </p>
        )}

        {canCheck && speed.status === "error" && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50/80 px-3 py-2 text-red-900 space-y-1"
          >
            <p className="font-semibold leading-snug">{speed.message}</p>
            <button
              type="button"
              onClick={handleRecheck}
              className="font-bold underline underline-offset-2 text-red-950"
            >
              Retry check
            </button>
          </div>
        )}

        {canCheck && speed.status === "done" && formatted && (
          <div className="space-y-1">
            <p
              className={`leading-snug tabular-nums ${
                speed.summary.slow ? "font-semibold text-amber-900" : "font-semibold text-[#0B362A]"
              }`}
            >
              {formatted.headline}
              {speed.summary.slow ? " · Slow response. Retest to confirm." : ""}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#6B5E55] tabular-nums">
              <span className="whitespace-nowrap">{formatted.range}</span>
              <span className="whitespace-nowrap">
                <span aria-hidden="true" className="mr-2">·</span>
                {speed.summary.count} sequential checks
              </span>
              {lastChecked && (
                <span className="whitespace-nowrap">
                  <span aria-hidden="true" className="mr-2">·</span>
                  Last checked {lastChecked}
                </span>
              )}
            </div>
          </div>
        )}

        {managed.length > 0 && (
          <p className="leading-snug">
            {mediaError
              ? "Could not check uploaded images."
              : !profiles
                ? "Checking uploaded images…"
                : `${measured.length} ${measured.length === 1 ? "upload" : "uploads"} measured · ${kb(total)} at up to 800px each`}
          </p>
        )}
        {profiles && measured.length < managed.length && (
          <p className="leading-snug">Some image sizes are unavailable.</p>
        )}
        {heavy.length > 0 && (
          <p className="font-semibold text-amber-900 leading-snug">
            {heavy.length} large or unverified uploads. {imageWarning(heavy[0])}
          </p>
        )}
        {total > 1024 * 1024 && (
          <p className="text-amber-900 leading-snug">
            Uploads exceed 1 MB together. Consider fewer images.
          </p>
        )}
        {external.length > 0 && (
          <p className="text-amber-900 leading-snug">
            External images can bypass resizing. Upload through the media library.
          </p>
        )}
      </div>

      <p className="text-[11px] text-[#745F4F] leading-snug break-words">
        Timing measures network and server up to the first response headers (not full page load or LCP). Median of {SPEED_SAMPLE_COUNT} sequential checks. Upload estimates exclude static site images.
      </p>
    </section>
  );
}
