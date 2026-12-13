// Evergreen guides: one module per guide in src/guides/<slug>.mjs, default-exporting
//   {
//     slug: 'how-to-solve-cryptic-clues',          // = file name = URL /guides/<slug>/
//     published: 'YYYY-MM-DD', updated: 'YYYY-MM-DD' (optional),
//     title: '...',                                // <= 60 characters (the build refuses longer)
//     description: '...',                          // <= 155 characters
//     h1: '...', lede: '...',                      // lede is plain text, one or two sentences
//     body(k) { return `<h2>...</h2><p>...</p>`; }, // HTML; k = kit below, for live examples
//     faq: [{ q: '...', a: '...' }],               // optional; answers must match the page text
//     sources: [{ name: '...', url: 'https://...' }], // optional; required for facts we didn't make
//     related: ['/cryptic-clue/', '/guides/other-slug/'], // 2-5 internal links
//     app: 'cryptic' | 'logicgrids' | 'spellbee',  // optional app card at the end
//   }
// A guide only goes live on or after its `published` date. Guides must be genuinely useful on
// their own and use our own puzzles as examples: no thin or mass-produced pages, and never
// another company's puzzle names, text or grids (a test fails the build if a page names them).
// Worked examples must be at least two days old: today's puzzle is live, and a visitor whose local
// date is still yesterday may be playing yesterday's on the home page (a test checks the answers).
// Pages link to a guide only once it is live: use guideLink(slug, text) from layout.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { appCard, esc, page } from './layout.mjs';
import { dayNumber, longDate, mediumDate } from './dates.mjs';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'guides');
const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith('.mjs')).sort() : [];
export const GUIDES = await Promise.all(files.map(async (f) => ({ file: f, ...(await import(pathToFileURL(path.join(DIR, f)).href)).default })));

/** Problems with a guide's fields (the build refuses to publish any). */
export function guideProblems(g) {
  const errs = [];
  for (const k of ['slug', 'published', 'title', 'description', 'h1', 'lede', 'body']) if (!g[k]) errs.push(`missing ${k}`);
  if (g.file && g.file !== `${g.slug}.mjs`) errs.push(`file ${g.file} does not match slug ${g.slug}`);
  if (g.slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(g.slug)) errs.push('slug must be lowercase words joined by hyphens');
  for (const k of ['published', 'updated']) if (g[k] && !/^\d{4}-\d{2}-\d{2}$/.test(g[k])) errs.push(`${k} must be YYYY-MM-DD`);
  if (typeof g.body !== 'function' && typeof g.body !== 'string') errs.push('body must be a string or a function');
  for (const s of g.sources || []) if (!/^https:\/\//.test(s.url || '')) errs.push(`source without https url: ${s.name}`);
  return errs;
}

/** The kit a guide's body(k) receives: our published puzzles and helpers. */
export const kit = (crowns, clues) => ({ crowns, clues, esc, dayNumber, longDate, mediumDate });

export function guidePage(g, k) {
  const p = `/guides/${g.slug}/`;
  const body = `<p class="muted small">Guide · ${esc(longDate(g.updated || g.published))}</p>
<h1>${esc(g.h1)}</h1>
<p class="lead">${esc(g.lede)}</p>
${typeof g.body === 'function' ? g.body(k) : g.body}
${(g.faq || []).length ? `<h2>Questions</h2>\n${g.faq.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('\n')}` : ''}
${(g.related || []).length ? `<h2>Keep going</h2><ul class="list">${g.related.map((r) => `<li><a href="${esc(r)}">${esc(RELATED[r] || r)}</a></li>`).join('')}</ul>` : ''}
${(g.sources || []).length ? `<p class="small muted">Sources: ${g.sources.map((s) => `<a href="${esc(s.url)}" rel="nofollow">${esc(s.name)}</a>`).join(' · ')}</p>` : ''}
${g.app ? appCard(g.app, `guide-${g.slug}`) : ''}`;
  const jsonld = { '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, datePublished: g.published, dateModified: g.updated || g.published, author: { '@type': 'Organization', name: 'Ideal Intelligence' } };
  return { path: p, title: g.title, description: g.description, published: g.updated || g.published, html: page({ path: p, title: g.title, description: g.description, nav: '/guides/', body, jsonld, apps: ['logicgrids', 'cryptic'].includes(g.app) ? [g.app] : undefined }) };
}

export function guidesHub(gs) {
  const title = 'Puzzle Guides: Crown Grids and Cryptic Clues';
  const description = 'Plain guides to solving crown logic grids and cryptic crossword clues, with worked examples from our own daily puzzles.';
  const item = (g) => `<li><a href="/guides/${g.slug}/">${esc(g.h1)}</a><br><span class="small muted">${esc(g.description)}</span></li>`;
  // Learning order: the routine first, then the parts it is made of; guides not listed go last.
  const ORDER = ['how-to-solve-cryptic-crossword-clues', 'cryptic-crossword-examples', 'cryptic-crossword-indicators', 'hidden-word-clues', 'double-definition-clues', 'charade-clues', 'anagram-indicators', 'container-indicators', 'homophone-indicators', 'cryptic-crossword-abbreviations'];
  const rank = (g) => (ORDER.includes(g.slug) ? ORDER.indexOf(g.slug) : ORDER.length);
  const crown = gs.filter((g) => g.app === 'logicgrids'), cryptic = gs.filter((g) => g.app !== 'logicgrids').sort((a, b) => rank(a) - rank(b));
  const body = `<h1>Puzzle guides</h1>
<p class="lead">How to solve our two daily puzzles, step by step, with real examples from past days.</p>
<h2>Crown grids (Star Battle rules)</h2>
<p>One crown in every row, column and coloured area, none touching. Start with the rules and a full solve, then learn the five techniques.</p>
<ul class="list">${crown.map(item).join('')}
<li><a href="/how-to-solve-crown-puzzles/">How to solve crown puzzles</a><br><span class="small muted">The five logic steps, each drawn on a real grid.</span></li></ul>
<p><a href="/crown/">Play today's crown grid</a></p>
${cryptic.length ? `<h2>Cryptic clues</h2>
<p>Every cryptic clue is a definition plus wordplay. Start with the four-step routine, then learn the indicator words and abbreviations that the wordplay is made of.</p>
<ul class="list">${cryptic.map(item).join('')}</ul>
<p><a href="/cryptic-clue/">Try today's cryptic clue</a></p>` : ''}`;
  return { path: '/guides/', title, description, html: page({ path: '/guides/', title, description, nav: '/guides/', body }) };
}

const RELATED = {
  '/': "Today's puzzles", '/crown/': "Today's crown grid", '/cryptic-clue/': "Today's cryptic clue",
  '/archive/': 'Every past puzzle', '/how-to-solve-crown-puzzles/': 'How to solve crown puzzles', '/guides/': 'All guides',
};
for (const g of GUIDES) RELATED[`/guides/${g.slug}/`] = g.h1;
