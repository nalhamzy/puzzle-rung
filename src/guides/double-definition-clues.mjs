// Guide: double definition clues. Keyword Planner (US, 2026-12-12) showed no data for the exact
// phrase "double definition clues"; chosen on 2026-12-13 from a web search of who ranks (lesson
// posts and magazine columns with a handful of examples, none with checked practice clues) and
// because double definitions are a regular type in our own bank. Goes live 2026-12-23, when four
// of our double definition clues (12-06, 12-12, 12-19, 12-21) are at least two days old. Every
// number, list and example is computed from our published clues (data/cryptic.json); nothing is
// written by hand per clue. Conventions come from the sources below; the split table is ours.
import { addDays } from '../dates.mjs';
import { guideLink } from '../layout.mjs';

const norm = (s) => s.toLowerCase().replace(/[^a-z' -]/g, '').replace(/\s+/g, ' ').trim();

/** Every way to cut the clue in two, with and without a link word in the gap. */
function splits(c) {
  const words = c.clue.split(/\s+/);
  const links = new Set((c.links || []).map(norm));
  const [d1, d2] = (c.defs || []).map(norm);
  const out = [];
  for (let i = 1; i < words.length; i++) {
    const left = words.slice(0, i).join(' '), right = words.slice(i).join(' ');
    out.push({ left, link: '', right, ok: norm(left) === d1 && norm(right) === d2 });
    if (links.has(norm(words[i])) && i + 1 < words.length) {
      const r2 = words.slice(i + 1).join(' ');
      out.push({ left, link: words[i], right: r2, ok: norm(left) === d1 && norm(r2) === d2 });
    }
  }
  return out;
}

export default {
  slug: 'double-definition-clues',
  published: '2026-12-23',
  title: 'Double Definition Clues: How They Work in Cryptics',
  description: 'A double definition clue is two meanings of one word, side by side. How to find the split, the link words, and real clues from our archive to try first.',
  h1: 'Double definition clues in cryptic crosswords',
  lede: 'A double definition clue has no wordplay at all: it gives two different meanings of the same word, side by side. They are often the shortest clues in a puzzle. Here is how to find where one meaning ends and the other begins, and real clues from our archive to try first.',
  body(k) {
    const { esc } = k;
    const today = k.clues.length ? k.clues[k.clues.length - 1].date : '';
    const cutoff = today ? addDays(today, -2) : '';
    const past = k.clues.filter((c) => c.date <= cutoff && c.type === 'Double definition' && (c.defs || []).length === 2);
    if (!past.length) return '<p>Examples appear here once our first double definition clue is two days old.</p>';
    const shown = past.slice(-6).reverse();
    const first = past[0], cuts = splits(first);
    const tally = (xs) => [...xs.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
    const linkTally = tally(past.flatMap((c) => (c.links || []).map((l) => l.toLowerCase())));
    const noLink = past.filter((c) => !(c.links || []).length).length;
    const sizes = tally(past.map((c) => c.clue.split(/\s+/).length)).sort((a, b) => a[0] - b[0]);
    const plural = (x, one, many) => `${x} ${x === 1 ? one : many}`;

    const example = (c, i) => `<h3>${i + 1}. Clue #${k.dayNumber(c.date)}</h3>
<p class="clue">${esc(c.clue)} <span class="en">${esc(c.en)}</span></p>
<p class="small muted">From <a href="/cryptic-clue/${c.date}/">${esc(k.longDate(c.date))}</a>. Before you open it: where does the clue split, and what one word fits both halves?</p>
<details class="rung"><summary>Show the two meanings and the answer</summary>
<p>First meaning: <u>${esc(c.defs[0])}</u>. Second meaning: <u>${esc(c.defs[1])}</u>.${(c.links || []).length ? ` Link word: “${esc(c.links.join(' '))}” (part of neither).` : ' No link word.'}</p>
<ol>${(c.steps || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
<p>Answer: <b>${esc(c.a)}</b> ${esc(c.en)}</p>
</details>`;

    return `<h2>What a double definition clue is</h2>
<p>Most cryptic clues are a definition plus wordplay. A double definition is two definitions and nothing else: each half of the clue means the answer, in a different sense. Wikipedia's example is “Not seeing window covering” (5): BLIND means “not seeing”, and a BLIND is a window covering.</p>
<p>There is no indicator word to spot. What gives it away is a short clue whose surface reads oddly, and two halves that each look like a plain definition.</p>

<h2>Find the split</h2>
<p>Cut the clue at every gap between words and ask whether both halves could be the same word. Here is our clue #${k.dayNumber(first.date)}, “${esc(first.clue)}” ${esc(first.en)}, cut every possible way:</p>
<table><tr><th>First half</th><th>Link</th><th>Second half</th></tr>
${cuts.map((x) => `<tr><td>${x.ok ? `<b>${esc(x.left)}</b>` : esc(x.left)}</td><td>${esc(x.link)}</td><td>${x.ok ? `<b>${esc(x.right)}</b>` : esc(x.right)}</td></tr>`).join('\n')}
</table>
<p>Only ${cuts.filter((x) => x.ok).length === 1 ? 'one cut' : 'the bold cut'} gives two halves that are each a complete definition. A clue of ${plural(first.clue.split(/\s+/).length, 'word', 'words')} can only be cut ${cuts.length} ways, so this is quick.</p>

<h2>The words in between</h2>
<p>Many double definitions put a short link word between the meanings.${linkTally.length ? ` In our ${past.length} past ones the link words were ${linkTally.map(([w, x]) => `“${esc(w)}” (${x})`).join(', ')}, and ${noLink} had none.` : ''} Read the link as a joining word, not as part of either meaning.</p>
<h2>How long they are</h2>
<p>Double definitions tend to be short, because each half is just a definition. Ours have ${sizes.map(([w, x]) => `${plural(w, 'word', 'words')} (${x})`).join(', ')}. A clue of two to four words with no obvious indicator is worth testing as a double definition first.</p>

<h2>Try these first</h2>
<p>Each of these was a cryptic clue of the day on this site, checked before it went up, and both meanings were checked separately. Find the split, think of one word for both halves, then open it.</p>
${shown.map(example).join('\n')}
${past.length > shown.length ? `<p>The newest ${shown.length} of ${past.length}. Every other double definition is in the <a href="/archive/">archive</a>, grouped by clue type.</p>` : ''}

<h2>Tips</h2>
<ul class="list">
<li><b>Try the less common meaning.</b> One half usually uses the word in its everyday sense and the other in a sense you would not think of first.</li>
<li><b>Change the part of speech.</b> A word that looks like a noun in one half may be a verb in the other.</li>
<li><b>Use the crossing letters.</b> With no wordplay to build from, a letter or two from other answers helps more here than anywhere.</li>
<li><b>Not the same as a cryptic definition.</b> A cryptic definition is one misleading description of the whole answer, such as Wikipedia's “Flower of London?” for THAMES. A double definition has two plain halves.</li>
</ul>

<h2>Keep practising</h2>
<p>Our <a href="/cryptic-clue/">cryptic clue of the day</a> names its clue type in the first hint, so you can check whether it is a double definition before going further.${guideLink('cryptic-crossword-examples', 'every clue type') ? ` For the other kinds, see examples of ${guideLink('cryptic-crossword-examples', 'every clue type')}, marked up part by part.` : ''}${guideLink('hidden-word-clues', 'hidden word clues') ? ` Short clues are also often ${guideLink('hidden-word-clues', 'hidden word clues')}.` : ''}</p>`;
  },
  faq: [
    { q: 'What is a double definition clue?', a: 'A cryptic clue with two definitions and no wordplay. Each half of the clue means the answer, in a different sense.' },
    { q: 'Do double definitions have indicators?', a: 'No. There is nothing to signal them except a short clue whose halves each look like a plain definition, sometimes joined by a link word such as “for” or “and”.' },
    { q: 'How do I find the split?', a: 'Cut the clue at each gap between words and ask whether both halves could mean the same word. Short clues have only a few cuts to try.' },
  ],
  sources: [
    { name: 'Wikipedia: Cryptic crossword', url: 'https://en.wikipedia.org/wiki/Cryptic_crossword' },
  ],
  related: ['/guides/cryptic-crossword-indicators/', '/guides/how-to-solve-cryptic-crossword-clues/', '/guides/cryptic-crossword-examples/', '/cryptic-clue/', '/archive/'],
  app: 'cryptic',
};
