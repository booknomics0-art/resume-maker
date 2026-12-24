/**
 * Per-caller rate limiting for the PDF endpoint (`api/pdf.ts`).
 *
 * Why this exists: every PDF generation launches a headless Chromium, so an
 * unauthenticated flood of POSTs is a direct compute-cost attack. The endpoint
 * must stay open to guests (free PDF download is the core product), so the
 * limit is per caller, not per account.
 *
 * Two buckets, both sliding windows:
 *   - per-browser token (`X-PDF-Client`, a random UUID the client keeps in
 *     localStorage): 10 requests / 10 minutes. This is the bucket a normal
 *     user lives in — it keeps users behind a shared mobile/CGNAT IP from
 *     blocking each other.
 *   - per-IP backstop: 60 requests / 10 minutes. Catches token rotation and
 *     raw floods from one address.
 * Plus a per-instance concurrency guard (3 Chromium launches at once); the
 * 4th simultaneous request gets a 503 with Retry-After instead of queueing
 * behind a 60s function timeout.
 *
 * Honest limits of this design (read before "fixing" it):
 *   - State lives in function memory, so it is per Vercel instance, not
 *     global. A flood spread across many warm instances can exceed these
 *     numbers. That is the documented trade-off of a zero-setup limiter; a
 *     cross-instance limiter needs a shared store (e.g. Upstash/Vercel KV)
 *     and is a follow-up, not a reason to ship nothing.
 *   - `x-forwarded-for` can be spoofed by the caller, so the IP bucket is a
 *     backstop, not an identity. The token bucket is what honest browsers
 *     are measured by.
 *   - This module is deliberately dependency-free (no imports at all) so it
 *     can be unit-tested without pulling in puppeteer/chromium.
 */

export const PDF_TOKEN_WINDOW_MS = 10 * 60 * 1000;
export const PDF_TOKEN_LIMIT = 10;
export const PDF_IP_WINDOW_MS = 10 * 60 * 1000;
export const PDF_IP_LIMIT = 60;
export const PDF_MAX_IN_FLIGHT = 3;
const MAX_BUCKETS = 5000;

export type PdfLimitDecision =
  | { allowed: true; retryAfterSeconds: 0; reason: null }
  | { allowed: false; retryAfterSeconds: number; reason: 'token' | 'ip' | 'busy' };

const tokenBuckets = new Map<string, number[]>();
const ipBuckets = new Map<string, number[]>();
let inFlight = 0;

function prune(bucket: number[], now: number, windowMs: number): number[] {
  const cutoff = now - windowMs;
  let i = 0;
  while (i < bucket.length && bucket[i] <= cutoff) i++;
  return i === 0 ? bucket : bucket.slice(i);
}

function evictOldest(map: Map<string, number[]>, key: string): void {
  if (map.size < MAX_BUCKETS || map.has(key)) return;
  const oldest = map.keys().next().value as string | undefined;
  if (oldest !== undefined) map.delete(oldest);
}

/** Seconds until the oldest entry in a full bucket expires (min 1). */
function retryAfter(bucket: number[], now: number, windowMs: number): number {
  if (bucket.length === 0) return 1;
  return Math.max(1, Math.ceil((bucket[0] + windowMs - now) / 1000));
}

/**
 * Check the two sliding windows for one request. Records the request when
 * allowed. `now` is injectable for tests; pass `Date.now()` in production.
 */
export function checkPdfRateLimit(
  ip: string,
  token: string | null,
  now: number = Date.now(),
): PdfLimitDecision {
  if (inFlight >= PDF_MAX_IN_FLIGHT) {
    return { allowed: false, retryAfterSeconds: 5, reason: 'busy' };
  }

  const ipKey = ip || 'unknown';
  evictOldest(ipBuckets, ipKey);
  const ipHits = prune(ipBuckets.get(ipKey) ?? [], now, PDF_IP_WINDOW_MS);
  if (ipHits.length >= PDF_IP_LIMIT) {
    return { allowed: false, retryAfterSeconds: retryAfter(ipHits, now, PDF_IP_WINDOW_MS), reason: 'ip' };
  }

  if (token) {
    const tokenKey = `t:${token}`;
    evictOldest(tokenBuckets, tokenKey);
    const tokenHits = prune(tokenBuckets.get(tokenKey) ?? [], now, PDF_TOKEN_WINDOW_MS);
    if (tokenHits.length >= PDF_TOKEN_LIMIT) {
      return { allowed: false, retryAfterSeconds: retryAfter(tokenHits, now, PDF_TOKEN_WINDOW_MS), reason: 'token' };
    }
    tokenBuckets.set(tokenKey, [...tokenHits, now]);
  }

  ipBuckets.set(ipKey, [...ipHits, now]);
  return { allowed: true, retryAfterSeconds: 0, reason: null };
}

/** Call when a generation starts; always paired with `releasePdfSlot`. */
export function takePdfSlot(): boolean {
  if (inFlight >= PDF_MAX_IN_FLIGHT) return false;
  inFlight++;
  return true;
}

export function releasePdfSlot(): void {
  if (inFlight > 0) inFlight--;
}

export function pdfInFlight(): number {
  return inFlight;
}

/** Test-only reset. Never call from the endpoint. */
export function resetPdfLimitsForTests(): void {
  tokenBuckets.clear();
  ipBuckets.clear();
  inFlight = 0;
}

/** First entry of x-forwarded-for (what Vercel appends the client IP to). */
export function clientIpFromHeaders(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return headers.get('x-real-ip')?.trim() || 'unknown';
}

/** The per-browser token the client sends, or null when absent/malformed. */
export function pdfClientTokenFromHeaders(headers: Headers): string | null {
  const raw = headers.get('x-pdf-client')?.trim() ?? '';
  return /^[A-Za-z0-9_-]{8,64}$/.test(raw) ? raw : null;
}

/**
 * Short non-cryptographic hash of an IP for logs. Raw IPs are never logged:
 * a hash prefix is enough to correlate abuse in Vercel logs without keeping
 * addresses. (FNV-1a; collisions are acceptable for log correlation.)
 */
export function hashIpForLog(ip: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < ip.length; i++) {
    hash ^= ip.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}
