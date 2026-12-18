import { NextResponse } from "next/server";

type RateLimitWindow = {
  count: number;
  resetsAt: number;
};

const windows = new Map<string, RateLimitWindow>();
let lastPrunedAt = 0;
const maximumTrackedKeys = 10_000;

export function getRequesterAddress(request: Request): string {
  return request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
}

export function enforceRateLimit(
  key: string,
  limit: number,
  windowMs: number
): NextResponse | null {
  const now = Date.now();
  const trackedKey = windows.has(key) || windows.size < maximumTrackedKeys
    ? key
    : "__rate-limit-capacity__";
  const current = windows.get(trackedKey);
  if (!current || current.resetsAt <= now) {
    windows.set(trackedKey, { count: 1, resetsAt: now + windowMs });
    if (windows.size > maximumTrackedKeys * 0.7 && now - lastPrunedAt > 60_000) {
      for (const [entryKey, entry] of windows) {
        if (entry.resetsAt <= now) windows.delete(entryKey);
      }
      lastPrunedAt = now;
    }
    return null;
  }
  if (current.count >= limit) {
    return NextResponse.json(
      { error: "Too many requests. Please wait before trying again." },
      {
        status: 429,
        headers: { "Retry-After": String(Math.max(1, Math.ceil((current.resetsAt - now) / 1000))) }
      }
    );
  }
  current.count += 1;
  return null;
}
