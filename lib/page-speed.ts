export const SPEED_SAMPLE_COUNT = 3;
export const SPEED_SLOW_MS = 1000;
export const SPEED_TIMEOUT_MS = 12000;

export interface SpeedSummary {
  samples: number[];
  median: number;
  min: number;
  max: number;
  count: number;
  slow: boolean;
}

export type SpeedErrorKind = "timeout" | "insufficient" | "unavailable";

export type SpeedMeasureResult =
  | {
      ok: true;
      summary: SpeedSummary;
      checkedAt: string;
      firstHtml: string | null;
    }
  | {
      ok: false;
      kind: SpeedErrorKind;
      completed: number;
      total: number;
      message: string;
    };

export function summarizeResponseSamples(
  rawSamples: number[],
  options?: { requiredCount?: number; slowThresholdMs?: number },
): SpeedSummary | null {
  const requiredCount = options?.requiredCount ?? SPEED_SAMPLE_COUNT;
  const slowThresholdMs = options?.slowThresholdMs ?? SPEED_SLOW_MS;
  const valid = rawSamples
    .filter((value) => Number.isFinite(value) && value >= 0)
    .map((value) => Math.round(value))
    .sort((a, b) => a - b);

  if (valid.length < requiredCount) return null;

  const mid = Math.floor(valid.length / 2);
  const median =
    valid.length % 2 === 1
      ? valid[mid]
      : Math.round((valid[mid - 1] + valid[mid]) / 2);

  return {
    samples: valid,
    median,
    min: valid[0],
    max: valid[valid.length - 1],
    count: valid.length,
    slow: median > slowThresholdMs,
  };
}

export function formatSpeedSummary(summary: SpeedSummary): {
  headline: string;
  range: string;
} {
  return {
    headline: `Typical response ${summary.median} ms`,
    range: `Range ${summary.min}–${summary.max} ms`,
  };
}

export interface MeasureOptions {
  target: string;
  count?: number;
  timeoutMs?: number;
  slowThresholdMs?: number;
  captureFirstHtml?: boolean;
  signal: AbortSignal;
  fetchImpl?: typeof fetch;
  now?: () => number;
  onProgress?: (current: number, total: number) => void;
}

export async function measurePageResponseSamples({
  target,
  count = SPEED_SAMPLE_COUNT,
  timeoutMs = SPEED_TIMEOUT_MS,
  slowThresholdMs = SPEED_SLOW_MS,
  captureFirstHtml = false,
  signal,
  fetchImpl = fetch,
  now = () => performance.now(),
  onProgress,
}: MeasureOptions): Promise<SpeedMeasureResult | null> {
  const samples: number[] = [];
  let firstHtml: string | null = null;
  let timedOut = false;

  for (let i = 0; i < count; i++) {
    if (signal.aborted) return null;
    onProgress?.(i + 1, count);

    const sampleController = new AbortController();
    let sampleTimedOut = false;
    const onParentAbort = () => sampleController.abort();
    signal.addEventListener("abort", onParentAbort, { once: true });
    const timeoutId = setTimeout(() => {
      sampleTimedOut = true;
      sampleController.abort();
    }, timeoutMs);

    const start = now();
    try {
      const res = await fetchImpl(target, {
        signal: sampleController.signal,
        credentials: "omit",
        redirect: "error",
        cache: "no-store",
      });
      if (!res.ok) {
        await res.body?.cancel().catch(() => undefined);
        if (signal.aborted) return null;
        break;
      }

      // Measure up to the first response headers (before downloading body).
      const elapsed = Math.round(Math.max(0, now() - start));
      if (signal.aborted) {
        await res.body?.cancel().catch(() => undefined);
        return null;
      }

      if (i === 0 && captureFirstHtml) {
        firstHtml = await res.text();
        if (signal.aborted) return null;
      } else {
        await res.body?.cancel().catch(() => undefined);
      }

      samples.push(elapsed);
    } catch {
      if (signal.aborted) return null;
      if (sampleTimedOut) {
        timedOut = true;
      }
      break;
    } finally {
      clearTimeout(timeoutId);
      signal.removeEventListener("abort", onParentAbort);
    }
  }

  if (signal.aborted) return null;

  const summary = summarizeResponseSamples(samples, {
    requiredCount: count,
    slowThresholdMs,
  });

  if (summary) {
    return {
      ok: true,
      summary,
      checkedAt: new Date().toISOString(),
      firstHtml,
    };
  }

  if (timedOut) {
    const secs = Math.max(1, Math.round(timeoutMs / 1000));
    return {
      ok: false,
      kind: "timeout",
      completed: samples.length,
      total: count,
      message: `Timed out after ${secs}s waiting for response headers (${samples.length}/${count} checks completed). Retry to measure again.`,
    };
  }

  if (samples.length > 0) {
    return {
      ok: false,
      kind: "insufficient",
      completed: samples.length,
      total: count,
      message: `Insufficient samples (${samples.length}/${count} checks completed). Retry to measure again.`,
    };
  }

  return {
    ok: false,
    kind: "unavailable",
    completed: 0,
    total: count,
    message: `Published page unavailable (0/${count} checks completed). Retry to measure again.`,
  };
}
