// Guide: anagram indicators (keyword: "anagram indicators", US 100-1K a month, Keyword Planner
// 2026-12-12). Goes live on 2026-12-17, the first day our first anagram clue of the day (2026-12-15)
// is two days old, so the page can work through our own anagram clues. Examples are only clues at
// least two days old (today's is live; a visitor whose local date is still yesterday may be playing
// yesterday's on the home page). Conventions come from the sources below; the word families and the
// solving method are ours.
import { addDays } from '../dates.mjs';
import { guideLink } from '../layout.mjs';

const FAMILIES = [
  ['Change and making', 'Something is rebuilt or made from the letters.', 'reworked, redesigned, rebuilt, reformed, rearranged, altered, converted, edited, designed, invented, engineered, built, made, worked out, developed'],
  ['Damage', 'The letters get broken up.', 'broken, damaged, ruined, smashed, shredded, wrecked, spoiled, battered, destroyed'],
  ['Disorder', 'The letters end up in a mess.', 'mixed, mixed up, confused, scrambled, jumbled, tangled, upset, messy, in a mess, out of sorts, all over the place'],
  ['Movement', 'The letters move about.', 'dancing, playing, moving, running, wandering, flying, stirring, shaking, twisting'],
  ['Oddness and error', 'Something about the letters is wrong or strange.', 'odd, strange, unusual, exotic, wild, crazy, insane, mad, wrong, wrongly, badly, poorly, false, askew'],
  ['Kitchen and drink', 'The letters are cooked or drunk.', 'cooked, baked, stewed, beaten, whipped, drunk'],
  ['Newness', 'The letters are made new.', 'new, novel, fresh, newly'],
];

/** Letters of a word or phrase, sorted, for the letter check. */
const sorted = (s) => [...s.toUpperCase().replace(/[^A-Z]/g, '')].sort().join(' ');

export default {
  slug: 'anagram-indicators',
  published: '2026-12-17',
  title: 'Anagram Indicators: Cryptic Crossword Word List and Tips',
  description: 'Anagram indicators in cryptic crosswords, grouped into seven families, plus how to find the letters to rearrange and solve them fast. With worked clues.',
  h1: 'Anagram indicators in cryptic crosswords',
  lede: 'Anagram indicators are the words that tell you to rearrange a run of letters in a cryptic clue. Learn the seven families they come from, how to find the exact letters they work on, and a quick way to unscramble them, with real clues worked through.',
  body(k) {
    const { esc } = k;
    const today = k.clues.length ? k.clues[k.clues.length - 1].date : '';
    const cutoff = today ? addDays(today, -2) : '';
    const past = k.clues.filter((c) => c.date <= cutoff && c.type === 'Anagram').slice(-3).reverse();
    const examples = past.map((c) => {
      const ana = (c.pieces || []).find((p) => p.transform === 'anagram');
      return `<p class="clue">${esc(c.clue)} <span class="en">${esc(c.en)}</span></p>
<p class="small muted">Our clue #${k.dayNumber(c.date)}, <a href="/cryptic-clue/${c.date}/">${esc(k.longDate(c.date))}</a>. Find the indicator and the fodder first.</p>
<details class="rung"><summary>Show the parts and the answer</summary>
${ana ? `<p>Definition: “${esc(c.definition)}”. Indicator: “${esc(ana.indicator)}”. Fodder: “${esc(ana.from)}”.</p>
<p>Letter check: ${esc(sorted(ana.from))} = ${esc(sorted(c.a))}.</p>` : ''}
<ol>${(c.steps || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
<p>Answer: <b>${esc(c.a)}</b> ${esc(c.en)}</p>
</details>`;
    }).join('\n');

    return `<h2>The three parts of an anagram clue</h2>
<ol class="list">
<li><b>The definition</b>, a plain synonym for the answer, at the start or the end of the clue.</li>
<li><b>The fodder</b>, the letters you rearrange. They are written in the clue itself, and they add up to exactly the length of the answer.</li>
<li><b>The indicator</b>, a word that says “rearrange”. It sits right before or right after the fodder.</li>
</ol>
<p>Everything else is a link word or padding for the surface reading. Because the fodder must be in the clue, an anagram is the one clue type you can check with a pencil: the letters either match or they don't.</p>
${examples ? `<h2>Worked examples from our clues</h2>\n<p>Each of these is a past cryptic clue of the day from this site, checked letter by letter before it was published.</p>\n${examples}` : ''}

<h2>The seven families of anagram indicators</h2>
<p>An anagram indicator is any word that suggests change, movement, damage or something amiss. You will never learn every one, but almost all of them fall into a few families. Learn the idea behind each and new ones become easy to spot.</p>
<table><tr><th>Family</th><th>The idea</th><th>Examples</th></tr>
${FAMILIES.map(([f, idea, words]) => `<tr><td><b>${esc(f)}</b></td><td>${esc(idea)}</td><td>${esc(words)}</td></tr>`).join('\n')}
</table>
<p class="small">Watch for double duty: “new” can also be the letter N, “odd” can mean alternate letters, and “broadcast” can mean a word that sounds like another${guideLink('homophone-indicators', 'x') ? ` (see ${guideLink('homophone-indicators', 'homophone indicators')})` : ''}. Words such as “cooked” or “drunk” sometimes appear in a clue only for the story it tells, so always check the letters.</p>

<h2>How to find the fodder</h2>
<ul class="list">
<li><b>Start at the indicator.</b> The fodder is the run of words directly before or after it.</li>
<li><b>Count.</b> Add up the letters word by word until you hit the number in brackets. If no run next to the indicator adds up, it is probably not an anagram.</li>
<li><b>The fodder can cross a gap.</b> It can be one word or two or three short ones, read together.</li>
<li><b>Whatever is left is the definition</b>, usually at the other end of the clue.</li>
</ul>

<h2>How to unscramble the letters</h2>
<ol class="list">
<li><b>Write the letters in a circle</b>, not a line. A line keeps you reading the old word.</li>
<li><b>Start from the definition.</b> Think of words of the right length that fit it, and test each one against the letters.</li>
<li><b>Try common endings.</b> If the letters include I, N and G, or E and D, or E and R, set them aside as an ending and work on what is left.</li>
<li><b>Place the awkward letters.</b> Letters such as J, Q, X, Z, or a lone vowel, have few places they can go.</li>
<li><b>Use crossing letters</b> if you are solving a full grid. One fixed letter cuts the options sharply.</li>
</ol>

<h2>Keep practising</h2>
<p>Our <a href="/cryptic-clue/">cryptic clue of the day</a> names its clue type in the first hint, so you can check whether it is an anagram before going further. The <a href="/guides/cryptic-crossword-indicators/">indicators guide</a> covers every other clue type.</p>`;
  },
  faq: [
    { q: 'What is an anagram indicator?', a: 'A word in a cryptic clue that tells you to rearrange a run of letters. It suggests change, movement, damage or something amiss, such as broken, mixed, dancing or wrongly.' },
    { q: 'Where is the fodder in an anagram clue?', a: 'Directly before or after the indicator. It is written in the clue itself and has exactly as many letters as the answer.' },
    { q: 'How can I tell an anagram from another clue type?', a: 'Find a word that suggests change or disorder, then count the letters next to it. If a run adds up to exactly the length of the answer, it is very likely an anagram.' },
    { q: 'What is the fastest way to solve an anagram?', a: 'Write the letters in a circle, start from the definition, and set aside common endings such as ING, ED or ER.' },
  ],
  sources: [
    { name: 'Wikipedia: Cryptic crossword', url: 'https://en.wikipedia.org/wiki/Cryptic_crossword' },
    { name: 'Dummies: Spotting indicator words in cryptic crosswords', url: 'https://www.dummies.com/article/home-auto-hobbies/games/puzzles/crosswords/spotting-indicator-words-when-solving-cryptic-crosswords-175680/' },
  ],
  related: ['/guides/cryptic-crossword-indicators/', '/guides/how-to-solve-cryptic-crossword-clues/', '/cryptic-clue/', '/archive/'],
  app: 'cryptic',
};
