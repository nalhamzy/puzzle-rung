// Guide: container indicators (keyword: "container indicators", US 10-100 a month, Keyword Planner
// 2026-12-12). Goes live 2027-01-29, when our first container clue of the day (2027-01-27) is two
// days old. Examples are only clues at least two days old (today's is live, and a visitor whose local
// date is still yesterday may be playing yesterday's on the home page); later container clues join by
// themselves. Indicator words come from the sources below; the inside/outside split, the gap method
// and the diagrams (drawn from each clue's checked pieces) are ours.
import { addDays } from '../dates.mjs';
import { guideLink } from '../layout.mjs';
import { containerSplit, containerTiles } from '../tiles.mjs';

const INSIDE = 'in, inside, within, into, entering, getting into, set in, held by, kept by, caught by, gripped by, amid, amidst, among, occupying';
const OUTSIDE = 'around, about, outside, holding, hold, keeping, clutching, gripping, hugging, embracing, grabbing, swallowing, eating, devouring, possessing, containing, acquiring, boxing, surrounding';

export default {
  slug: 'container-indicators',
  published: '2027-01-29',
  title: 'Container Indicators: Cryptic Crossword Words and Examples',
  description: 'Container indicators in cryptic crosswords, split into inside words and outside words, a gap-by-gap way to place the piece, and real clues worked through.',
  h1: 'Container indicators in cryptic crosswords',
  lede: 'Container indicators are the words that tell you to put one piece of a cryptic clue inside another. The trick is knowing which piece goes inside: the indicators split cleanly into inside words and outside words. Here are both lists, a gap-by-gap way to place the piece, and real clues from our archive to try first.',
  body(k) {
    const { esc } = k;
    const today = k.clues.length ? k.clues[k.clues.length - 1].date : '';
    const cutoff = today ? addDays(today, -2) : '';
    const past = k.clues.filter((c) => c.date <= cutoff && c.type === 'Container' && containerSplit(c)).slice(-4).reverse();
    const gaps = (c) => {
      const { outer, inner } = containerSplit(c);
      const rows = [];
      for (let at = 1; at < outer.text.length; at++) {
        const w = outer.text.slice(0, at) + inner.text + outer.text.slice(at);
        rows.push(`<li>${esc(outer.text.slice(0, at))}<b>(${esc(inner.text)})</b>${esc(outer.text.slice(at))}${w === c.a ? ' <span class="muted">← a word that fits the definition</span>' : ''}</li>`);
      }
      return rows.join('');
    };
    const example = (c) => {
      const sp = containerSplit(c);
      return `<p class="clue">${esc(c.clue)} <span class="en">${esc(c.en)}</span></p>
<p class="small muted">Our clue #${k.dayNumber(c.date)}, <a href="/cryptic-clue/${c.date}/">${esc(k.longDate(c.date))}</a>. Before you open it: is “${esc(c.containerIndicator)}” an inside word or an outside word?</p>
<details class="rung"><summary>Show the parts and the answer</summary>
<p>Definition: “${esc(c.definition)}”, at the ${c.defPos === 'end' ? 'end' : 'start'}. Indicator: “${esc(c.containerIndicator)}”.</p>
<ul class="list">${[sp.outer, sp.inner].map((p, i) => `<li>${i ? 'Inside' : 'Outside'}: “${esc(p.from)}” → ${esc(p.text)}${p.base_kind === 'abbr' ? ' <span class="muted">(abbreviation)</span>' : p.base_kind === 'syn' ? ' <span class="muted">(synonym)</span>' : ''}</li>`).join('')}</ul>
${containerTiles(c)}
<p>Every gap ${esc(sp.inner.text)} could go into:</p>
<ul class="list">${gaps(c)}</ul>
<ol>${(c.steps || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
<p>Answer: <b>${esc(c.a)}</b> ${esc(c.en)}</p>
</details>`;
    };

    return `<h2>How a container clue works</h2>
<p>Like every cryptic clue, a container clue has a plain definition at one end. The wordplay gives you two pieces, and the indicator tells you to put one inside the other. The outside piece is split open at some point and the inside piece fills the gap. Both pieces can be words as written, synonyms or abbreviations, and the inside piece is often a single letter.</p>
<p>Some guides call them insertion clues instead. The two names describe the same clue from either side: one piece contains, the other is inserted.</p>

<h2>Inside words and outside words</h2>
<p>Every container indicator tells you which piece goes where. Read it as a verb and ask what it does to the piece next to it.</p>
<table><tr><th>Kind</th><th>What it means</th><th>Indicators</th></tr>
<tr><td><b>Inside words</b></td><td>The piece named with it goes inside. “A in B”: A goes inside B.</td><td>${esc(INSIDE)}</td></tr>
<tr><td><b>Outside words</b></td><td>The piece named with it goes around. “A around B”: B goes inside A.</td><td>${esc(OUTSIDE)}</td></tr>
</table>
<p class="small">So “A in B” and “B around A” build the same answer. The indicator tells you the direction; you never have to guess it.</p>
${past.length ? `<h2>Worked examples from our clues</h2>
<p>Each of these was a cryptic clue of the day on this site, checked letter by letter before it went up. In each diagram the outside piece is one colour and the inside piece another; the answer below shows where the inside piece landed.</p>
${past.map(example).join('\n')}` : ''}

<h2>Where does the inside piece go?</h2>
<p>The indicator says which piece goes inside, but not where. A word of n letters has n − 1 gaps, so a four-letter word has three places to try. Write the outside word out, try the inside piece in each gap, and stop at the one that makes a word that fits the definition. With a single-letter inside piece this takes seconds, and it is often quicker than thinking of the answer from the definition alone.</p>

<h2>Container or hidden word?</h2>
<p>“In”, “held by” and “within” can also signal a hidden word, where the answer is written straight across the words of the clue. Test it this way: if the answer can be read letter for letter across the clue's words, it is a hidden word; if you have to build a piece first (a synonym or an abbreviation) and put it inside another, it is a container.</p>

<h2>Words that do double duty</h2>
<ul class="list">
<li><b>“About”</b> can be an outside word, can mean read backwards, or can stand for the letters C, CA or RE.</li>
<li><b>“Around”</b> can be an outside word or mean read backwards.</li>
<li><b>“In”</b> can be an inside word, a hidden-word indicator, or simply the letters IN as one piece.</li>
<li><b>“Eating”</b>, <b>“holding”</b> and the like can also just be part of the story. Check that the two pieces really fit together.</li>
</ul>
<p>The <a href="/guides/cryptic-crossword-indicators/">indicators guide</a> covers the words that signal every other clue type, and the <a href="/guides/cryptic-crossword-abbreviations/">abbreviations guide</a> lists the one-letter pieces that so often go inside.</p>

<h2>Keep practising</h2>
<p>Our <a href="/cryptic-clue/">cryptic clue of the day</a> names its clue type in the first hint, so you can check whether it is a container before going further.${guideLink('charade-clues', 'charade clues') ? ` Containers are close cousins of ${guideLink('charade-clues', 'charade clues')}, where the pieces sit side by side instead.` : ''}</p>`;
  },
  faq: [
    { q: 'What is a container indicator?', a: 'A word in a cryptic clue that tells you to put one piece inside another, such as in, inside, around, holding or clutching.' },
    { q: 'How do I know which piece goes inside?', a: 'Inside words such as in, within or entering put the piece named with them inside. Outside words such as around, holding or clutching put the piece named with them around the other.' },
    { q: 'Where does the inside piece go?', a: 'Anywhere between two letters of the outside piece. Try each gap in turn and stop at the one that makes a word that fits the definition.' },
    { q: 'Is a container the same as an insertion?', a: 'Yes. The two names describe the same clue from either side: one piece contains, the other is inserted.' },
  ],
  sources: [
    { name: 'Wikipedia: Cryptic crossword', url: 'https://en.wikipedia.org/wiki/Cryptic_crossword' },
    { name: 'Dummies: Spotting indicator words in cryptic crosswords', url: 'https://www.dummies.com/article/home-auto-hobbies/games/puzzles/crosswords/spotting-indicator-words-when-solving-cryptic-crosswords-175680/' },
  ],
  related: ['/guides/cryptic-crossword-indicators/', '/guides/charade-clues/', '/guides/cryptic-crossword-abbreviations/', '/cryptic-clue/', '/archive/'],
  app: 'cryptic',
};
