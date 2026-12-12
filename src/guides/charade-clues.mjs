// Guide: charade clues (keyword: "charade clues", US 10-100 a month, Keyword Planner 2026-12-12).
// Goes live 2026-12-14, when three of our charade clues of the day (12-05, 12-08, 12-10) are past.
// Worked examples are only clues at least two days old (today's is live, and a visitor whose local
// date is still yesterday may be playing yesterday's on the home page). The piece counts, the link
// words and the abbreviation table are computed from our own published clues (data/cryptic.json),
// so they grow by themselves. Conventions come from the sources below; the method is ours.
import { addDays } from '../dates.mjs';
import { guideLink } from '../layout.mjs';
import { charadeTiles } from '../tiles.mjs';

const KIND = { abbr: 'abbreviation', syn: 'synonym', lit: 'as written' };

export default {
  slug: 'charade-clues',
  published: '2026-12-14',
  title: 'Charade Clues: How Cryptic Crossword Charades Work',
  description: 'Charade clues build the answer from pieces in a row. How to find the split, the three kinds of piece, order words, and real clues to try first.',
  h1: 'Charade clues in cryptic crosswords',
  lede: 'Charade clues are the building-block clues of a cryptic crossword: the answer is made of small pieces placed one after another, like W + HEEL = WHEEL. Here is how to find where a charade splits, the three kinds of piece, and real clues from our archive to try first.',
  body(k) {
    const { esc } = k;
    const today = k.clues.length ? k.clues[k.clues.length - 1].date : '';
    const cutoff = today ? addDays(today, -2) : '';
    const past = k.clues.filter((c) => c.date <= cutoff && c.type === 'Charade');
    const pieces = past.flatMap((c) => c.pieces || []);
    const count = (kind) => pieces.filter((p) => p.base_kind === kind).length;
    const links = [...new Set(past.flatMap((c) => c.links || []))];
    const abbrs = [...new Map(pieces.filter((p) => p.base_kind === 'abbr').map((p) => [p.from.toLowerCase(), p.text])).entries()];
    const shown = past.slice(-6).reverse();

    const example = (c, i) => `<h3>${i + 1}. Clue #${k.dayNumber(c.date)}</h3>
<p class="clue">${esc(c.clue)} <span class="en">${esc(c.en)}</span></p>
<p class="small muted">From <a href="/cryptic-clue/${c.date}/">${esc(k.longDate(c.date))}</a>. Before you open it: which end is the definition, and how many pieces does the rest make?</p>
<details class="rung"><summary>Show the split and the answer</summary>
<p>Definition: “${esc(c.definition)}”, at the ${c.defPos === 'end' ? 'end' : 'start'}.${(c.links || []).length ? ` Link ${c.links.length > 1 ? 'words' : 'word'}: ${c.links.map((l) => `“${esc(l)}”`).join(', ')} (part of neither half).` : ''}</p>
<ul class="list">${(c.pieces || []).map((p) => `<li>“${esc(p.from)}” → ${esc(p.text)} <span class="muted">(${esc(KIND[p.base_kind] || p.base_kind)}, ${p.text.length} letter${p.text.length > 1 ? 's' : ''})</span></li>`).join('')}</ul>
${charadeTiles(c)}
<p>Letter check: ${(c.pieces || []).map((p) => p.text.length).join(' + ')} = ${c.a.length}, the number in brackets.</p>
<ol>${(c.steps || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
<p>Answer: <b>${esc(c.a)}</b> ${esc(c.en)}</p>
</details>`;

    const stats = pieces.length ? `<p>Across our ${past.length} past charade clues of the day, the ${pieces.length} pieces split like this: ${count('abbr')} abbreviations, ${count('syn')} synonyms and ${count('lit')} as written.</p>` : '';

    return `<h2>What a charade clue is</h2>
<p>Every cryptic clue has a plain definition at one end and wordplay in the rest. In a charade, the wordplay is a row of pieces. Each piece gives a few letters, and the letters joined in order spell the answer. There is often no indicator at all: the pieces simply sit next to each other, sometimes joined by a word like “and” or “with”.</p>
<p>That is why charades feel hard at first. There is no instruction word to grab, so you have to see where the clue breaks into pieces.</p>

<h2>The three kinds of piece</h2>
<table><tr><th>Kind</th><th>What it gives</th><th>From our clues</th></tr>
<tr><td><b>As written</b></td><td>The word itself, letter for letter.</td><td>“eat” → EAT</td></tr>
<tr><td><b>Synonym</b></td><td>Another word with the same meaning.</td><td>“cad” → HEEL, “forehead” → BROW</td></tr>
<tr><td><b>Abbreviation</b></td><td>One to three letters of crossword shorthand.</td><td>“wife” → W, “new” → N, “time” → T, “right” → R</td></tr>
</table>
${stats}

<h2>How to find the split</h2>
<ol class="list">
<li><b>Take off the definition.</b> Test the first word or two and the last word or two. The definition is a plain synonym for the answer.</li>
<li><b>Take out the link words.</b> Small words such as ${links.length ? links.slice(0, 8).map((l) => `“${esc(l)}”`).join(', ') : '“and”, “with”, “to”'} often join the two halves or the pieces and belong to neither.</li>
<li><b>Mark the short words.</b> A short word like “new” or “right” is very often one letter. Try the abbreviation before the synonym.</li>
<li><b>Give each piece a few letters.</b> Try as written, then a synonym, then an abbreviation, keeping the letter count in mind: the pieces must add up to the number in brackets.</li>
<li><b>Join and check.</b> Put the letters in clue order and read the result against the definition. If it isn't a word, change one piece at a time.</li>
</ol>

<h2>Try these first</h2>
<p>Each of these was a cryptic clue of the day on this site, checked letter by letter before it went up. Find the definition and the pieces, then open the answer to see the split drawn out: each piece in its own colour on top, the answer they make below.</p>
${shown.map(example).join('\n')}
${past.length > shown.length ? `<p>The newest ${shown.length} of ${past.length}. Every other charade is in the <a href="/archive/">archive</a>, grouped by clue type.</p>` : ''}

<h2>Words that set the order</h2>
<p>Most charades join the pieces in the order the clue gives them. Some clues name the order instead:</p>
<ul class="list">
<li><b>“After”, “following”, “behind”:</b> the piece named first goes second. “A after B” gives B then A.</li>
<li><b>“Before”, “leading”, “ahead of”:</b> the piece named first stays first.</li>
<li><b>“On” and “over”:</b> in a down answer, written top to bottom, “A on B” puts A above B, so A comes first. In an across answer “on” often means added after, so A comes second. When in doubt, try both orders against the definition.</li>
</ul>

${abbrs.length ? `<h2>Abbreviations our charades have used</h2>
<p>These are the shorthand pieces from our past charade clues, each one checked by the engine that writes our clues.</p>
<table><tr><th>In the clue</th><th>Letters</th></tr>
${abbrs.map(([w, t]) => `<tr><td>${esc(w)}</td><td>${esc(t)}</td></tr>`).join('\n')}
</table>
<p>For about a hundred more, grouped by topic, see the <a href="/guides/cryptic-crossword-abbreviations/">abbreviations guide</a>.</p>` : ''}

<h2>Charades inside other clues</h2>
<p>In harder puzzles one piece of a charade can carry wordplay of its own, such as a few letters rearranged or a word read backwards. The join works the same way: build each piece, then put the letters together. The <a href="/guides/cryptic-crossword-indicators/">indicators guide</a> lists the words that signal each of those.</p>

<h2>Keep practising</h2>
<p>Our <a href="/cryptic-clue/">cryptic clue of the day</a> names its clue type in the first hint, so you can check whether it is a charade before going further.${guideLink('cryptic-crossword-examples', 'charade examples') ? ` More ${guideLink('cryptic-crossword-examples', 'charade examples')} are marked up part by part, next to every other clue type.` : ''}</p>`;
  },
  faq: [
    { q: 'What is a charade clue?', a: 'A cryptic clue whose wordplay is a row of pieces. Each piece gives a few letters, and the letters joined in order spell the answer.' },
    { q: 'Do charade clues have an indicator?', a: 'Often not. The pieces simply sit next to each other, sometimes joined by a link word such as “and” or “with”.' },
    { q: 'How do I find the pieces?', a: 'Take off the definition and any link words, mark the short words that may be abbreviations, and give each piece a few letters until they add up to the number in brackets.' },
    { q: 'What does “after” mean in a charade?', a: 'It sets the order: “A after B” gives B then A. “Before” keeps the piece named first in front.' },
  ],
  sources: [
    { name: 'Wikipedia: Cryptic crossword', url: 'https://en.wikipedia.org/wiki/Cryptic_crossword' },
    { name: 'Wikipedia: Crossword abbreviations', url: 'https://en.wikipedia.org/wiki/Crossword_abbreviations' },
  ],
  related: ['/guides/cryptic-crossword-abbreviations/', '/guides/cryptic-crossword-indicators/', '/guides/how-to-solve-cryptic-crossword-clues/', '/cryptic-clue/', '/archive/'],
  app: 'cryptic',
};
