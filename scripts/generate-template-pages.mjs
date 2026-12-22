#!/usr/bin/env node
/**
 * Generates all 50 template pages (Model B, pure static HTML).
 *
 *   node scripts/generate-template-pages.mjs
 *     → public/resume-templates/<id>/index.html  (all 50)
 *
 * Runs in `prebuild` (see package.json). Reads template facts from
 * src/lib/templates.ts + src/lib/fields.ts via esbuild (same technique as
 * scripts/seed-templates.mjs) and editorial copy from
 * scripts/template-pages-content.mjs. Generated HTML is committed so
 * `vite preview`, Vercel and file-level checks all see the same thing.
 *
 * Fails the build on any of the §11.4 assertions: title > 60 chars,
 * description outside 120–155 chars, quick answer outside 40–60 words,
 * < 600 words of visible template-specific prose, duplicate quick answers,
 * > 2 shared FAQ questions between any two pages, missing screenshot,
 * screenshot > 120 KB, or any forbidden claim (ATS-score / "ATS approved" /
 * interview guarantee / Word/.docx promise / download counts).
 *
 * Scope: TEMPLATE_CONTENT (all 50 ids, five per category). The id set
 * drives linkify validation and the related-templates section, so a
 * [[...]] token or related link can never point at a page that does not
 * exist.
 */
import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { TEMPLATE_CONTENT, PUBLISH_DATE, PUBLISH_DISPLAY } from './template-pages-content.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = join(root, 'tests', '.tmp');
const outRoot = join(root, 'public', 'resume-templates');
mkdirSync(tmp, { recursive: true });

const ORIGIN = 'https://www.resumemakery.com';
const MAX_SCREENSHOT_BYTES = 120 * 1024;
const WORD_FLOOR = 600;

// ---- WebP dimensions: parse the header (VP8X / VP8L / VP8) ----------------
// Screenshot heights vary by layout (1123–1475 observed); the <img> tag must
// reserve each image's REAL aspect ratio, not a hardcoded 1123, or the page
// reserves the wrong box and CLS suffers. Width must be exactly 794.
function webpDimensions(buf) {
  const chunk = buf.toString('latin1', 12, 16);
  if (chunk === 'VP8X') {
    return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
  }
  if (chunk === 'VP8L') {
    const v = buf.readUInt32LE(21);
    return { width: (v & 0x3fff) + 1, height: ((v >> 14) & 0x3fff) + 1 };
  }
  if (chunk === 'VP8 ') {
    return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  }
  throw new Error(`unrecognised WebP chunk: ${chunk}`);
}

// Templates removed from the editor picker/gallery (same ids as
// REMOVED_TEMPLATE_IDS in src/components/TemplateGallery.tsx). Their pages
// exist and link to the builder, but the builder note must NOT tell the
// reader to "pick <name> in the Design step" — it is not listed there.
const HIDDEN_FROM_PICKER = new Set(['data-spine', 'care-spine']);

// ---- bundle templates.ts + fields.ts + templateHub.ts for Node -------------
const entry = join(tmp, 'template-pages-entry.ts');
const bundle = join(tmp, 'template-pages-bundle.mjs');
writeFileSync(entry, `
  export * from '../../src/lib/templates';
  export * as fields from '../../src/lib/fields';
  export * as hub from '../../src/lib/templateHub';
`);
await build({
  entryPoints: [entry],
  bundle: true, format: 'esm', platform: 'node', target: 'node20',
  outfile: bundle, logLevel: 'error',
});
const lib = await import(pathToFileURL(bundle).href);
const { TEMPLATES, LAYOUT_META, CATEGORY_META, SECTION_LABELS, SIDE_SECTIONS, sectionOrder, templateById } = lib;
const { FIELDS } = lib.fields;

const fieldById = (id) => FIELDS.find((f) => f.id === id) ?? FIELDS[0];

const esc = (v) => String(v).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const words = (s) => String(s).replace(/<[^>]+>/g, ' ').replace(/\[\[[^\]]+\]\]/g, ' ').split(/\s+/).filter(Boolean).length;
const stripTags = (s) => String(s).replace(/<[^>]+>/g, ' ');

const FORBIDDEN = [
  'high ATS score', '100 ATS score', '100 ats score', 'ATS approved', 'ats approved',
  'guaranteed interview', 'guarantee an interview', 'will get you shortlisted',
  'Word file', '.docx', 'users have used', 'people used this template',
];
const FORBIDDEN_RE = new RegExp(FORBIDDEN.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'i');

// ---- link tokens [[template-id]] -> plain anchor (all 50 ids) -------------
const templateIds = new Set(TEMPLATE_CONTENT.map((c) => c.id));
function linkify(text) {
  return String(text).replace(/\[\[([a-z0-9-]+)\]\]/g, (_, id) => {
    if (!templateIds.has(id)) throw new Error(`[template-pages] [[${id}]] is not a template page — link would be dead`);
    const t = templateById(id);
    return `<a href="/resume-templates/${id}">${esc(t.name)}</a>`;
  });
}

// ---- related templates: same category, then same family, then others ---
function relatedTemplates(t) {
  const sameCat = TEMPLATES.filter((x) => x.category === t.category && x.id !== t.id && templateIds.has(x.id));
  const sameFam = TEMPLATES.filter((x) => x.layout === t.layout && x.id !== t.id && templateIds.has(x.id) && !sameCat.includes(x));
  const fill = TEMPLATES.filter((x) => x.id !== t.id && templateIds.has(x.id) && !sameCat.includes(x) && !sameFam.includes(x));
  const all = [...sameCat, ...sameFam, ...fill].slice(0, 8);
  return { sameCat, sameFam, fill: all.slice(sameCat.length + sameFam.length), all };
}

// ---- guide links per architecture §6.4 --------------------------------------
function guideLinks(t) {
  const links = [{ href: '/guides/resume-format-india', label: 'Resume format for India — section order, one vs two pages' }];
  if (t.category === 'fresher') {
    links.push({ href: '/guides/fresher-resume-guide', label: 'Fresher resume guide for India' });
    links.push({ href: '/resume-for-freshers', label: 'Free resume builder for freshers' });
  }
  if (t.bestFor.includes('data') || t.bestFor.includes('it')) {
    links.push({ href: '/guides/resume-skills-guide', label: 'Best resume skills — examples and guide' });
  }
  if (t.category === 'leadership' || t.category === 'sales') {
    links.push({ href: '/guides/resume-summary-examples', label: 'Resume summary examples' });
  }
  return links;
}

const failures = [];
const quickAnswers = new Map();
const faqSets = [];

for (const c of TEMPLATE_CONTENT) {
  const t = TEMPLATES.find((x) => x.id === c.id);
  if (!t) { failures.push(`${c.id}: not in templates.ts`); continue; }
  if (c.strengthNotes.length !== 3) failures.push(`${c.id}: expected 3 strength notes, got ${c.strengthNotes.length}`);
  if (c.faqs.length < 3 || c.faqs.length > 4) failures.push(`${c.id}: expected 3–4 FAQs, got ${c.faqs.length}`);
  if (c.title.length > 60) failures.push(`${c.id}: title ${c.title.length} chars (> 60): ${c.title}`);
  if (c.description.length < 120 || c.description.length > 155) failures.push(`${c.id}: description ${c.description.length} chars (want 120–155)`);
  const qaWords = words(c.quickAnswer);
  if (qaWords < 40 || qaWords > 60) failures.push(`${c.id}: quick answer ${qaWords} words (want 40–60)`);
  const normQA = stripTags(c.quickAnswer).toLowerCase().replace(/\s+/g, ' ').trim();
  if (quickAnswers.has(normQA)) failures.push(`${c.id}: quick answer duplicates ${quickAnswers.get(normQA)}`);
  quickAnswers.set(normQA, c.id);
  faqSets.push([c.id, new Set(c.faqs.map((f) => f.q))]);

  const prose = [c.quickAnswer, c.lead, c.differentIntro, ...c.strengthNotes, ...c.whoUse, c.whoNotUse, c.howToIntro, ...c.howToBullets, ...c.writeGuide, ...c.faqs.map((f) => f.a)].join(' ');
  const wc = words(prose);
  if (wc < WORD_FLOOR) failures.push(`${c.id}: ${wc} words of prose (floor ${WORD_FLOOR})`);

  const shot = join(root, 'public', 'template-previews', `${c.id}.webp`);
  if (!existsSync(shot)) { failures.push(`${c.id}: missing screenshot public/template-previews/${c.id}.webp`); continue; }
  if (statSync(shot).size > MAX_SCREENSHOT_BYTES) failures.push(`${c.id}: screenshot ${(statSync(shot).size / 1024).toFixed(1)} KB exceeds 120 KB`);
  let dims;
  try { dims = webpDimensions(readFileSync(shot)); }
  catch (e) { failures.push(`${c.id}: cannot parse screenshot dimensions: ${e.message}`); continue; }
  if (dims.width !== 794) failures.push(`${c.id}: screenshot width ${dims.width} (want 794)`);
  if (dims.height < 1000 || dims.height > 1600) failures.push(`${c.id}: screenshot height ${dims.height} outside 1000–1600`);
}

// FAQ overlap cap: no two pages share more than 2 identical questions.
for (let i = 0; i < faqSets.length; i++) {
  for (let j = i + 1; j < faqSets.length; j++) {
    const shared = [...faqSets[i][1]].filter((q) => faqSets[j][1].has(q));
    if (shared.length > 2) failures.push(`${faqSets[i][0]} vs ${faqSets[j][0]}: share ${shared.length} FAQ questions (> 2)`);
  }
}

if (failures.length) {
  console.error('[template-pages] FAILED:\n' + failures.map((f) => `- ${f}`).join('\n'));
  process.exit(1);
}

for (const c of TEMPLATE_CONTENT) {
  const t = TEMPLATES.find((x) => x.id === c.id);
  const url = `${ORIGIN}/resume-templates/${c.id}`;
  const shotDims = webpDimensions(readFileSync(join(root, 'public', 'template-previews', `${c.id}.webp`)));
  const builderNote = HIDDEN_FROM_PICKER.has(c.id)
    ? 'Opens the free builder — this design is not listed in the template picker, so pick the closest listed design there.'
    : `Opens the free builder — then pick ${esc(t.name)} in the Design step.`;
  const fam = LAYOUT_META[t.layout];
  const cat = CATEGORY_META[t.category];
  const primaryField = fieldById(t.bestFor[0]);
  const bestForLabels = t.bestFor.map((f) => {
    const fld = fieldById(f);
    return `${fld.label} — ${fld.roles.slice(0, 3).join(', ')}`;
  });
  const order = sectionOrder(t, t.bestFor[0]);
  const side = SIDE_SECTIONS[t.layout];
  const rel = relatedTemplates(t);
  const guides = guideLinks(t);
  const photoNote = /photo optional|works with or without a photo|works with no photo/i.test(`${t.tagline} ${t.strengths.join(' ')}`)
    ? 'Photo frame included (optional)'
    : 'Photo frame included';

  const faqJson = c.faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: stripTags(linkify(f.a)).replace(/\s+/g, ' ').trim() },
  }));
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', '@id': `${url}#webpage`, url, name: c.title, description: c.description,
        inLanguage: 'en-IN',
        author: { '@type': 'Person', name: 'Shivam Srivastav', jobTitle: 'Founder, ResumeMakery', url: `${ORIGIN}/about` },
        publisher: { '@type': 'Organization', name: 'ResumeMakery', url: ORIGIN },
        datePublished: PUBLISH_DATE, dateModified: PUBLISH_DATE,
        isPartOf: { '@id': `${ORIGIN}/#website` },
        about: { '@id': `${ORIGIN}/#organization` },
      },
      {
        '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'ResumeMakery', item: `${ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Resume Templates', item: `${ORIGIN}/resume-templates` },
          { '@type': 'ListItem', position: 3, name: t.name, item: url },
        ],
      },
      { '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: faqJson },
    ],
  };

  const relatedHtml = rel.all.length
    ? `<section class="tpl-related"><h2>More templates like this</h2><p>${rel.all.map((r) => `<a href="/resume-templates/${r.id}">${esc(r.name)}</a> (${esc(LAYOUT_META[r.layout].label)})`).join(' · ')}</p><p><a href="/resume-templates">Browse all 50 templates</a> — all fifty pages are live, five per category.</p></section>`
    : '';
  const guidesHtml = `<section class="tpl-related"><h2>Put it to work</h2><ul>${guides.map((g) => `<li><a href="${g.href}">${esc(g.label)}</a></li>`).join('')}</ul><p>Check the finished resume against a real job description with the <a href="/ats-resume-checker">ATS resume checker</a>, review its readiness with the <a href="/resume-score-checker">resume score checker</a>, or <a href="/resume-editor">import an existing resume</a> and switch it to ${esc(t.name)}.</p></section>`;

  const html = `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(c.title)}</title><meta name="description" content="${esc(c.description)}"><meta name="robots" content="index, follow"><link rel="canonical" href="${url}"><link rel="icon" href="/icon.svg"><link rel="stylesheet" href="/template-pages.css"><meta property="og:title" content="${esc(c.title)}"><meta property="og:description" content="${esc(c.description)}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:image" content="${ORIGIN}/template-previews/${c.id}.webp"><meta property="og:image:alt" content="${esc(t.name)} resume template preview"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(c.title)}"><meta name="twitter:description" content="${esc(c.description)}"><meta name="twitter:image" content="${ORIGIN}/template-previews/${c.id}.webp"><meta name="twitter:image:alt" content="${esc(t.name)} resume template preview"><script type="application/ld+json">${JSON.stringify(schema)}</script></head><body><header class="tpl-top"><nav class="tpl-nav"><a class="tpl-brand" href="/">ResumeMakery</a><a href="/resume-templates">Templates</a><a href="/ats-resume-checker">ATS Checker</a><a href="/resume-for-freshers">Freshers</a><a class="cta" href="/editor/new?template=${c.id}">Build resume free</a></nav></header><main class="tpl-wrap"><nav class="tpl-crumb" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/resume-templates">Resume Templates</a> / ${esc(t.name)}</nav><p><a href="/resume-templates">← All 50 templates</a></p><section class="tpl-hero"><div class="eyebrow">${esc(cat.label)} resume template · ${esc(fam.label)} layout · ${esc(t.paletteName)}</div><h1>${esc(c.h1)}</h1><p>${linkify(c.lead)}</p><div class="quick"><b>Quick answer:</b> ${linkify(c.quickAnswer)}</div></section><p class="tpl-byline">By Shivam Srivastav, Founder, ResumeMakery · Published ${PUBLISH_DISPLAY} · Last updated ${PUBLISH_DISPLAY}</p><figure class="tpl-preview"><img src="/template-previews/${c.id}.webp" alt="${esc(t.name)} resume template preview — ${esc(fam.label)} layout in ${esc(t.paletteName)}" width="794" height="${shotDims.height}" loading="eager" fetchpriority="high" decoding="async"><figcaption>Sample preview with fictional details — your content replaces it. The preview shows the ${esc(t.name)} layout; the names, roles and numbers in it are a fictional sample, not a real person’s resume.</figcaption></figure><div class="tpl-cta"><a class="primary" href="/editor/new?template=${c.id}">Use this template — free</a><a class="secondary" href="/ats-resume-checker">Check it against a job description</a></div><p class="note">${builderNote}</p><article class="tpl-article"><h2>What makes ${esc(t.name)} different</h2><p>${linkify(c.differentIntro)}</p><ul>${t.strengths.map((s, i) => `<li><b>${esc(s)}.</b> ${linkify(c.strengthNotes[i])}</li>`).join('')}</ul><h2>Who should use ${esc(t.name)}</h2>${c.whoUse.map((p) => `<p>${linkify(p)}</p>`).join('')}<p><b>Who should not use it.</b> ${linkify(c.whoNotUse)}</p><h2>How to fill this template</h2><p>${linkify(c.howToIntro)}</p><ol>${order.map((s) => `<li><b>${esc(SECTION_LABELS[s])}</b></li>`).join('')}</ol>${side ? `<p>In this layout, the side column holds ${side.map((s) => SECTION_LABELS[s]).join(', ')}; the main column carries the rest.</p>` : ''}<ul>${c.howToBullets.map((b) => `<li>${linkify(b)}</li>`).join('')}</ul><h2>${esc(c.writeGuideHeading)}</h2>${c.writeGuide.map((p) => `<p>${linkify(p)}</p>`).join('')}<h2>${esc(t.name)} at a glance</h2><table><tr><th>Layout family</th><td>${esc(fam.label)} — ${esc(fam.blurb)}</td></tr><tr><th>Palette</th><td>${esc(t.paletteName)}</td></tr><tr><th>Photo</th><td>${esc(photoNote)}</td></tr><tr><th>Pages</th><td>One A4 page (longer careers flow to a second page)</td></tr><tr><th>Best for</th><td>${bestForLabels.map(esc).join('; ')}</td></tr><tr><th>Category</th><td>${esc(cat.label)}</td></tr></table><section class="tpl-faq"><h2>Frequently asked questions</h2>${c.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${linkify(f.a)}</p>`).join('')}</section></article>${relatedHtml}${guidesHtml}<p><a href="/resume-templates#${t.category}">More ${esc(cat.label)} templates</a> · <a href="/resume-templates">Browse the full collection</a></p><p class="note">ResumeMakery gives practical guidance; no template or score can guarantee an ATS result, an interview, or hiring. Always follow the employer’s application instructions. See the <a href="/disclaimer">disclaimer</a>.</p></main><footer class="tpl-footer"><span>© 2026 ResumeMakery</span><a href="/about">About</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/guides">Guides</a></footer></body></html>
`;

  // Final per-file checks on the emitted HTML itself.
  const h1Count = (html.match(/<h1(?:\s|>)/gi) || []).length;
  if (h1Count !== 1) failures.push(`${c.id}: emitted HTML has ${h1Count} H1s`);
  const scriptTags = (html.match(/<script/gi) || []).length;
  if (scriptTags !== 1) failures.push(`${c.id}: emitted HTML has ${scriptTags} <script> tags (want exactly 1 JSON-LD)`);
  if (FORBIDDEN_RE.test(stripTags(html))) failures.push(`${c.id}: forbidden claim found in emitted HTML`);
  if (!html.includes(`href="/editor/new?template=${c.id}"`)) failures.push(`${c.id}: CTA link missing`);
  if (!html.includes(`<link rel="canonical" href="${url}">`)) failures.push(`${c.id}: self-canonical missing`);
  // Visible FAQ must match FAQPage JSON-LD in wording (compare tag-stripped text).
  const pageText = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  for (const f of c.faqs) {
    if (!html.includes(`<h3>${esc(f.q)}</h3>`)) failures.push(`${c.id}: FAQ question not in visible HTML: ${f.q}`);
    const plain = stripTags(linkify(f.a)).replace(/\s+/g, ' ').trim();
    if (!pageText.includes(plain)) failures.push(`${c.id}: FAQ answer wording differs from JSON-LD`);
  }

  const dir = join(outRoot, c.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
  console.log(`✓ ${c.id} — ${words(html.replace(/<[^>]+>/g, ' '))} words total, title ${c.title.length} chars`);
}

if (failures.length) {
  console.error('[template-pages] FAILED:\n' + failures.map((f) => `- ${f}`).join('\n'));
  process.exit(1);
}
console.log(`✓ template pages: ${TEMPLATE_CONTENT.length} written to public/resume-templates/`);
