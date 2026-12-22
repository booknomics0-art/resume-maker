// Template hub index data — single source of truth for the /resume-templates
// hub card index, shared by the React hub (SeoLanding.tsx) and the static
// prerender (scripts/prerender-seo.mjs, via esbuild).
//
// Pilot scope: only PILOT_TEMPLATE_IDS have live pages yet. The other 40
// cards render as "Page coming soon" with NO link — never a dead link.
// When the full launch lands, extend PILOT_TEMPLATE_IDS to all 50 ids.

import { CATEGORY_META, CATEGORY_ORDER, LAYOUT_META, TEMPLATES } from './templates';

export const PILOT_TEMPLATE_IDS: string[] = [
  'ats-sterling',
  'it-sidebar',
  'data-bars',
  'corp-boardroom',
  'sales-panelband',
  'care-sidebar',
  'edu-chalk',
  'creative-spine',
  'lead-serif',
  'fresher-portrait',
];

export const PILOT_TEMPLATE_SET = new Set(PILOT_TEMPLATE_IDS);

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
      live: PILOT_TEMPLATE_SET.has(t.id),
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
      const status = c.live ? '' : ' <span class="hub-soon">Page coming soon</span>';
      return `<li>${link} — ${escapeHtml(c.familyLabel)} · ${escapeHtml(c.paletteName)}${status}<br><span>${escapeHtml(c.tagline)}</span></li>`;
    }).join('');
    return `<section id="${g.id}"><h3>${escapeHtml(g.label)}</h3><p>${escapeHtml(g.blurb)}</p><ul>${cards}</ul></section>`;
  }).join('');
  return `<section><h2>Browse all 50 templates</h2><p>Ten template pages are live now — one per category. The remaining forty pages are coming soon; every template below is free in the builder today.</p>${groups}</section>`;
}
