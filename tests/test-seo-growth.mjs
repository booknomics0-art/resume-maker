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

// ---- Template pages pilot (Model B static HTML) ---------------------------
import { existsSync } from 'node:fs';
const pilotIds = ['ats-sterling', 'it-sidebar', 'data-bars', 'corp-boardroom', 'sales-panelband', 'care-sidebar', 'edu-chalk', 'creative-spine', 'lead-serif', 'fresher-portrait'];
const content = readFileSync(join(root, 'scripts', 'template-pages-content.mjs'), 'utf8');
const generator = readFileSync(join(root, 'scripts', 'generate-template-pages.mjs'), 'utf8');
const hub = readFileSync(join(root, 'src', 'lib', 'templateHub.ts'), 'utf8');
const finalize = readFileSync(join(root, 'scripts', 'finalize-seo-p0.mjs'), 'utf8');
const vercel = readFileSync(join(root, 'vercel.json'), 'utf8');

for (const id of pilotIds) {
  ok(`template page ${id} has pilot copy`, content.includes(`id: '${id}'`));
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
  ok(`template page ${id} has honest fallback copy (no preselection promise)`, html.includes('then pick') && html.includes('in the Design step'));
  ok(`template page ${id} labels the preview as a fictional sample`, html.includes('fictional sample') || html.includes('fictional details'));
  ok(`template page ${id} has no script except JSON-LD`, html && (html.match(/<script/gi) || []).length === 1);
}
ok('sitemap has 32 unique URLs (22 existing + 10 pilot)', (() => {
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  return urls.length === 32 && urls.length === new Set(urls).size;
})());
ok('generator enforces the 600-word floor', generator.includes('WORD_FLOOR = 600'));
ok('generator enforces distinct quick answers', generator.includes('quick answer duplicates'));
ok('generator enforces the FAQ overlap cap', generator.includes('share ${shared.length} FAQ questions'));
ok('hub index covers all 50 templates (10 live, 40 coming soon)', hub.includes('PILOT_TEMPLATE_IDS') && hub.includes('Page coming soon'));
ok('hub React side links pilot pages with plain anchors (no navigate)', landing.includes('TemplateIndex') && !landing.includes("navigate('/resume-templates/"));
ok('prerender injects the hub index for /resume-templates', prerender.includes('hubIndexHtml') && prerender.includes("route === '/resume-templates'"));
ok('vercel has the template wildcard rewrite above the catch-all', vercel.includes('"/resume-templates/:slug"') && vercel.indexOf('/resume-templates/:slug') < vercel.indexOf('{ "source": "/(.*)", "destination": "/index.html" }'));
ok('seo.ts has the defensive early return for template slugs', seo.includes("startsWith('/resume-templates/')"));
ok('no navigate() call targets a template page anywhere in src', !app.includes("navigate('/resume-templates/") && !landing.includes("navigate('/resume-templates/"));
ok('template pages are NOT added to PUBLIC in seo.ts (Model B)', !seo.includes('/resume-templates/ats-sterling'));
// Dist check: only when a build has produced the hub (npm run build first).
const hubDist = join(root, 'dist', 'resume-templates', 'index.html');
if (existsSync(hubDist)) {
  const hubHtml = readFileSync(hubDist, 'utf8');
  ok('hub static HTML contains all 10 pilot links', pilotIds.every((id) => hubHtml.includes(`href="/resume-templates/${id}"`)));
  ok('hub static HTML marks the other 40 as coming soon', (hubHtml.match(/Page coming soon/g) || []).length === 40);
}

process.exit(checks(out) ? 0 : 1);
