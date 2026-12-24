/**
 * Offline local-auth removal — regression test (security fix, 2026-12-24).
 *
 * The old build minted browser-only accounts when Supabase was unreachable:
 * passwords were stored in localStorage (`craftcv.users.v2`) — first as
 * reversible `btoa(pass + salt)`, later as a fast double-SHA-256 hash — and
 * "an email string in localStorage" counted as a signed-in session.
 *
 * After the fix, accounts are cloud-only. Sign-in/sign-up fail closed when
 * the cloud cannot be reached, and App boot scrubs the legacy credential
 * store from any browser that ran the old build. Saved resumes are never
 * touched by the scrub.
 *
 *   node tests/test-offline-auth-removed.mjs
 */

import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { checks, root, tmpDir } from './_harness.mjs';

// ---- browser shims (must exist before the bundle is imported) -------------
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
  key: (i) => [...store.keys()][i] ?? null,
  get length() { return store.size; },
};
globalThis.sessionStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  clear: () => {},
  key: () => null,
  get length() { return 0; },
};
globalThis.window = globalThis;
// logout() signs out of Supabase (fire-and-forget); never hit the network in tests.
globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => ({}), text: async () => '{}', headers: new Headers() });

// ---- bundle the real auth module ------------------------------------------
mkdirSync(tmpDir, { recursive: true });
const esbuild = await import('esbuild');
await esbuild.build({
  entryPoints: [join(root, 'src', 'lib', 'auth.ts')],
  outdir: tmpDir,
  bundle: true,
  format: 'esm',
  // 'node', not 'neutral': supabase-js's sub-packages only resolve through
  // their "main" field, which esbuild ignores on the neutral platform.
  platform: 'node',
  target: 'node20',
  logLevel: 'error',
  // Vite's import.meta.env does not exist in Node; the supabase module only
  // reads these two keys, and both fall back to the hardcoded defaults.
  define: {
    'import.meta.env.VITE_SUPABASE_URL': 'undefined',
    'import.meta.env.VITE_SUPABASE_ANON_KEY': 'undefined',
  },
});
const auth = await import(pathToFileURL(join(tmpDir, 'auth.js')).href);

// ---- runtime checks ---------------------------------------------------------
const runtimeChecks = [];

// 1. No local password-account API survives.
for (const name of ['signup', 'login', 'signupAsync', 'loginAsync', 'loginWithGoogle', 'markOfflineSession', 'isOfflineSession', 'clearOfflineSessionFlag']) {
  runtimeChecks.push([`local-auth export removed: ${name}`, typeof auth[name] === 'undefined']);
}
runtimeChecks.push(['scrub helper exists', typeof auth.scrubLegacyLocalCredentials === 'function']);
runtimeChecks.push(['cloud session mirror exists', typeof auth.setLocalSession === 'function' && typeof auth.currentUser === 'function']);

// 2. Scrub removes ONLY the legacy auth keys, never resumes or the mirror.
store.set('craftcv.users.v2', JSON.stringify({ 'a@x.com': { pass: 'YnRoaXMgaXMgcmV2ZXJzaWJsZQ==' } }));
store.set('craftcv.session.offline', '1');
store.set('craftcv.resumes.v1', JSON.stringify([{ id: 'r1' }]));
store.set('craftcv.session.v2', 'a@x.com');
const scrubbed = auth.scrubLegacyLocalCredentials();
runtimeChecks.push(['scrub reports removal', scrubbed === true]);
runtimeChecks.push(['legacy users store deleted', store.get('craftcv.users.v2') === undefined]);
runtimeChecks.push(['legacy offline marker deleted', store.get('craftcv.session.offline') === undefined]);
runtimeChecks.push(['saved resumes untouched by scrub', store.get('craftcv.resumes.v1') === JSON.stringify([{ id: 'r1' }])]);
runtimeChecks.push(['session mirror untouched by scrub', store.get('craftcv.session.v2') === 'a@x.com']);
runtimeChecks.push(['second scrub is a no-op', auth.scrubLegacyLocalCredentials() === false]);

// 3. Session mirror round-trip stores no credential anywhere.
store.clear();
auth.setLocalSession('Test User', 'Test@Example.com', 'email');
const user = auth.currentUser();
runtimeChecks.push(['mirror returns the cloud user', user?.email === 'test@example.com' && user?.name === 'Test User' && user?.provider === 'email']);
runtimeChecks.push(['mirror creates no users store', store.get('craftcv.users.v2') === undefined]);
runtimeChecks.push(['mirror record holds no password fields', !/passHash|passSalt|"pass"/.test(store.get('craftcv.session.user.v2') || '')]);
auth.logout();
runtimeChecks.push(['logout clears the mirror', auth.currentUser() === null && store.get('craftcv.session.v2') === undefined]);

// ---- source checks ----------------------------------------------------------
const authSrc = readFileSync(join(root, 'src', 'lib', 'auth.ts'), 'utf8');
const authPageSrc = readFileSync(join(root, 'src', 'components', 'AuthPage.tsx'), 'utf8');
const appSrc = readFileSync(join(root, 'src', 'App.tsx'), 'utf8');
const googleAuthSrc = readFileSync(join(root, 'src', 'lib', 'googleAuth.ts'), 'utf8');

// btoa( may only appear in auth.ts inside a comment explaining the removal.
const btoaLines = authSrc.split('\n').filter((l) => l.includes('btoa('));
const sourceChecks = [
  ['auth.ts: no live btoa() call (only the removal comment)', btoaLines.every((l) => /^\s*(\/\/|\*)/.test(l.trim()))],
  ['auth.ts: no password-hash storage', !/passHash|passSalt/.test(authSrc)],
  ['AuthPage: no local signup/login fallback', !/finishLocal|markOfflineSession|Signed up offline|Signed in offline/.test(authPageSrc)],
  ['AuthPage: cloud-unreachable fails closed', /Could not reach the sign-in service/.test(authPageSrc)],
  ['AuthPage: no local account in the no-cloud branch', !/local account in this browser only/.test(authPageSrc)],
  ['App: boot scrubs legacy credentials', /scrubLegacyLocalCredentials\(\)/.test(appSrc)],
  ['App: no offline-session exception survives', !/isOfflineSession/.test(appSrc)],
  ['googleAuth: no "works offline" sign-in promise', !/still works offline|keeps working offline/.test(googleAuthSrc)],
];

const ok = checks([...runtimeChecks, ...sourceChecks]);
process.exit(ok ? 0 : 1);
