import { type NextRequest } from "next/server";

// Simple in-memory sliding-window rate limiter.
// Limits each client (by IP-ish header) to `MAX_REQUESTS` within `WINDOW_MS`.
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 5;
const hits = new Map<string, number[]>();

const getClientKey = (request: NextRequest) => {
  const forwardedFor = request.headers.get("x-forwarded-for");
  console.log(`Forwarded-for : ${forwardedFor}`);
  if (forwardedFor) return forwardedFor.split(",")[0]?.trim() || "unknown";
  
  const realIp = request.headers.get("x-real-ip");
  console.log(`Real-ip : ${realIp}`);
  return realIp || "unknown";
};

const now = () => Date.now();

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const clientKey = getClientKey(request);
  const cutoff = now() - WINDOW_MS;

  const timestamps = hits.get(clientKey)?.filter((ts) => ts > cutoff) ?? [];
  timestamps.push(now());
  hits.set(clientKey, timestamps);

  if (timestamps.length > MAX_REQUESTS) {
    const retryAfterSeconds = Math.ceil((timestamps[0] + WINDOW_MS - now()) / 1000);

    return Response.json(
      {
        ok: false,
        error: "Too many requests",
        limit: MAX_REQUESTS,
        windowMs: WINDOW_MS,
        retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          "Retry-After": `${retryAfterSeconds}`,
        },
      }
    );
  }

  return Response.json({
    ok: true,
    message: "Hello from a rate-limited endpoint.",
    remaining: Math.max(0, MAX_REQUESTS - timestamps.length),
    windowMs: WINDOW_MS,
  });
}
