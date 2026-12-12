// Guide: how to solve cryptic crossword clues (keyword: "how to solve cryptic crossword clues",
// US 100-1K a month, Keyword Planner 2026-12-12). Worked examples are past clues of the day only:
// the body never shows the newest published clue (today's), whose answer must stay hidden.
// Facts about crossword conventions come from the two sources below; the clue steps come from
// the checked clue bank (data/cryptic.json).

import { guideLink } from '../layout.mjs';

const EXAMPLES = [
  {
    date: '2026-12-07', head: 'A hidden word',
    lesson: 'Hidden-word indicators such as “in part” point at the words that hide the answer. Read straight across the gap between two words, ignoring the space.',
  },
  {
    date: '2026-12-09', head: 'First letters',
    lesson: '“Initially” means: take the first letter of each word that follows. The definition is the single word at the start, and the wordplay is everything after the indicator.',
  },
  {
    date: '2026-12-05', head: 'A charade: pieces in a row',
    lesson: 'There is no indicator here: the pieces simply sit in a row. Short words often stand for single letters in crossword shorthand, so “wife” gives W.',
  },
  {
    date: '2026-12-08', head: 'A charade with a link word',
    lesson: 'The comma is only there for the surface reading. “And” is a link word: it joins the wordplay to the definition at the end and is not part of either.',
  },
  {
    date: '2026-12-06', head: 'A double definition',
    lesson: 'No indicator and nothing to build: just two plain meanings of one word, joined by “for”. If nothing in a clue reads like an instruction, try this type.',
  },
];

const TYPES = [
  ['Hidden word', 'The answer is spelled out inside the clue, across its words.', 'in part, partially, in, within, hides, conceals, some, held by'],
  ['First letters', 'Take the first letter of each word in a run of words.', 'initially, firstly, primarily, to start'],
  ['Charade', 'Build the answer from pieces joined one after another.', 'often none: the pieces just sit in a row'],
  ['Double definition', 'Two different meanings of the same word.', 'none: there is no wordplay, only two definitions'],
  ['Anagram', 'Rearrange some letters of the clue.', 'any word that suggests change, movement, breakage or something amiss'],
  ['Container', 'Put one piece inside another.', 'inside, over, around, about, clutching, enters'],
  ['Reversal', 'Read a word or piece backwards.', 'returns, reverses, receding, going the wrong way'],
  ['Deletion', 'Take letters away from a word.', 'topless, after the first (first letter off); nearly, unfinished (last letter off)'],
  ['Homophone', 'The answer sounds like another word.', 'always a word about speaking or hearing'],
];

export default {
  slug: 'how-to-solve-cryptic-crossword-clues',
  published: '2026-12-12', updated: '2026-12-13',
  title: "How to Solve Cryptic Crossword Clues: A Beginner's Guide",
  description: 'New to cryptics? What a cryptic crossword is, how to solve cryptic crossword clues in four steps, five worked examples and a cheat sheet.',
  h1: "How to solve cryptic crossword clues: a beginner's guide",
  lede: 'New to cryptic crosswords? Here is how to solve cryptic crossword clues: find the plain definition at one end, then make the rest of the clue build the same word. Below are what a cryptic crossword is, a four-step routine, and five real clues from our daily archive worked through.',
  body(k) {
    const { esc } = k;
    const today = k.clues.length ? k.clues[k.clues.length - 1].date : '';
    const examples = EXAMPLES
      .map((e) => ({ ...e, c: k.clues.find((c) => c.date === e.date && c.date < today) }))
      .filter((e) => e.c);
    const where = (c) => (c.type === 'Double definition' && (c.defs || []).length === 2
      ? `Definitions: “${esc(c.defs[0])}” and “${esc(c.defs[1])}”.`
      : `Definition: “${esc(c.definition)}”, at the ${c.defPos === 'end' ? 'end' : 'start'} of the clue.`);
    const exampleHtml = examples.map((e, i) => `<h3>${i + 1}. ${esc(e.head)}</h3>
<p class="clue">${esc(e.c.clue)} <span class="en">${esc(e.c.en)}</span></p>
<p class="small muted">Our clue #${k.dayNumber(e.c.date)}, <a href="/cryptic-clue/${e.c.date}/">${esc(k.longDate(e.c.date))}</a>. Try it before you open the steps.</p>
<details class="rung"><summary>Show the steps and the answer</summary>
<p>${where(e.c)}</p>
<ol>${(e.c.steps || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
<p>Answer: <b>${esc(e.c.a)}</b> ${esc(e.c.en)}</p>
</details>
<p>${esc(e.lesson)}</p>`).join('\n');

    return `<h2>What is a cryptic crossword?</h2>
<p>A cryptic crossword is a crossword in which every clue is a small word puzzle of its own. Cryptics began in Britain, where the first crosswords appeared around 1923, and they are still most popular there, and in Ireland and Commonwealth countries such as Australia, Canada, India, New Zealand and South Africa. In the United States they are rarer and turn up mainly in magazines.</p>
<p>The grid looks different too. A typical cryptic grid is 15×15, and only about half of its squares are checked, that is, shared by an across and a down answer. In an American-style grid every letter is shared. So each cryptic clue has to be solvable mostly on its own, which is why every clue carries its answer twice.</p>

<h2>Every cryptic clue is two clues in one</h2>
<p>A cryptic clue gives you the same answer twice. One part is a plain definition, a synonym for the answer, and it usually sits at the very start or the very end of the clue. The rest is wordplay: instructions that build the same word from letters, pieces and abbreviations. Read normally, the clue makes a sentence (the surface reading) that is usually a distraction, so don't trust the picture it paints.</p>
<p>The number in brackets is the letter count. Two numbers, such as (4,5), mean the answer is two words.</p>

<h2>The four-step routine</h2>
<ol class="list">
<li><b>Count the letters.</b> Note the number in brackets, and any letters you already have from crossing answers.</li>
<li><b>Test both ends for the definition.</b> Take the first word or two, then the last word or two, and ask: could this describe a word of that length?</li>
<li><b>Find the indicator in the rest.</b> A word like “in part” or “initially” tells you what kind of wordplay it is (see the cheat sheet below). If there is no indicator, try pieces in a row, or a second definition.</li>
<li><b>Check that both halves agree.</b> A right answer fits the definition and also comes out of the wordplay letter by letter. If only one half works, keep looking.</li>
</ol>

<h2>Five worked examples</h2>
<p>Each one is a past cryptic clue of the day from this site. Every clue was checked letter by letter by the engine that writes the clues for our Cryptic Daily app, and the steps below are the ones stored with it.</p>
${exampleHtml}

<h2>Cheat sheet: clue types and the words that signal them</h2>
<p>The words in the last column are examples, not a complete list. Setters use many others that mean the same thing. For longer lists, the tricky words that do more than one job, and a worked clue for each type, see <a href="/guides/cryptic-crossword-indicators/">cryptic crossword indicators</a>.</p>
<table><tr><th>Type</th><th>What to do</th><th>Indicator words</th></tr>
${TYPES.map(([t, w, i]) => `<tr><td><b>${esc(t)}</b></td><td>${esc(w)}</td><td>${esc(i)}</td></tr>`).join('\n')}
</table>

<h2>When you're stuck</h2>
<ul class="list">
<li><b>Read past the punctuation.</b> A comma can sit in the middle of the wordplay, as in example 4.</li>
<li><b>Swap the ends.</b> If the first word won't work as the definition, try the last word, and the other way round.</li>
<li><b>Learn the shorthand.</b> Cryptic crosswords began in the United Kingdom, where they are particularly popular, so many clues use British abbreviations: “new” is N, “time” is T, “right” is R. The <a href="/guides/cryptic-crossword-abbreviations/">abbreviations guide</a> groups the common ones by topic.</li>
<li><b>Take one hint, not the answer.</b> Our daily clue has a hint ladder: the clue type, then the definition, then the wordplay, then the first letter. Open one rung at a time and stop as soon as you see it.</li>
</ul>

<h2>Practice on today's clue</h2>
<p>A new clue goes up every day at 04:00 UTC, the same for everyone. Try the routine on <a href="/cryptic-clue/">today's cryptic clue</a>, and work back through every earlier clue in the <a href="/archive/">archive</a>.${guideLink('cryptic-crossword-examples', 'more examples, grouped by clue type') ? ` For ${guideLink('cryptic-crossword-examples', 'more examples, grouped by clue type')}, every past clue is marked up part by part.` : ''}</p>`;
  },
  faq: [
    { q: 'What is a cryptic crossword?', a: 'A crossword in which every clue is a small word puzzle of its own. Each clue has a plain definition at one end and wordplay that builds the same answer.' },
    { q: 'Where is the definition in a cryptic clue?', a: 'It usually sits at the very start or the very end of the clue. The rest of the clue is wordplay that builds the same answer.' },
    { q: 'What does the number in brackets mean?', a: 'It is the letter count of the answer. Two numbers, such as (4,5), mean the answer is two words.' },
    { q: 'What is an indicator?', a: 'A word that tells you what kind of wordplay to use, such as “in part” for a hidden word or “initially” for first letters.' },
    { q: 'How do I know my answer is right?', a: 'It fits the definition and also comes out of the wordplay letter by letter. If only one half works, keep looking.' },
  ],
  sources: [
    { name: 'Wikipedia: Cryptic crossword', url: 'https://en.wikipedia.org/wiki/Cryptic_crossword' },
    { name: 'Wikipedia: Crossword abbreviations', url: 'https://en.wikipedia.org/wiki/Crossword_abbreviations' },
  ],
  related: ['/cryptic-clue/', '/guides/cryptic-crossword-indicators/', '/guides/cryptic-crossword-abbreviations/', '/archive/', '/'],
  app: 'cryptic',
};
