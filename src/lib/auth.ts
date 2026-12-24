// Session mirror for cloud (Supabase) accounts — nothing else.
//
// Security fix, 2026-12-24: the old offline local-account system is REMOVED.
// It stored passwords in localStorage under `craftcv.users.v2` — first as
// reversible `btoa(pass + salt)`, later as a fast double-SHA-256 hash — and
// treated "an email string in localStorage" as a signed-in session, with
// client-side-only rate limiting. Any script, extension or person with access
// to that browser's localStorage could read or forge those credentials.
//
// Accounts are now cloud-only (Supabase Auth, see lib/cloud.ts). When the
// cloud cannot be reached, sign-in/sign-up FAIL CLOSED with a clear message
// instead of minting a local account — guest resume editing (account-free)
// still works, and locally saved resumes are never touched by this change.
//
// This module keeps only a display mirror of the cloud session so the
// synchronous `currentUser()` keeps working in the UI. The mirror is NOT a
// credential: the real session is the Supabase token (`craftcv.sb.auth`), and
// App boot re-validates the mirror against `cloudCurrentUser()` on every
// load, logging out any mirror with no live cloud session behind it.

import { cloudSignOut } from './cloud';
import { auditLog, sanitizeInput } from './security';

export interface User {
  name: string;
  email: string;
  provider: 'email' | 'google';
  createdAt: number;
}

/** Email of the mirrored cloud session (display mirror only, not a credential). */
const SESSION_KEY = 'craftcv.session.v2';
/** Display record for the mirrored cloud session — name/provider only, never a password. */
const SESSION_USER_KEY = 'craftcv.session.user.v2';

/** Removed local-account store (held reversible btoa passwords + hashes). */
const LEGACY_USERS_KEY = 'craftcv.users.v2';
/** Removed offline-fallback marker. */
const LEGACY_OFFLINE_SESSION_KEY = 'craftcv.session.offline';

/**
 * One-time cleanup for browsers that ran the old build: delete the local
 * credential store and the offline-fallback marker. Called on App boot, so
 * it runs even for users who never visit the login page again.
 *
 * Deliberately narrow — it touches ONLY the two legacy auth keys. Saved
 * resumes (`craftcv.resumes.v1`), the guest draft, and the session mirror
 * are left alone.
 */
export function scrubLegacyLocalCredentials(): boolean {
  let removed = false;
  for (const key of [LEGACY_USERS_KEY, LEGACY_OFFLINE_SESSION_KEY]) {
    try {
      if (localStorage.getItem(key) !== null) {
        localStorage.removeItem(key);
        removed = true;
      }
    } catch { /* storage unavailable — nothing to scrub */ }
  }
  if (removed) auditLog('LEGACY_LOCAL_CREDENTIALS_REMOVED', {});
  return removed;
}

export function logout(): void {
  const session = localStorage.getItem(SESSION_KEY);
  auditLog('LOGOUT', { email: session });
  try {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_USER_KEY);
  } catch { /* ignore */ }
  scrubLegacyLocalCredentials();
  void cloudSignOut();
}

/**
 * Mirror a cloud (Supabase) session into the local session store so the
 * synchronous `currentUser()` keeps working everywhere in the UI.
 * No password is stored — the cloud owns credentials.
 */
export function setLocalSession(name: string, email: string, provider: 'email' | 'google'): void {
  const cleanEmail = sanitizeInput(email, 254).toLowerCase().trim();
  const cleanName = sanitizeInput(name, 100).trim() || cleanEmail.split('@')[0];
  const record: User = {
    name: cleanName,
    email: cleanEmail,
    provider,
    createdAt: Date.now(),
  };
  try {
    localStorage.setItem(SESSION_KEY, cleanEmail);
    localStorage.setItem(SESSION_USER_KEY, JSON.stringify(record));
  } catch { /* private mode — the cloud token still owns the session */ }
}

export function currentUser(): User | null {
  try {
    const key = localStorage.getItem(SESSION_KEY);
    if (!key) return null;
    const raw = localStorage.getItem(SESSION_USER_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const u = parsed as Partial<User>;
    if (u.email !== key) return null;
    if (u.provider !== 'email' && u.provider !== 'google') return null;
    if (typeof u.name !== 'string' || !u.name) return null;
    return {
      name: u.name,
      email: u.email,
      provider: u.provider,
      createdAt: typeof u.createdAt === 'number' ? u.createdAt : Date.now(),
    };
  } catch {
    return null;
  }
}
