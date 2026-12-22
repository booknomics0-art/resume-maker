// Template hub index data — single source of truth for the /resume-templates
// hub card index, shared by the React hub (SeoLanding.tsx) and the static
// prerender (scripts/prerender-seo.mjs, via esbuild).
//
// All 50 templates have live pages, so every card links to its page with a
// plain <a href> — no "coming soon" cards, never a dead link.

import { CATEGORY_META, CATEGORY_ORDER, LAYOUT_META, TEMPLATES } from './templates';

export const TEMPLATE_IDS: string[] = [
  'ats-sterling',
  'ats-ink',
  'ats-ledger',
  'ats-numbered',
  'ats-grid',
  'it-sidebar',
  'it-masthead',
  'it-timeline',
  'it-soft',
  'it-monogram',
  'data-bars',
  'data-grid',
  'data-spine',
  'data-banner',
  'data-soft',
  'corp-boardroom',
  'corp-tint',
  'corp-classic',
  'corp-metro',
  'corp-portrait',
  'sales-panelband',
  'sales-band',
  'sales-masthead',
  'sales-timeline',
  'sales-studio',
  'care-sidebar',
  'care-compact',
  'care-spine',
  'care-panelband',
  'care-monogram',
  'edu-chalk',
  'edu-minimal',
  'edu-editorial',
  'edu-banner',
  'edu-soft',
  'creative-spine',
  'creative-masthead',
  'creative-classic',
  'creative-tint',
  'creative-panelband',
  'lead-serif',
  'lead-metro',
  'lead-ledger',
  'lead-portrait',
  'lead-split',
  'fresher-portrait',
  'fresher-timeline',
  'fresher-studio',
  'fresher-spine',
  'fresher-bars',
];

export const TEMPLATE_SET = new Set(TEMPLATE_IDS);

export interface HubCard {
  id: string;
  name: string;
  category: string;
  familyLabel: string;
  paletteName: string;
  tagline: string;
  live: boolean;
}

export interface HubCategory {
  id: string;
  label: string;
  blurb: string;
  cards: HubCard[];
}

export function hubIndexData(): HubCategory[] {
  return CATEGORY_ORDER.map((cat) => ({
    id: cat,
    label: CATEGORY_META[cat].label,
    blurb: CATEGORY_META[cat].blurb,
    cards: TEMPLATES.filter((t) => t.category === cat).map((t) => ({
      id: t.id,
      name: t.name,
      category: cat,
      familyLabel: LAYOUT_META[t.layout].label,
      paletteName: t.paletteName,
      tagline: t.tagline,
      live: TEMPLATE_SET.has(t.id),
    })),
  }));
}

function escapeHtml(value: string): string {
  const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, (ch) => map[ch] ?? ch);
}

/** Static HTML fragment for the prerendered hub (same data as the React hub). */
export function hubIndexHtml(): string {
  const groups = hubIndexData().map((g) => {
    const cards = g.cards.map((c) => {
      const link = c.live
        ? `<a href="/resume-templates/${c.id}">${escapeHtml(c.name)}</a>`
        : `<span>${escapeHtml(c.name)}</span>`;
      return `<li>${link} — ${escapeHtml(c.familyLabel)} · ${escapeHtml(c.paletteName)}<br><span>${escapeHtml(c.tagline)}</span></li>`;
    }).join('');
    return `<section id="${g.id}"><h3>${escapeHtml(g.label)}</h3><p>${escapeHtml(g.blurb)}</p><ul>${cards}</ul></section>`;
  }).join('');
  return `<section><h2>Browse all 50 templates</h2><p>All fifty template pages are live — five per category. Every template below is free in the builder today.</p>${groups}</section>`;
}
