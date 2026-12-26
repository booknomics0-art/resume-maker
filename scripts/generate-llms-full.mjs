#!/usr/bin/env node
/**
 * Regenerates public/llms-full.txt from the SAME sources as the public pages,
 * so the file can never go stale while the pages move on:
 *   - 50 template pages: scripts/template-pages-content.mjs (TEMPLATE_CONTENT)
 *   - 6 static guides: public/guides/<slug>/index.html
 *   - Guides hub: public/guides/index.html
 *   - FAQ: src/components/LegalPages.tsx (FaqPage — the same Q&As the
 *     prerender puts into dist/faq/index.html)
 *
 * Runs in `prebuild` (after generate-sitemap.mjs); Vite copies public/ to
 * dist/, so the file is regenerated on every deploy. Pattern follows
 * scripts/generate-sitemap.mjs.
 *
 *   node scripts/generate-llms-full.mjs  → public/llms-full.txt
 *
 * Rules:
 * - Deterministic: fixed section order, no Date.now(). No date claim is
 *   printed (the file is rebuilt on every deploy; a hardcoded date would
 *   go stale).
 * - Honest scope: llms-full.txt is a convenience file for coding agents /
 *   RAG pipelines that fetch it when pointed at it. It is NOT a ranking
 *   fix — AI citations come from the Google/Bing search indexes, not from
 *   this file. The header says so.
 * - Asserts: all 50 template URLs, all 6 guide URLs, hub + FAQ URLs,
 *   all 10 FAQ questions present; total size < 2 MB. Fails loudly otherwise.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TEMPLATE_CONTENT } from './template-pages-content.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'public', 'llms-full.txt');
const ORIGIN = 'https://www.resumemakery.com';

const GUIDE_SLUGS = [
  'resume-format-india',
  'resume-summary-examples',
  'resume-skills-guide',
  'fresher-resume-guide',
  'resume-format-usa',
  'uk-cv-format',
];

function decodeEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&rsquo;/g, '’')
    .replace(/&lsquo;/g, '‘')
    .replace(/&ldquo;/g, '“')
    .replace(/&rdquo;/g, '”')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&nbsp;/g, ' ')
    .replace(/&hellip;/g, '…');
}

function stripHtml(html) {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<\/(p|div|section|article|li|h1|h2|h3|h4|tr)>/gi, '\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, ' '),
  )
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

function extractBetween(html, startRe, endRe) {
  const start = html.search(startRe);
  if (start === -1) return '';
  const rest = html.slice(start);
  const end = rest.search(endRe);
  return end === -1 ? rest : rest.slice(0, end);
}

// --- FAQ (single source: LegalPages.tsx FaqPage) ---------------------------
const legal = readFileSync(join(root, 'src', 'components', 'LegalPages.tsx'), 'utf8');
const faqBlockStart = legal.indexOf('export function FaqPage()');
if (faqBlockStart === -1) throw new Error('[llms-full] FaqPage not found in LegalPages.tsx');
const faqBlock = legal.slice(faqBlockStart, legal.indexOf('export function', faqBlockStart + 10));
const faqPairs = [...faqBlock.matchAll(/\['([^']*)', '([^']*)'\]/g)].map((m) => [m[1], m[2]]);
if (faqPairs.length !== 10) throw new Error(`[llms-full] expected 10 FAQ pairs, got ${faqPairs.length}`);

// --- Guides (static HTML, same files served to visitors) --------------------
function guideSection(slug) {
  const html = readFileSync(join(root, 'public', 'guides', slug, 'index.html'), 'utf8');
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() || slug;
  const h1 = html.match(/<h1>([\s\S]*?)<\/h1>/i)?.[1]?.trim() || '';
  const quick = html.match(/<div class="quick"><b>Quick answer:<\/b>\s*([\s\S]*?)<\/div>/i)?.[1] || '';
  const article = extractBetween(html, /<article[^>]*>/i, /<\/article>/i);
  const body = stripHtml(article);
  return { slug, title, h1, quick: stripHtml(quick), body };
}

const guides = GUIDE_SLUGS.map(guideSection);
for (const g of guides) {
  if (!g.body || g.body.length < 500) throw new Error(`[llms-full] guide ${g.slug}: article text too short (${g.body.length} chars)`);
}

// --- Guides hub --------------------------------------------------------------
const hubHtml = readFileSync(join(root, 'public', 'guides', 'index.html'), 'utf8');
const hubBody = stripHtml(extractBetween(hubHtml, /<main[^>]*>/i, /<\/main>/i) || hubHtml);

// --- Templates (same content module as the page generator) -------------------
function templateSection(c) {
  const url = `${ORIGIN}/resume-templates/${c.id}`;
  const lines = [
    `### ${c.h1}`,
    '',
    `URL: ${url}`,
    '',
    `Quick answer: ${c.quickAnswer}`,
    '',
    c.lead,
    '',
    c.differentIntro,
    '',
    'Strengths:',
    ...c.strengthNotes.map((n) => `- ${n}`),
    '',
    'Who should use it:',
    ...c.whoUse.map((p) => `- ${p}`),
    '',
    `Who should not use it: ${c.whoNotUse.replace(/\[\[([a-z-]+)\]\]/g, `${ORIGIN}/resume-templates/$1`)}`,
    '',
    c.howToIntro.replace(/<[^>]+>/g, ''),
    '',
    ...c.howToBullets.map((b) => `- ${b.replace(/<[^>]+>/g, '')}`),
    '',
    `## ${c.writeGuideHeading}`,
    '',
    ...c.writeGuide.map((p) => p.replace(/<[^>]+>/g, '')),
    '',
    'Frequently asked questions:',
    ...c.faqs.map((f) => `Q: ${f.q}\nA: ${f.a.replace(/<[^>]+>/g, '')}`),
  ];
  return lines.join('\n');
}

const out = [
  '# ResumeMakery — llms-full.txt',
  '',
  'Full public text of ResumeMakery (https://www.resumemakery.com/), a free ATS resume builder for India with US and UK format pages.',
  'Generated by scripts/generate-llms-full.mjs from the same sources as the public pages (50 template pages, 6 guides, guides hub, FAQ); regenerated on every build, so it tracks the live pages.',
  'Scope note: this file is a convenience for coding agents and retrieval pipelines that fetch it when pointed at it. It is not a ranking fix — AI search answers cite pages from the Google and Bing search indexes, not from this file.',
  '',
  '## Core pages',
  '',
  `- Free resume builder (India): ${ORIGIN}/resume-builder`,
  `- Free resume builder (USA): ${ORIGIN}/resume-builder-usa`,
  `- Free CV builder (UK): ${ORIGIN}/resume-builder-uk`,
  `- Resume templates (50): ${ORIGIN}/resume-templates`,
  `- Resume maker for freshers: ${ORIGIN}/resume-for-freshers`,
  `- ATS resume checker: ${ORIGIN}/ats-resume-checker`,
  `- FAQ: ${ORIGIN}/faq`,
  `- About: ${ORIGIN}/about`,
  '',
  `## Resume templates (${TEMPLATE_CONTENT.length})`,
  '',
  ...TEMPLATE_CONTENT.map(templateSection),
  '',
  `## Guides (${guides.length})`,
  '',
  ...guides.map((g) => [
    `### ${g.title}`,
    '',
    `URL: ${ORIGIN}/guides/${g.slug}`,
    '',
    g.h1,
    '',
    `Quick answer: ${g.quick}`,
    '',
    g.body,
  ].join('\n')),
  '',
  '## Guides hub',
  '',
  `URL: ${ORIGIN}/guides`,
  '',
  hubBody,
  '',
  '## FAQ',
  '',
  `URL: ${ORIGIN}/faq`,
  '',
  ...faqPairs.map(([q, a]) => `Q: ${q}\nA: ${a}`),
  '',
].join('\n');

const failures = [];
for (const c of TEMPLATE_CONTENT) {
  if (!out.includes(`${ORIGIN}/resume-templates/${c.id}`)) failures.push(`missing template URL: ${c.id}`);
}
for (const g of guides) {
  if (!out.includes(`${ORIGIN}/guides/${g.slug}`)) failures.push(`missing guide URL: ${g.slug}`);
}
for (const u of [`${ORIGIN}/guides`, `${ORIGIN}/faq`]) {
  if (!out.includes(u)) failures.push(`missing URL: ${u}`);
}
for (const [q] of faqPairs) {
  if (!out.includes(q)) failures.push(`missing FAQ question: ${q}`);
}
const bytes = Buffer.byteLength(out, 'utf8');
if (bytes >= 2 * 1024 * 1024) failures.push(`llms-full.txt is ${bytes} bytes (limit 2 MB)`);
if (failures.length) {
  console.error('[llms-full] FAILED:\n' + failures.map((f) => `- ${f}`).join('\n'));
  process.exit(1);
}
writeFileSync(file, out);
console.log(`✓ llms-full: ${(bytes / 1024).toFixed(1)} KiB, ${TEMPLATE_CONTENT.length} templates + ${guides.length} guides + hub + ${faqPairs.length} FAQs`);
