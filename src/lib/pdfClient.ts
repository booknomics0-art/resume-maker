/**
 * Per-browser token sent with PDF requests (`X-PDF-Client`).
 *
 * The server (`api/rateLimit.ts`) limits PDF generations per token (10 / 10
 * minutes) so users behind a shared mobile/CGNAT IP don't block each other,
 * with a per-IP backstop (60 / 10 minutes) for token rotation. The token is
 * a random UUID stored in localStorage — it identifies a browser, never a
 * person, and is not an account, a cookie, or a tracking ID.
 */

const TOKEN_KEY = 'craftcv.pdf-client.v1';

function newToken(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    // fall through to the Math.random fallback below
  }
  return `pdf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Stable per-browser token for PDF requests; '' when storage is unavailable. */
export function getPdfClientToken(): string {
  try {
    const stored = window.localStorage.getItem(TOKEN_KEY);
    if (stored && /^[A-Za-z0-9_-]{8,64}$/.test(stored)) return stored;
    const token = newToken();
    window.localStorage.setItem(TOKEN_KEY, token);
    return token;
  } catch {
    return '';
  }
}
