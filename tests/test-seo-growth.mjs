import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checks, root } from './_harness.mjs';

const app = readFileSync(join(root, 'src', 'App.tsx'), 'utf8');
const landing = readFileSync(join(root, 'src', 'components', 'SeoLanding.tsx'), 'utf8');
const seo = readFileSync(join(root, 'src', 'lib', 'seo.ts'), 'utf8');
const prerender = readFileSync(join(root, 'scripts', 'prerender-seo.mjs'), 'utf8');
const postprocess = readFileSync(join(root, 'scripts', 'seo-postprocess.mjs'), 'utf8');
const sitemap = readFileSync(join(root, 'public', 'sitemap.xml'), 'utf8');

const routes = [
  '/job-description-resume-match',
  '/ats-keyword-checker',
  '/resume-score-checker',
];

const out = [];
const ok = (name, condition) => out.push([name, !!condition]);

for (const route of routes) {
  ok(`${route} routed for logged-out visitors`, app.includes(`'${route}'`));
  ok(`${route} has rendered landing content`, landing.includes(`'${route}':`));
  ok(`${route} has runtime SEO metadata`, seo.includes(`'${route}':`));
  ok(`${route} has static prerender content`, prerender.includes(`'${route}':`));
  ok(`${route} is listed in sitemap`, sitemap.includes(`https://www.resumemakery.com${route}`));
  ok(`${route} is included in deep-page schema cleanup`, postprocess.includes(`'${route.slice(1)}'`));
}

ok('ATS page describes two separate scores',
  landing.includes('Job Match measures') && landing.includes('Resume Readiness checks'));
ok('ATS page ships priority Issue → Why → Fix language',
  landing.includes('Issue → Why → Fix'));
ok('ATS page preserves the no-guarantee disclaimer',
  landing.includes('not an employer-specific ATS simulation or an interview guarantee'));
ok('keyword page tells users not to invent claims',
  landing.includes('not instructions to add claims you cannot support'));
ok('resume-score page separates readiness from job match',
  landing.includes('Readiness is not job match'));
ok('fresher guidance does not require formal work history',
  landing.includes('does not require formal work history'));
ok('prerender related-links set includes every ATS growth route',
  routes.every((route) => prerender.includes(route)));
ok('schema cleanup removes inherited homepage FAQPage scripts',
  postprocess.includes('script.includes(\'"@type": "FAQPage"\')'));
ok('sitemap contains no duplicate URLs', (() => {
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  return urls.length === new Set(urls).size;
})());

// ---- Template pages (Model B static HTML, all 50) -------------------------
import { existsSync } from 'node:fs';
const templateIds = ['ats-sterling', 'ats-ink', 'ats-ledger', 'ats-numbered', 'ats-grid', 'it-sidebar', 'it-masthead', 'it-timeline', 'it-soft', 'it-monogram', 'data-bars', 'data-grid', 'data-spine', 'data-banner', 'data-soft', 'corp-boardroom', 'corp-tint', 'corp-classic', 'corp-metro', 'corp-portrait', 'sales-panelband', 'sales-band', 'sales-masthead', 'sales-timeline', 'sales-studio', 'care-sidebar', 'care-compact', 'care-spine', 'care-panelband', 'care-monogram', 'edu-chalk', 'edu-minimal', 'edu-editorial', 'edu-banner', 'edu-soft', 'creative-spine', 'creative-masthead', 'creative-classic', 'creative-tint', 'creative-panelband', 'lead-serif', 'lead-metro', 'lead-ledger', 'lead-portrait', 'lead-split', 'fresher-portrait', 'fresher-timeline', 'fresher-studio', 'fresher-spine', 'fresher-bars'];
// data-spine / care-spine are hidden from the editor picker (see
// TemplateGallery REMOVED_TEMPLATE_IDS): their builder note says so instead
// of telling the reader to pick the template in the Design step.
const hiddenFromPicker = new Set(['data-spine', 'care-spine']);
const content = readFileSync(join(root, 'scripts', 'template-pages-content.mjs'), 'utf8');
const generator = readFileSync(join(root, 'scripts', 'generate-template-pages.mjs'), 'utf8');
const hub = readFileSync(join(root, 'src', 'lib', 'templateHub.ts'), 'utf8');
const finalize = readFileSync(join(root, 'scripts', 'finalize-seo-p0.mjs'), 'utf8');
const vercel = readFileSync(join(root, 'vercel.json'), 'utf8');

for (const id of templateIds) {
  ok(`template page ${id} has copy`, content.includes(`id: '${id}'`));
  ok(`template page ${id} screenshot exists`, existsSync(join(root, 'public', 'template-previews', `${id}.webp`)));
  ok(`template page ${id} generated HTML exists`, existsSync(join(root, 'public', 'resume-templates', id, 'index.html')));
  ok(`template page ${id} is in sitemap`, sitemap.includes(`https://www.resumemakery.com/resume-templates/${id}`));
  ok(`template page ${id} is in finalize guard`, finalize.includes(`'/resume-templates/${id}'`));
  const html = existsSync(join(root, 'public', 'resume-templates', id, 'index.html'))
    ? readFileSync(join(root, 'public', 'resume-templates', id, 'index.html'), 'utf8') : '';
  ok(`template page ${id} has exactly 1 H1`, html && (html.match(/<h1(?:\s|>)/gi) || []).length === 1);
  ok(`template page ${id} has self-canonical`, html.includes(`<link rel="canonical" href="https://www.resumemakery.com/resume-templates/${id}">`));
  ok(`template page ${id} has FAQPage + BreadcrumbList schema`, html.includes('"FAQPage"') && html.includes('"BreadcrumbList"'));
  ok(`template page ${id} has CTA link`, html.includes(`href="/editor/new?template=${id}"`));
  ok(`template page ${id} has honest fallback copy (no preselection promise)`, hiddenFromPicker.has(id)
    ? html.includes('not listed in the template picker')
    : html.includes('then pick') && html.includes('in the Design step'));
  ok(`template page ${id} labels the preview as a fictional sample`, html.includes('fictional sample') || html.includes('fictional details'));
  ok(`template page ${id} has no script except JSON-LD`, html && (html.match(/<script/gi) || []).length === 1);
}
ok('sitemap has 76 unique URLs (26 existing + 50 template pages)', (() => {
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  return urls.length === 76 && urls.length === new Set(urls).size;
})());

// ---- hreflang (US/UK step 1, 2026-12-27) ---------------------------------
// Exact blocks from the AEO/GEO research §6 #1. Identical within each set,
// absolute URLs, self included, en-GB (never en-UK), x-default → homepage.
const hreflangGuide =
  '<link rel="alternate" hreflang="en-IN" href="https://www.resumemakery.com/guides/resume-format-india" />' +
  '<link rel="alternate" hreflang="en-US" href="https://www.resumemakery.com/guides/resume-format-usa" />' +
  '<link rel="alternate" hreflang="en-GB" href="https://www.resumemakery.com/guides/uk-cv-format" />' +
  '<link rel="alternate" hreflang="x-default" href="https://www.resumemakery.com/" />';
const hreflangBuilder =
  '<link rel="alternate" hreflang="en-IN" href="https://www.resumemakery.com/resume-builder" />' +
  '<link rel="alternate" hreflang="en-US" href="https://www.resumemakery.com/resume-builder-usa" />' +
  '<link rel="alternate" hreflang="en-GB" href="https://www.resumemakery.com/resume-builder-uk" />' +
  '<link rel="alternate" hreflang="x-default" href="https://www.resumemakery.com/" />';

// ---- US/UK pages (Model B static HTML, 2026-12-26) ------------------------
const usUkPages = [
  { route: '/guides/resume-format-usa', lang: 'en-US', file: 'guides/resume-format-usa/index.html' },
  { route: '/guides/uk-cv-format', lang: 'en-GB', file: 'guides/uk-cv-format/index.html' },
  { route: '/resume-builder-usa', lang: 'en-US', file: 'resume-builder-usa/index.html' },
  { route: '/resume-builder-uk', lang: 'en-GB', file: 'resume-builder-uk/index.html' },
];
for (const page of usUkPages) {
  const path = join(root, 'public', page.file);
  ok(`US/UK page ${page.route} HTML exists`, existsSync(path));
  const pageHtml = existsSync(path) ? readFileSync(path, 'utf8') : '';
  ok(`US/UK page ${page.route} has lang ${page.lang}`, pageHtml.includes(`lang="${page.lang}"`));
  ok(`US/UK page ${page.route} has exactly 1 H1`, pageHtml && (pageHtml.match(/<h1(?:\s|>)/gi) || []).length === 1);
  ok(`US/UK page ${page.route} has title <= 60 chars`, pageHtml && ((pageHtml.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.replace(/&amp;/g, '&').length) || 99) <= 60);
  ok(`US/UK page ${page.route} has self-canonical`, pageHtml.includes(`<link rel="canonical" href="https://www.resumemakery.com${page.route}">`));
  ok(`US/UK page ${page.route} is in sitemap`, sitemap.includes(`https://www.resumemakery.com${page.route}`));
  ok(`US/UK page ${page.route} is in finalize guard`, finalize.includes(`'${page.route}'`));
  ok(`US/UK page ${page.route} has vercel rewrite above the catch-all`,
    vercel.includes(`"/${page.route.slice(1)}"`) && vercel.indexOf(`"/${page.route.slice(1)}"`) < vercel.indexOf('{ "source": "/(.*)", "destination": "/index.html" }'));
  ok(`US/UK page ${page.route} has FAQPage + BreadcrumbList schema`, pageHtml.includes('"FAQPage"') && pageHtml.includes('"BreadcrumbList"'));
  ok(`US/UK page ${page.route} has no script except JSON-LD`, pageHtml && (pageHtml.match(/<script/gi) || []).length === 1);
  ok(`US/UK page ${page.route} FAQ visible text matches JSON-LD`, (() => {
    if (!pageHtml) return false;
    const ld = pageHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i)?.[1];
    if (!ld) return false;
    try {
      const data = JSON.parse(ld);
      const faq = (Array.isArray(data?.['@graph']) ? data['@graph'] : [data]).find((n) => n?.['@type'] === 'FAQPage');
      if (!faq) return false;
      return faq.mainEntity.every((q) => pageHtml.includes(`<h3>${q.name}</h3><p>${q.acceptedAnswer.text}</p>`));
    } catch { return false; }
  })());
  // Guides link to the matching builder landing (not the editor), so they
  // must not carry a ?template= preselection link; landings must carry the
  // honest "then pick ... in the Design step" fallback copy instead.
  ok(`US/UK page ${page.route} has honest fallback copy (no preselection promise)`,
    page.route.startsWith('/guides/')
      ? !pageHtml.includes('?template=') && !pageHtml.includes('pre-select')
      : pageHtml.includes('then pick') && pageHtml.includes('in the Design step') && !pageHtml.includes('pre-select'));
  ok(`US/UK page ${page.route} has no ATS guarantee claim`,
    !/guaranteed interview|guarantee (an? )?(ATS|interview)|ATS pass|high ATS score/i.test(pageHtml));
  ok(`US/UK page ${page.route} has the exact hreflang block for its set`,
    pageHtml.includes(page.route.startsWith('/guides/') ? hreflangGuide : hreflangBuilder));
}
// India twins carry the identical block (head-only change on the guide;
// /resume-builder gets it from the prerender, never from the shared SPA shell).
const indiaGuide = readFileSync(join(root, 'public', 'guides', 'resume-format-india', 'index.html'), 'utf8');
ok('India guide has lang en-IN', indiaGuide.includes('lang="en-IN"'));
ok('India guide has the exact format-guide hreflang block', indiaGuide.includes(hreflangGuide));
ok('prerender injects the builder hreflang block for /resume-builder only',
  prerender.includes(hreflangBuilder) && !prerender.includes(hreflangGuide));
// No hreflang anywhere it does not belong: template pages have no regional twin.
const sterling = readFileSync(join(root, 'public', 'resume-templates', 'ats-sterling', 'index.html'), 'utf8');
ok('template pages carry no hreflang', !sterling.includes('hreflang'));
ok('seo.ts does not inject hreflang at runtime (prerender owns /resume-builder)',
  !seo.includes('hreflang'));
ok('SPA shell index.html carries no hreflang (would leak onto every SPA route)',
  !readFileSync(join(root, 'index.html'), 'utf8').includes('hreflang'));
ok('generator enforces the 600-word floor', generator.includes('WORD_FLOOR = 600'));
ok('generator enforces distinct quick answers', generator.includes('quick answer duplicates'));
ok('generator enforces the FAQ overlap cap', generator.includes('share ${shared.length} FAQ questions'));
ok('generator emits each screenshot at its real height (no hardcoded 1123)', generator.includes('webpDimensions') && !generator.includes('height="1123"'));
ok('hub index covers all 50 templates, all live, zero coming soon', hub.includes('TEMPLATE_IDS') && !hub.includes('Page coming soon'));
ok('hub React side links all 50 pages with plain anchors (no navigate)', landing.includes('TemplateIndex') && !landing.includes("navigate('/resume-templates/"));
ok('prerender injects the hub index for /resume-templates', prerender.includes('hubIndexHtml') && prerender.includes("route === '/resume-templates'"));
ok('vercel has the template wildcard rewrite above the catch-all', vercel.includes('"/resume-templates/:slug"') && vercel.indexOf('/resume-templates/:slug') < vercel.indexOf('{ "source": "/(.*)", "destination": "/index.html" }'));
ok('seo.ts has the defensive early return for template slugs', seo.includes("startsWith('/resume-templates/')"));
ok('no navigate() call targets a template page anywhere in src', !app.includes("navigate('/resume-templates/") && !landing.includes("navigate('/resume-templates/"));
ok('template pages are NOT added to PUBLIC in seo.ts (Model B)', !seo.includes('/resume-templates/ats-sterling'));
// Dist check: only when a build has produced the hub (npm run build first).
const hubDist = join(root, 'dist', 'resume-templates', 'index.html');
if (existsSync(hubDist)) {
  const hubHtml = readFileSync(hubDist, 'utf8');
  ok('hub static HTML contains all 50 template links', templateIds.every((id) => hubHtml.includes(`href="/resume-templates/${id}"`)));
  ok('hub static HTML has zero coming-soon cards', !hubHtml.includes('Page coming soon'));
}
// Dist check: only when a build has produced /resume-builder (npm run build first).
const builderDist = join(root, 'dist', 'resume-builder', 'index.html');
if (existsSync(builderDist)) {
  const builderHtml = readFileSync(builderDist, 'utf8');
  ok('dist /resume-builder has the exact builder hreflang block', builderHtml.includes(hreflangBuilder));
  ok('dist /resume-builder has lang en-IN', builderHtml.includes('<html lang="en-IN">'));
  ok('dist /resume-builder hreflang appears exactly once per language',
    ['en-IN', 'en-US', 'en-GB', 'x-default'].every((l) => (builderHtml.match(new RegExp(`hreflang="${l}"`, 'g')) || []).length === 1));
  ok('dist homepage carries no hreflang', !readFileSync(join(root, 'dist', 'index.html'), 'utf8').includes('hreflang'));
}

// ---- AEO steps 2–5 (2026-12-27) -------------------------------------------
// Step 2: /faq prerender carries the same 10 Q&As as the SPA source of truth
// (LegalPages.tsx FaqPage). Drift between the two would publish different
// answers to crawlers vs users.
const legalPages = readFileSync(join(root, 'src', 'components', 'LegalPages.tsx'), 'utf8');
const extractFaqPairs = (text) => [...text.matchAll(/\['([^']*)', '([^']*)'\]/g)].map((m) => [m[1], m[2]]);
const spaFaqBlock = legalPages.slice(legalPages.indexOf('export function FaqPage()'));
const spaFaqArray = spaFaqBlock.slice(spaFaqBlock.indexOf('const faqs'), spaFaqBlock.indexOf('];', spaFaqBlock.indexOf('const faqs')));
const spaFaqs = extractFaqPairs(spaFaqArray);
const prerenderFaqBlock = prerender.slice(prerender.indexOf("'/faq':"), prerender.indexOf("'/privacy':"));
const prerenderFaqArray = prerenderFaqBlock.slice(prerenderFaqBlock.indexOf('faqs: ['));
const prerenderFaqs = extractFaqPairs(prerenderFaqArray);
ok('/faq prerender has 10 Q&As', prerenderFaqs.length === 10);
ok('/faq prerender Q&As match LegalPages.tsx FaqPage verbatim',
  spaFaqs.length === 10 && JSON.stringify(prerenderFaqs) === JSON.stringify(spaFaqs));

// Step 3: money-page bylines (7 pages) in prerender + React landing.
// Quick answers: the 25 Dec audit's over-long counts (66–79w) are stale —
// all 50 are 40–60w in the content file; guard the range, don't re-trim.
import { TEMPLATE_CONTENT as AEO_TEMPLATE_CONTENT } from '../scripts/template-pages-content.mjs';
const moneyPages = ['/resume-builder', '/ats-resume-checker', '/job-description-resume-match', '/ats-keyword-checker', '/resume-score-checker', '/resume-editor', '/resume-for-freshers'];
for (const route of moneyPages) {
  ok(`prerender ${route} has author/date byline`, prerender.includes(`'${route}': { byline: 'By Shivam Srivastav, Founder, ResumeMakery`));
}
ok('SeoLanding renders the byline under the hero', landing.includes('d.byline') && landing.includes('seo-byline'));
ok('brand.css defines .seo-byline', readFileSync(join(root, 'src', 'brand.css'), 'utf8').includes('.seo-byline'));
ok('all 50 template quick answers are 40–60 words', AEO_TEMPLATE_CONTENT.every((c) => {
  const w = c.quickAnswer.trim().split(/\s+/).length;
  return w >= 40 && w <= 60;
}));
for (const id of ['ats-ink', 'data-grid', 'care-spine', 'it-masthead']) {
  const c = AEO_TEMPLATE_CONTENT.find((x) => x.id === id);
  ok(`quick answer ${id} is 40–60 words (was 66–79 in the 25 Dec audit)`,
    c && c.quickAnswer.trim().split(/\s+/).length >= 40 && c.quickAnswer.trim().split(/\s+/).length <= 60);
}

// Step 4: llms-full.txt generated + llms.txt complete.
const llmsFull = readFileSync(join(root, 'public', 'llms-full.txt'), 'utf8');
const llmsTxt = readFileSync(join(root, 'public', 'llms.txt'), 'utf8');
ok('llms-full.txt is under 2 MB', Buffer.byteLength(llmsFull, 'utf8') < 2 * 1024 * 1024);
ok('llms-full.txt lists all 50 template URLs', templateIds.every((id) => llmsFull.includes(`https://www.resumemakery.com/resume-templates/${id}`)));
ok('llms-full.txt lists all 6 guide URLs', ['resume-format-india', 'resume-summary-examples', 'resume-skills-guide', 'fresher-resume-guide', 'resume-format-usa', 'uk-cv-format'].every((s) => llmsFull.includes(`https://www.resumemakery.com/guides/${s}`)));
ok('llms-full.txt contains all 10 FAQ questions', spaFaqs.every(([q]) => llmsFull.includes(q)));
ok('llms-full.txt does not present itself as a ranking fix', llmsFull.includes('not a ranking fix'));
ok('llms.txt links llms-full.txt', llmsTxt.includes('https://www.resumemakery.com/llms-full.txt'));
ok('llms.txt lists all 50 template URLs', templateIds.every((id) => llmsTxt.includes(`https://www.resumemakery.com/resume-templates/${id}`)));
ok('llms-full generation is wired into prebuild', readFileSync(join(root, 'package.json'), 'utf8').includes('generate-llms-full.mjs'));

// Step 5: outbound citations on all 6 guides (verified 200 on 27 Dec 2026;
// the USA guide's Novoresume link 404'd and was replaced with Harvard OCS).
const guideLinks = {
  'resume-format-india': ['https://ncs.gov.in/'],
  'resume-summary-examples': ['https://ncs.gov.in/'],
  'resume-skills-guide': ['https://ncs.gov.in/', 'https://www.nsdcindia.org/'],
  'fresher-resume-guide': ['https://ncs.gov.in/', 'https://www.nsdcindia.org/'],
  'resume-format-usa': ['https://ocs.fas.harvard.edu/resumes-cvs-cover-letters', 'https://clearcallcv.com/guides/ats-friendly-resume-format/'],
  'uk-cv-format': ['https://nationalcareers.service.gov.uk/careers-advice/cv-sections', 'https://www.prospects.ac.uk/careers-advice/cvs-and-cover-letters/how-to-write-a-cv'],
};
for (const [slug, links] of Object.entries(guideLinks)) {
  const html = readFileSync(join(root, 'public', 'guides', slug, 'index.html'), 'utf8');
  for (const link of links) ok(`guide ${slug} links ${link}`, html.includes(`href="${link}"`));
}
ok('USA guide no longer links the dead Novoresume URL (404)',
  !readFileSync(join(root, 'public', 'guides', 'resume-format-usa', 'index.html'), 'utf8').includes('novoresume.com'));
// Step 11 (2026-12-27): /cookie → /cookies already 301s in vercel.json;
// /import and /cover-letter are live app tool routes (nav + footer), not
// duplicates; /pricing has no page and no inbound link. No redirect added.
ok('vercel.json already 301s /cookie to /cookies', vercel.includes('"/cookie"') && vercel.includes('"/cookies"'));
ok('/import and /cover-letter are live app routes, not redirect targets',
  app.includes("'/import'") && app.includes("'/cover-letter'"));

// Dist checks for steps 2–4 (only after a build).
const faqDist = join(root, 'dist', 'faq', 'index.html');
if (existsSync(faqDist)) {
  const faqHtml = readFileSync(faqDist, 'utf8');
  ok('dist /faq has FAQPage JSON-LD', faqHtml.includes('"FAQPage"'));
  ok('dist /faq FAQ visible text matches JSON-LD', (() => {
    // dist/faq carries the shell @graph script first; find the script that
    // actually holds the FAQPage node (the prerender's @graph).
    const scripts = [...faqHtml.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
    for (const ld of scripts) {
      try {
        const data = JSON.parse(ld.trim());
        const faq = (Array.isArray(data?.['@graph']) ? data['@graph'] : [data]).find((n) => n?.['@type'] === 'FAQPage');
        if (!faq) continue;
        // Visible HTML is escapeHtml'd by the prerender; JSON-LD is raw.
        const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
        return faq.mainEntity.every((q) => faqHtml.includes(`<h3>${esc(q.name)}</h3><p>${esc(q.acceptedAnswer.text)}</p>`));
      } catch { /* not JSON — try the next script */ }
    }
    return false;
  })());
  ok('dist /faq has 10 visible questions', (faqHtml.match(/<h3>/g) || []).length >= 10);
}
if (existsSync(builderDist)) {
  ok('dist /resume-builder carries the author byline', readFileSync(builderDist, 'utf8').includes('By Shivam Srivastav, Founder, ResumeMakery'));
}
const llmsFullDist = join(root, 'dist', 'llms-full.txt');
if (existsSync(llmsFullDist)) {
  ok('dist serves llms-full.txt', readFileSync(llmsFullDist, 'utf8').includes('ResumeMakery — llms-full.txt'));
}

process.exit(checks(out) ? 0 : 1);
