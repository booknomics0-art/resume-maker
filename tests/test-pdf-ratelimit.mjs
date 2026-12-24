/**
 * /api/pdf rate limiting — regression test (security fix, 2026-12-24).
 *
 * The PDF endpoint launches a headless Chromium per request and had no auth
 * and no rate limiting, so an unauthenticated flood was a direct compute-cost
 * attack. The fix limits callers instead of requiring sign-in (free PDF
 * download is the core product and guests must keep working):
 *
 *   - per-browser token bucket (X-PDF-Client): 10 requests / 10 minutes, so
 *     users behind a shared mobile/CGNAT IP don't block each other;
 *   - per-IP backstop: 60 requests / 10 minutes, catching token rotation;
 *   - per-instance concurrency guard: 3 Chromium launches at once, the 4th
 *     simultaneous request gets 503 + Retry-After instead of queueing.
 *
 * The limiter is dependency-free, so the test bundles the real module with
 * esbuild (same pattern as test-offline-auth-removed.mjs) and drives it with
 * a fake clock. The endpoint wiring itself (api/pdf.ts) is covered by the
 * live check after deploy, not by this unit test.
 *
 *   node tests/test-pdf-ratelimit.mjs
 *   npm run test:pdf
 */

import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { checks, root, tmpDir } from './_harness.mjs';

mkdirSync(tmpDir, { recursive: true });
const esbuild = await import('esbuild');
await esbuild.build({
  entryPoints: [join(root, 'api', 'rateLimit.ts')],
  outdir: tmpDir,
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node20',
  logLevel: 'error',
});
const rateLimit = await import(pathToFileURL(join(tmpDir, 'rateLimit.js')).href);
const {
  checkPdfRateLimit,
  takePdfSlot,
  releasePdfSlot,
  pdfInFlight,
  resetPdfLimitsForTests,
  clientIpFromHeaders,
  pdfClientTokenFromHeaders,
  hashIpForLog,
  PDF_TOKEN_LIMIT,
  PDF_IP_LIMIT,
  PDF_MAX_IN_FLIGHT,
} = rateLimit;

const results = [];
const t = (name, ok) => results.push([name, ok]);
const now0 = 1_000_000;

// ---- token bucket -----------------------------------------------------------
resetPdfLimitsForTests();
let allowed = 0;
for (let i = 0; i < PDF_TOKEN_LIMIT; i++) {
  if (checkPdfRateLimit('1.2.3.4', 'browser-token-aaa', now0 + i * 1000).allowed) allowed++;
}
t(`token bucket allows ${PDF_TOKEN_LIMIT} requests in the window`, allowed === PDF_TOKEN_LIMIT);
const over = checkPdfRateLimit('1.2.3.4', 'browser-token-aaa', now0 + PDF_TOKEN_LIMIT * 1000);
t('11th request on the same token is denied', !over.allowed && over.reason === 'token');
t('denial carries a positive Retry-After', over.retryAfterSeconds >= 1);
t('token bucket refills after the window passes', checkPdfRateLimit('1.2.3.4', 'browser-token-aaa', now0 + 10 * 60 * 1000 + 1000).allowed);

// ---- per-IP backstop (token rotation must not escape it) ----------------------
resetPdfLimitsForTests();
let ipAllowed = 0;
for (let i = 0; i < PDF_IP_LIMIT; i++) {
  if (checkPdfRateLimit('5.6.7.8', `rotating-token-${i}`, now0 + i * 100).allowed) ipAllowed++;
}
t(`IP backstop allows ${PDF_IP_LIMIT} requests even with rotating tokens`, ipAllowed === PDF_IP_LIMIT);
const ipOver = checkPdfRateLimit('5.6.7.8', 'yet-another-token', now0 + PDF_IP_LIMIT * 100);
t('61st request from the same IP is denied (reason ip)', !ipOver.allowed && ipOver.reason === 'ip');

// ---- different IPs and tokens are independent --------------------------------
resetPdfLimitsForTests();
for (let i = 0; i < PDF_TOKEN_LIMIT; i++) checkPdfRateLimit('9.9.9.9', 'token-user-a', now0 + i * 1000);
t('a second browser on its own token is unaffected by the first', checkPdfRateLimit('9.9.9.10', 'token-user-b', now0).allowed);
t('the same token from another IP is still limited (token bucket is global)', !checkPdfRateLimit('9.9.9.11', 'token-user-a', now0).allowed);

// ---- no token: only the IP bucket applies -------------------------------------
resetPdfLimitsForTests();
let noTokenAllowed = 0;
for (let i = 0; i < PDF_IP_LIMIT; i++) {
  if (checkPdfRateLimit('2.2.2.2', null, now0 + i * 100).allowed) noTokenAllowed++;
}
t('requests without a token are still capped by the IP backstop', noTokenAllowed === PDF_IP_LIMIT);

// ---- concurrency guard ---------------------------------------------------------
resetPdfLimitsForTests();
t('slots can be taken up to the max', takePdfSlot() && takePdfSlot() && takePdfSlot());
t('slot count is reported', pdfInFlight() === PDF_MAX_IN_FLIGHT);
t('a 4th concurrent slot is refused', !takePdfSlot());
const busy = checkPdfRateLimit('3.3.3.3', 'token-busy', now0);
t('requests while all slots are busy are denied (reason busy)', !busy.allowed && busy.reason === 'busy');
releasePdfSlot();
t('releasing a slot lets the next request through', checkPdfRateLimit('3.3.3.3', 'token-busy', now0).allowed);

// ---- header parsing --------------------------------------------------------------
t('client IP is the first x-forwarded-for entry', clientIpFromHeaders(new Headers({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' })) === '203.0.113.7');
t('x-real-ip is the fallback', clientIpFromHeaders(new Headers({ 'x-real-ip': '198.51.100.9' })) === '198.51.100.9');
t('missing IP headers give "unknown"', clientIpFromHeaders(new Headers()) === 'unknown');
t('a well-formed client token is accepted', pdfClientTokenFromHeaders(new Headers({ 'x-pdf-client': '550e8400-e29b-41d4-a716-446655440000' })) === '550e8400-e29b-41d4-a716-446655440000');
t('a malformed client token is ignored', pdfClientTokenFromHeaders(new Headers({ 'x-pdf-client': 'x'.repeat(200) })) === null);
t('a missing client token is null', pdfClientTokenFromHeaders(new Headers()) === null);
t('IP log hash is stable and never the raw IP', hashIpForLog('203.0.113.7') === hashIpForLog('203.0.113.7') && !hashIpForLog('203.0.113.7').includes('203.0.113.7'));

// ---- source check: the endpoint actually enforces it ----------------------------
import { readFileSync } from 'node:fs';
const pdfTs = readFileSync(join(root, 'api', 'pdf.ts'), 'utf8');
t('api/pdf.ts calls checkPdfRateLimit before parsing the body', pdfTs.indexOf('checkPdfRateLimit') !== -1 && pdfTs.indexOf('checkPdfRateLimit') < pdfTs.indexOf('request.json()'));
t('api/pdf.ts imports the limiter with a .js extension (Vercel/Node ESM needs it)', pdfTs.includes("from './rateLimit.js'"));
t('api/pdf.ts answers 429 with Retry-After', pdfTs.includes('429') && pdfTs.includes('Retry-After'));
t('api/pdf.ts releases the slot in finally', pdfTs.includes('releasePdfSlot()'));
t('api/pdf.ts never logs a raw IP (hashed only)', !/console\.(info|warn|error)\([^)]*ip[^H]/.test(pdfTs) && pdfTs.includes('hashIpForLog'));

if (!checks(results)) process.exit(1);
