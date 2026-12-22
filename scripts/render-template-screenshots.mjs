#!/usr/bin/env node
/**
 * Renders one WebP screenshot per template from the real Preview.tsx
 * (same SSR path as scripts/render-templates.mjs), via headless Chromium.
 *
 *   node scripts/render-template-screenshots.mjs
 *     → public/template-previews/<id>.webp  (794 wide, quality 80; height
 *       varies by layout, 1123–1475 — the page generator reads each file's
 *       real height from its WebP header, so never hardcode 1123)
 *
 * Run on a dev machine and COMMIT the WebPs — the Vercel build must never
 * depend on Chromium being available. The page generator fails the build if
 * a screenshot file is missing, so a missing binary can never silently ship
 * imageless pages (architecture §9.2 / R2).
 *
 * Fixture honesty: the single fictional fixture is Ananya Iyer, Senior
 * Marketing Manager — the same fixture render-templates.mjs uses. It
 * misrepresents category templates (a nurse / teacher / analyst preview
 * showing a marketing manager). Every template page therefore carries a
 * "fictional sample" label, and 10 per-category fixtures are the first
 * content follow-up after the 50-page launch. Never present the fixture as a
 * real person's resume.
 *
 * FORBIDDEN: do not crop public/template-preview.html (0.34-scale review
 * aid, ~270px wide) and do not use any designed gallery graphic (none
 * exists) or stock/AI image. The preview must be a render of the real
 * template or nothing.
 */
import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import { TEMPLATE_CONTENT } from './template-pages-content.mjs';
const TEMPLATE_IDS = TEMPLATE_CONTENT.map((c) => c.id);

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = join(root, 'tests', '.tmp');
const outDir = join(root, 'public', 'template-previews');
mkdirSync(tmp, { recursive: true });
mkdirSync(outDir, { recursive: true });

const MAX_BYTES = 120 * 1024;

// ---- bundle the renderer + catalogue (same technique as render-templates) --
const entry = join(tmp, 'screenshot-entry.tsx');
const bundle = join(tmp, 'screenshot-bundle.mjs');
writeFileSync(entry, `
  import { renderToStaticMarkup } from 'react-dom/server';
  import Preview from '../../src/components/Preview';
  import * as lib from '../../src/lib/templates';
  export { lib };
  export const render = (resume, tpl) => renderToStaticMarkup(<Preview r={resume} tpl={tpl} />);
`);
await build({
  entryPoints: [entry],
  bundle: true, format: 'esm', platform: 'node', target: 'node20',
  jsx: 'automatic', outfile: bundle, logLevel: 'error',
  external: ['react', 'react-dom'],
});
const { lib, render } = await import(pathToFileURL(bundle).href);
const { TEMPLATES, templateById } = lib;

// ---- fixture: the single fictional resume from render-templates.mjs --------
const resume = {
  id: 'preview', name: 'Preview', fieldId: 'marketing', templateId: '',
  createdAt: 0, updatedAt: 0, step: 6, fresher: false,
  personal: {
    fullName: 'Ananya Iyer',
    headline: 'Senior Marketing Manager',
    email: 'ananya.iyer@example.com',
    phone: '+91 98450 22117',
    city: 'Bengaluru',
    linkedin: 'linkedin.com/in/ananyaiyer',
    website: 'ananya.marketing',
    photo: '',
  },
  summary:
    'Marketing manager with nine years across D2C and B2B SaaS. Built demand engines that took two products from launch to ₹40 Cr ARR, and hired and led the four-person team that keeps them running.',
  bestExperience:
    'Rebuilt the onboarding funnel end to end in one quarter — activation went from 31% to 47% and the paid CAC payback window dropped from 11 months to 6.',
  experience: [
    {
      id: 'e1', role: 'Senior Marketing Manager', company: 'Kite Software', location: 'Bengaluru',
      start: 'Jul 2021', end: '', current: true,
      bullets: [
        'Own demand generation across paid, content and lifecycle: pipeline up 62% YoY on a flat budget',
        'Launched the customer research programme that reprioritised the roadmap around 3 real jobs',
        'Lead two marketers and one designer; run weekly experimentation reviews with product',
      ],
    },
    {
      id: 'e2', role: 'Marketing Manager', company: 'Saffron Foods', location: 'Pune',
      start: 'Aug 2017', end: 'Jun 2021', current: false,
      bullets: [
        'Took a D2C skincare line from ₹2 Cr to ₹28 Cr in four years across Amazon, Flipkart and own site',
        'Negotiated retailer listings into 340 stores; sell-through held above 71% every quarter',
      ],
    },
  ],
  education: [
    { id: 'd1', degree: 'MBA, Marketing', school: 'Symbiosis Institute of Business Management', location: 'Pune', year: '2017', note: 'Gold medal, batch top 5%' },
    { id: 'd2', degree: 'B.Com', school: 'Christ University', location: 'Bengaluru', year: '2015', note: '' },
  ],
  skills: [
    'Demand Generation', 'Brand Strategy', 'Google Ads', 'SEO', 'Marketing Analytics',
    'Content Strategy', 'SQL', 'Team Leadership', 'Budget Ownership', 'Positioning',
  ],
  projects: [
    { id: 'p1', name: 'Lifecycle Rebuild', link: 'case study available', points: 'Cut email churn 24% with a new 6-touch onboarding sequence\nRebuilt segmentation in HubSpot around activation cohorts' },
    { id: 'p2', name: 'Category Entry Playbook', link: 'internal, 18 pages', points: 'Documented the pricing and listing test we now run before every new SKU' },
  ],
  certs: [
    { id: 'c1', name: 'Google Analytics 4 Certification', issuer: 'Google', year: '2023' },
    { id: 'c2', name: 'HubSpot Inbound Marketing', issuer: 'HubSpot Academy', year: '2021' },
  ],
  languages: [
    { id: 'l1', name: 'English', level: 'Professional' },
    { id: 'l2', name: 'Hindi', level: 'Fluent' },
    { id: 'l3', name: 'Tamil', level: 'Native' },
  ],
  achievements: ['Marketer of the Year (internal), Kite Software 2024', 'Guest lecturer, Symbiosis — 3 cohorts'],
  hobbies: ['Trekking', 'Carnatic violin', 'Cricket'],
};

const css = [
  join(root, 'src', 'styles.css'),
  join(root, 'src', 'templates.css'),
].map((f) => readFileSync(f, 'utf8')).join('\n');

const ids = process.argv[2] ? process.argv[2].split(',') : TEMPLATE_IDS;
for (const id of ids) {
  const t = templateById(id);
  if (!t || t.id !== id) throw new Error(`[screenshots] unknown template id: ${id}`);
}
if (new Set(ids).size !== ids.length) throw new Error('[screenshots] duplicate template ids');

const executablePath = await chromium.executablePath();
const browser = await puppeteer.launch({
  args: [...chromium.args, '--no-sandbox', '--disable-setuid-sandbox'],
  executablePath,
  headless: chromium.headless,
});

const failures = [];
try {
  for (const id of ids) {
    const t = TEMPLATES.find((x) => x.id === id);
    const sheet = render({ ...resume, templateId: id }, t);
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#fff}${css}</style></head><body>${sheet}</body></html>`;
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: 'load' });
    const el = await page.$('.sheet');
    if (!el) { failures.push(`${id}: no .sheet element rendered`); await page.close(); continue; }
    const box = await el.boundingBox();
    if (!box || Math.round(box.width) !== 794) {
      failures.push(`${id}: sheet width ${box?.width ?? 'missing'} (expected 794)`);
      await page.close(); continue;
    }
    const shot = await el.screenshot({ type: 'webp', quality: 80 });
    const out = join(outDir, `${id}.webp`);
    writeFileSync(out, shot);
    const kb = (shot.length / 1024).toFixed(1);
    console.log(`✓ ${id}.webp — ${kb} KB, sheet ${Math.round(box.width)}x${Math.round(box.height)}`);
    if (shot.length > MAX_BYTES) failures.push(`${id}: ${kb} KB exceeds 120 KB budget`);
    await page.close();
  }
} finally {
  await browser.close();
}

if (failures.length) {
  console.error('[screenshots] FAILED:\n' + failures.map((f) => `- ${f}`).join('\n'));
  process.exit(1);
}
console.log(`✓ template screenshots: ${ids.length} written to public/template-previews/`);
