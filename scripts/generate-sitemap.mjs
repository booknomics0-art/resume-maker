#!/usr/bin/env node
/**
 * Regenerates public/sitemap.xml from the existing entries + the pilot
 * template pages. Runs in `prebuild` (after generate-template-pages.mjs).
 *
 *   node scripts/generate-sitemap.mjs  → public/sitemap.xml (32 URLs, pilot)
 *
 * Rules (architecture §5, adapted to the pilot):
 * - The existing 22 entries are preserved byte-for-byte in loc/changefreq/
 *   priority; only the hub's lastmod moves to the publish date, because the
 *   hub gains the template index in this change.
 * - New entries: <loc>https://www.resumemakery.com/resume-templates/<id>,
 *   <lastmod> = publish date, <changefreq>monthly</changefreq>,
 *   <priority>0.7</priority> (below hub/tools 0.9, above legal).
 * - Deterministic: dates come from the content file, never Date.now().
 * - Asserts: 32 unique <loc>s, every pilot id present exactly once, no
 *   duplicates. Full launch: 72 URLs (22 + 50).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PILOT_CONTENT, PUBLISH_DATE } from './template-pages-content.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'public', 'sitemap.xml');
const ORIGIN = 'https://www.resumemakery.com';

const xml = readFileSync(file, 'utf8');
const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
const locOf = (e) => e.match(/<loc>([^<]+)<\/loc>/)?.[1];
const existing = entries.map((e) => ({ raw: e, loc: locOf(e) })).filter((e) => e.loc);

// Drop any stale template-page entries (regenerated below from the pilot list).
const kept = existing.filter((e) => !e.loc.startsWith(`${ORIGIN}/resume-templates/`));
// Hub lastmod moves to the publish date: its body gains the template index.
const keptXml = kept.map((e) => {
  if (e.loc === `${ORIGIN}/resume-templates`) {
    return e.raw.replace(/<lastmod>[^<]*<\/lastmod>/, `<lastmod>${PUBLISH_DATE}</lastmod>`);
  }
  return e.raw;
});

const pilotXml = PILOT_CONTENT.map((c) =>
  `<url><loc>${ORIGIN}/resume-templates/${c.id}</loc><lastmod>${PUBLISH_DATE}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`,
);

const out = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...keptXml.map((e) => `  <url>${e.trim().replace(/^<url>|<\/url>$/g, '')}</url>`),
  ...pilotXml.map((e) => `  ${e}`),
  '</urlset>',
  '',
].join('\n');

const locs = [...out.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const failures = [];
if (locs.length !== new Set(locs).size) failures.push('duplicate <loc> entries');
if (locs.length !== 32) failures.push(`expected 32 URLs, got ${locs.length}`);
for (const c of PILOT_CONTENT) {
  const want = `${ORIGIN}/resume-templates/${c.id}`;
  if (locs.filter((l) => l === want).length !== 1) failures.push(`${want} not present exactly once`);
}
if (failures.length) {
  console.error('[sitemap] FAILED:\n' + failures.map((f) => `- ${f}`).join('\n'));
  process.exit(1);
}
writeFileSync(file, out);
console.log(`✓ sitemap: ${locs.length} unique URLs (22 existing + ${PILOT_CONTENT.length} pilot template pages)`);
