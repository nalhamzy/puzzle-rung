// Guide: cryptic crossword examples (keywords: "cryptic crossword examples" US 100-1K, "cryptic clue
// examples" 10-100; Keyword Planner 2026-12-12). A growing gallery: every past clue of the day at
// least two days old (today's is live, and a visitor whose local date is still yesterday may be
// playing yesterday's on the home page), grouped by type, newest six per type, each with its parts
// marked from the clue's checked annotation (data/cryptic.json). Nothing here is written by hand
// per clue, so new days and new types join by themselves.
import { addDays } from '../dates.mjs';
import { guideLink } from '../layout.mjs';

const ORDER = ['Hidden word', 'Initial letters', 'Charade', 'Double definition', 'Anagram', 'Alternate letters', 'Container', 'Homophone', 'Deletion'];
const ABOUT = {
  'Hidden word': 'The answer is written inside the clue, across the gap between words.',
  'Initial letters': 'The first letters of a run of words spell the answer.',
  Charade: 'Small pieces, one after another, build the answer.',
  'Double definition': 'Two plain meanings of the same word, and no wordplay.',
  Anagram: 'A run of letters in the clue, rearranged.',
  'Alternate letters': 'Every other letter of a word or phrase.',
  Container: 'One piece goes inside another.',
  Homophone: 'The answer sounds like another word.',
  Deletion: 'A word with a letter taken away.',
};
const HOW = {
  hidden: 'hidden inside', initials: 'first letters', anagram: 'rearranged', homophone: 'sounds like',
  alternate_odd: 'odd letters', alternate_even: 'even letters', reversal: 'read backwards',
  curtail: 'last letter off', behead: 'first letter off',
};
const KIND = { abbr: 'abbreviation', syn: 'synonym', lit: 'as written' };
// The guide that goes deeper on a type (linked only once it is live).
const DEEPER = { 'Hidden word': ['hidden-word-clues', 'how hidden word clues work'], 'Double definition': ['double-definition-clues', 'how double definition clues work'], Charade: ['charade-clues', 'how charade clues work'], Anagram: ['anagram-indicators', 'anagram indicators'], Container: ['container-indicators', 'container indicators'], Homophone: ['homophone-indicators', 'homophone indicators'] };
const slug = (t) => t.toLowerCase().replace(/[^a-z]+/g, '-');

/** The clue with its parts marked: definition underlined, indicators bold, pieces highlighted. */
function annotate(c, esc) {
  const text = c.clue, low = text.toLowerCase(), marks = [];
  const free = (a, b) => marks.every((m) => b <= m.a || a >= m.b);
  const add = (phrase, kind, where) => {
    if (!phrase) return;
    const p = phrase.toLowerCase();
    let i = where === 'end' ? low.lastIndexOf(p) : low.indexOf(p);
    while (i >= 0) {
      const ok = (i === 0 || !/[a-z]/i.test(text[i - 1])) && (i + p.length === text.length || !/[a-z]/i.test(text[i + p.length]));
      if (ok && free(i, i + p.length)) { marks.push({ a: i, b: i + p.length, kind }); return; }
      i = where === 'end' ? low.lastIndexOf(p, i - 1) : low.indexOf(p, i + 1);
    }
  };
  if (c.type === 'Double definition' && (c.defs || []).length === 2) { add(c.defs[0], 'def', 'start'); add(c.defs[1], 'def', 'end'); } else add(c.definition, 'def', c.defPos === 'end' ? 'end' : 'start');
  for (const p of c.pieces || []) add(p.indicator, 'ind');
  add(c.containerIndicator, 'ind');
  for (const p of c.pieces || []) add(p.from, 'part');
  for (const l of c.links || []) add(l, 'link');
  marks.sort((x, y) => x.a - y.a);
  const tag = { def: 'u', ind: 'strong', part: 'mark', link: 'i' };
  let out = '', at = 0;
  for (const m of marks) { out += esc(text.slice(at, m.a)) + `<${tag[m.kind]}>${esc(text.slice(m.a, m.b))}</${tag[m.kind]}>`; at = m.b; }
  return out + esc(text.slice(at));
}

export default {
  slug: 'cryptic-crossword-examples',
  published: '2026-12-13',
  title: 'Cryptic Crossword Examples: Real Clues, Answers Explained',
  description: 'Cryptic crossword examples by clue type, each with its definition, indicator and wordplay marked and the answer explained. Try each one first.',
  h1: 'Cryptic crossword examples, explained',
  lede: 'These cryptic crossword examples are real clues from our daily archive, grouped by clue type. Try each one cold, then open it to see the definition, the indicator and every piece of wordplay marked in the clue, with the answer explained step by step.',
  body(k) {
    const { esc } = k;
    const today = k.clues.length ? k.clues[k.clues.length - 1].date : '';
    const cutoff = today ? addDays(today, -2) : '';
    const past = k.clues.filter((c) => c.date <= cutoff);
    const rank = (t) => (ORDER.includes(t) ? ORDER.indexOf(t) : ORDER.length);
    const types = [...new Set(past.map((c) => c.type))].sort((a, b) => rank(a) - rank(b));
    const parts = (c) => (c.pieces || []).map((p) => {
      const how = HOW[p.transform] || KIND[p.base_kind] || '';
      return `<li>“${esc(p.from)}” → ${esc(p.text)}${how ? ` <span class="muted">(${esc(how)}${p.indicator ? `, signalled by “${esc(p.indicator)}”` : ''})</span>` : ''}</li>`;
    }).join('');
    const one = (c) => `<p class="clue">${esc(c.clue)} <span class="en">${esc(c.en)}</span></p>
<p class="small muted">Clue #${k.dayNumber(c.date)}, <a href="/cryptic-clue/${c.date}/">${esc(k.longDate(c.date))}</a></p>
<details class="rung"><summary>Show the parts and the answer</summary>
<p class="clue">${annotate(c, esc)} <span class="en">${esc(c.en)}</span></p>
${(c.pieces || []).length ? `<ul class="list">${parts(c)}</ul>` : `<p>Two definitions: “${esc((c.defs || [])[0] || '')}” and “${esc((c.defs || [])[1] || '')}”.</p>`}
<ol>${(c.steps || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
<p>Answer: <b>${esc(c.a)}</b> ${esc(c.en)}</p>
</details>`;
    const sections = types.map((t) => {
      const all = past.filter((c) => c.type === t);
      const shown = all.slice(-6).reverse();
      return `<h2 id="${slug(t)}">${esc(t)} examples</h2>
<p>${esc(ABOUT[t] || '')}${DEEPER[t] && guideLink(...DEEPER[t]) ? ` More: ${guideLink(...DEEPER[t])}.` : ''}${all.length > shown.length ? ` The newest ${shown.length} of ${all.length}; the rest are in the <a href="/archive/">archive</a>, grouped by type.` : ''}</p>
${shown.map(one).join('\n')}`;
    }).join('\n');

    return `<h2>How to read the examples</h2>
<p>Every cryptic clue is two clues in one: a plain definition at one end, and wordplay that builds the same answer. When you open an example, the clue is shown again with its parts marked:</p>
<ul class="list">
<li><u>Underlined</u>: the definition.</li>
<li><strong>Bold</strong>: the indicator, the word that says what to do.</li>
<li><mark>Highlighted</mark>: the words the wordplay works on.</li>
<li><i>Italic</i>: a link word that joins the two halves and belongs to neither.</li>
</ul>
<p>Every clue here was checked letter by letter by the engine that writes the clues for our Cryptic Daily app, and every one was a clue of the day on this site. New examples join this page by themselves two days after their clue's day.</p>
<p class="small muted">Jump to: ${types.map((t) => `<a href="#${slug(t)}">${esc(t)}</a>`).join(' · ')}</p>
${sections}

<h2>What the examples teach</h2>
<ul class="list">
<li><b>Look for the definition at the ends.</b> In every example above it is the first or the last few words, never the middle.</li>
<li><b>No indicator is a clue in itself.</b> Charades and double definitions often have none: the pieces simply sit in a row, or the two halves are both definitions.</li>
<li><b>Small words do big jobs.</b> “Wife”, “new”, “time” and “right” each stand for one letter. The <a href="/guides/cryptic-crossword-abbreviations/">abbreviations guide</a> lists the common ones.</li>
<li><b>Ignore the story.</b> The sentence the clue makes is there to mislead. Read it as a list of instructions instead.</li>
</ul>
<p>For the method behind these, read <a href="/guides/how-to-solve-cryptic-crossword-clues/">how to solve cryptic crossword clues</a>, and for the words that signal each type, <a href="/guides/cryptic-crossword-indicators/">cryptic crossword indicators</a>. A new clue goes up every day: <a href="/cryptic-clue/">try today's</a>.</p>`;
  },
  faq: [
    { q: 'What is an example of a cryptic clue?', a: 'Each example on this page is one. In every clue, a plain definition sits at one end and wordplay that builds the same answer fills the rest.' },
    { q: 'Where is the definition in a cryptic clue?', a: 'Usually at one end. In every example on this page it is the first or the last few words, never the middle.' },
    { q: 'Do all cryptic clues have an indicator?', a: 'No. Charades and double definitions often have none: the pieces simply sit in a row, or the two halves are both definitions.' },
    { q: 'Are these examples ever repeated?', a: 'No. Each one was a different clue of the day, and new examples join this page two days after their clue\'s day.' },
  ],
  sources: [
    { name: 'Wikipedia: Cryptic crossword', url: 'https://en.wikipedia.org/wiki/Cryptic_crossword' },
  ],
  related: ['/guides/how-to-solve-cryptic-crossword-clues/', '/guides/cryptic-crossword-indicators/', '/guides/cryptic-crossword-abbreviations/', '/archive/', '/cryptic-clue/'],
  app: 'cryptic',
};
