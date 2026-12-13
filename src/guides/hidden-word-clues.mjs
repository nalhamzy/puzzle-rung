// Guide: hidden word clues. Keyword Planner (US, 2026-12-12) showed no data for the exact phrase
// "hidden word clues"; chosen on 2026-12-13 from a web search of who ranks (lesson posts and
// general how-to pages, none with a bank of checked practice clues) and because hidden words are
// the most common type in our own bank. Goes live 2026-12-15, when three of our hidden word clues
// (12-07, 12-11, 12-13) are at least two days old. Every number, list and example is computed from
// our published clues (data/cryptic.json), so the page grows by itself; nothing is written by hand
// per clue. Conventions come from the sources below; the scanning method is ours.
import { addDays } from '../dates.mjs';
import { guideLink } from '../layout.mjs';

const letters = (s) => s.toUpperCase().replace(/[^A-Z]/g, '');

/** Where the answer sits in the fodder: { start, end } in letters, or null. */
function locate(c) {
  const p = (c.pieces || [])[0];
  if (!p) return null;
  const start = letters(p.from).indexOf(c.a);
  return start < 0 ? null : { start, end: start + c.a.length, from: p.from, indicator: p.indicator };
}

/** The fodder with the hidden letters wrapped in <mark>, keeping the clue's own spacing. */
function marked(c, esc) {
  const at = locate(c);
  if (!at) return esc(c.a);
  let n = 0, out = '', open = false;
  for (const ch of at.from) {
    const isL = /[a-z]/i.test(ch);
    const inside = isL && n >= at.start && n < at.end;
    if (inside && !open) { out += '<mark>'; open = true; }
    if (isL && !inside && open) { out += '</mark>'; open = false; }
    out += esc(ch);
    if (isL) n++;
    if (n === at.end && open) { out += '</mark>'; open = false; }
  }
  return out + (open ? '</mark>' : '');
}

/** How many words of the fodder the answer touches. */
function wordsSpanned(c) {
  const at = locate(c);
  if (!at) return 0;
  let n = 0, count = 0;
  for (const w of at.from.split(/\s+/)) {
    const len = letters(w).length;
    if (len && n < at.end && n + len > at.start) count++;
    n += len;
  }
  return count;
}

export default {
  slug: 'hidden-word-clues',
  published: '2026-12-15',
  title: 'Hidden Word Clues: How to Spot Them in Cryptics',
  description: 'In a hidden word clue the answer is spelled out inside the clue. How to scan for it, the indicator words, and real clues from our archive to try first.',
  h1: 'Hidden word clues in cryptic crosswords',
  lede: 'In a hidden word clue the answer is already printed in the clue, running across the gap between two or more words. Here is how to scan for it letter by letter, the words that signal one, and real clues from our archive to try first.',
  body(k) {
    const { esc } = k;
    const today = k.clues.length ? k.clues[k.clues.length - 1].date : '';
    const cutoff = today ? addDays(today, -2) : '';
    const past = k.clues.filter((c) => c.date <= cutoff && c.type === 'Hidden word' && locate(c));
    if (!past.length) return '<p>Examples appear here once our first hidden word clue is two days old.</p>';
    const shown = past.slice(-6).reverse();
    const first = past[0], at = locate(first), run = letters(at.from), n = first.a.length;
    const windows = [];
    for (let i = 0; i + n <= run.length; i++) windows.push(run.slice(i, i + n));
    const tally = (xs) => [...xs.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
    const indicators = tally(past.map((c) => locate(c).indicator.toLowerCase()).filter(Boolean)).slice(0, 12);
    const spans = tally(past.map(wordsSpanned)).sort((a, b) => a[0] - b[0]);
    const lengths = tally(past.map((c) => c.a.length)).sort((a, b) => a[0] - b[0]);
    const defStart = past.filter((c) => c.defPos !== 'end').length;
    const plural = (x, one, many) => `${x} ${x === 1 ? one : many}`;

    const example = (c, i) => `<h3>${i + 1}. Clue #${k.dayNumber(c.date)}</h3>
<p class="clue">${esc(c.clue)} <span class="en">${esc(c.en)}</span></p>
<p class="small muted">From <a href="/cryptic-clue/${c.date}/">${esc(k.longDate(c.date))}</a>. Before you open it: which words hide the answer, and which end is the definition?</p>
<details class="rung"><summary>Show where it hides</summary>
<p>Definition: “${esc(c.definition)}”, at the ${c.defPos === 'end' ? 'end' : 'start'}. Indicator: “${esc(locate(c).indicator)}”.</p>
<p class="clue">${marked(c, esc)}</p>
<p>Letter check: ${c.a.length} marked letters across ${plural(wordsSpanned(c), 'word', 'words')}, the number in brackets.</p>
<ol>${(c.steps || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
<p>Answer: <b>${esc(c.a)}</b> ${esc(c.en)}</p>
</details>`;

    return `<h2>What a hidden word clue is</h2>
<p>Every cryptic clue has a plain definition at one end and wordplay in the rest. In a hidden word clue the wordplay is a run of words that already contains the answer, letter for letter. You ignore the spaces between the words and read the letters straight through. An indicator word tells you to look inside.</p>
<p>They are among the easiest cryptic clues once you know to look for them, and the hardest to see if you don't: the answer is staring at you, split across a gap.</p>

<h2>Scan the letters one window at a time</h2>
<p>Write the words next to the indicator as one string of capitals, then slide a window the length of the answer along it. Here is our clue #${k.dayNumber(first.date)}, “${esc(first.clue)}” ${esc(first.en)}: the words “${esc(at.from)}” give ${esc(run)}, and a window of ${n} letters can only sit in ${windows.length} places.</p>
<table><tr><th>Start</th><th>Window</th></tr>
${windows.map((w, i) => `<tr><td>${i + 1}</td><td>${i === at.start ? `<b>${esc(w)}</b>` : esc(w)}</td></tr>`).join('\n')}
</table>
<p>Only one of these is a word that matches the definition, “${esc(first.definition)}”. In a long clue the list gets longer, but each check takes a second, and the definition decides.</p>

<h2>Signs it is a hidden word</h2>
<ul class="list">
<li><b>An indicator about insides or parts:</b> Wikipedia lists “in part”, “partially”, “in”, “within”, “hides”, “conceals”, “some” and “held by”. These are the ones our clues have used most:</li>
</ul>
<table><tr><th>Indicator in our clues</th><th>Times used</th></tr>
${indicators.map(([w, x]) => `<tr><td>${esc(w)}</td><td>${x}</td></tr>`).join('\n')}
</table>
<ul class="list">
<li><b>A slightly odd phrase next to it.</b> Setters pick words for the letters they hide, so the phrase often reads a little stiffly.</li>
<li><b>A short answer.</b> Across our ${past.length} past hidden word clues, ${lengths.length === 1 ? `every answer has ${lengths[0][0]} letters` : `the answers run ${lengths.map(([len, x]) => `${len} letters in ${x}`).join(', ')}`}.</li>
<li><b>The answer crosses a gap.</b> ${spans.length === 1 ? `In every one of ours it spans ${plural(spans[0][0], 'word', 'words')}` : `In ours it spans ${spans.map(([w, x]) => `${plural(w, 'word', 'words')} in ${x}`).join(', ')}`}.</li>
</ul>
<p>${defStart === past.length || defStart === 0 ? `In all ${past.length} of ours the definition is at the ${defStart ? 'start' : 'end'}, but setters use both ends, so test both.` : `The definition sits at the start in ${defStart} of our ${past.length} and at the end in ${past.length - defStart}, so test both ends.`}</p>

<h2>Try these first</h2>
<p>Each of these was a cryptic clue of the day on this site, checked letter by letter before it went up. Find the words that hide the answer, then open it to see the letters marked.</p>
${shown.map(example).join('\n')}
${past.length > shown.length ? `<p>The newest ${shown.length} of ${past.length}. Every other hidden word clue is in the <a href="/archive/">archive</a>, grouped by clue type.</p>` : ''}

<h2>Variations to watch for</h2>
<ul class="list">
<li><b>The whole clue as the definition.</b> In a few clues the hidden word is also what the whole clue describes. Wikipedia's example hides a Norse god, ODIN, in “God incarnate, essentially!” (4).</li>
<li><b>Look-alikes.</b> “Some” or “in” can also mean a container or a plain word. If no window works, try another clue type: see the <a href="/guides/cryptic-crossword-indicators/">indicators guide</a>.</li>
</ul>

<h2>Keep practising</h2>
<p>Our <a href="/cryptic-clue/">cryptic clue of the day</a> names its clue type in the first hint, so you can check whether it is a hidden word before going further.${guideLink('cryptic-crossword-examples', 'every clue type') ? ` For the other kinds, see examples of ${guideLink('cryptic-crossword-examples', 'every clue type')}, marked up part by part.` : ''}</p>`;
  },
  faq: [
    { q: 'What is a hidden word clue?', a: 'A cryptic clue whose answer is spelled out inside the clue, across the gap between words. An indicator word tells you to look inside.' },
    { q: 'How do I find a hidden word?', a: 'Write the words next to the indicator as one string of capitals and slide a window the length of the answer along it. Check each window against the definition.' },
    { q: 'What words signal a hidden word?', a: 'Words about insides or parts, such as “in part”, “partially”, “within”, “some” or “held by”. The table on this page lists the ones our clues have used.' },
  ],
  sources: [
    { name: 'Wikipedia: Cryptic crossword', url: 'https://en.wikipedia.org/wiki/Cryptic_crossword' },
  ],
  related: ['/guides/cryptic-crossword-indicators/', '/guides/how-to-solve-cryptic-crossword-clues/', '/guides/cryptic-crossword-examples/', '/cryptic-clue/', '/archive/'],
  app: 'cryptic',
};
