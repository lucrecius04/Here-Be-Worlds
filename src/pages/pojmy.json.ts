import type { APIRoute } from 'astro';
import { NOTE_SECTIONS } from '../../data/meta/notes';
import axesMeta from '../../data/meta/axes.json';
import { axisAnchor } from '../lib/notes-index';
import { uiT } from '../lib/i18n';
import { joinList } from '../lib/list-join';

/**
 * Lístky pojmů (audit Fable a Gemini, bod 9, 2026-12-17, majitel: na zkoušku): odkaz „Co je …?“ do Vysvětlivek
 * otevře na místě lístek s názvem a nejvýš dvěma větami hesla; celé heslo je o klik dál.
 * Klíč = kotva ve Vysvětlivkách. Jen česky (web je zatím česky).
 */
const two = (text: string | undefined) => (text ? text.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : '');

export const GET: APIRoute = () => {
  const out: Record<string, { t: string; x: string }> = {};
  for (const section of NOTE_SECTIONS) {
    const intro = section.intro?.cs ?? section.intro?.en;
    const names = section.blocks.flatMap((b) => (b.kind === 'terms' ? b.terms.map((term) => term.term.cs ?? term.term.en) : []));
    // oddíl bez úvodu (Charakter světa): výčet jeho hesel
    const text = intro ? two(intro) : names.length ? `Oddíl Vysvětlivek s hesly ${joinList(names, 'cs')}.` : '';
    if (text) out[section.id] = { t: section.title.cs ?? section.title.en, x: text };
    for (const block of section.blocks) {
      if (block.kind !== 'terms') continue;
      for (const term of block.terms) out[term.id] ??= { t: term.term.cs ?? term.term.en, x: two(term.help.cs ?? term.help.en) };
    }
  }
  for (const axis of axesMeta.axes) {
    const name = uiT(`map.name${axis.id.charAt(0).toUpperCase()}${axis.id.slice(1)}`, 'cs');
    out[axisAnchor(axis.id)] ??= { t: name, x: `${axis.left.cs} proti ${axis.right.cs}. ${two(axis.help.cs)}` };
  }
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
