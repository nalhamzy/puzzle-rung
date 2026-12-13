// Guide: cryptic crossword indicators (keyword: "cryptic crossword indicators", US 100-1K a month,
// Keyword Planner 2026-12-12). Indicator words come from the two sources below plus standard usage;
// the worked examples are our own past clues of the day, picked by type from data/cryptic.json.
// Examples are only clues at least two days old: today's clue is live, and a visitor whose local
// date is still yesterday may be playing yesterday's on the home page (the type is hint 1).
// New types (anagram, container, homophone...) join the page by themselves once such a clue is
// two days old.
import { addDays } from '../dates.mjs';
import { guideLink } from '../layout.mjs';

const TYPES = [
  {
    type: 'Anagram', id: 'anagram', guide: 'anagram-indicators', what: 'Rearrange a run of letters that sits in the clue (the fodder).',
    words: 'broken, damaged, mixed, confused, upset, wild, crazy, odd, novel, cooked, drunk, dancing, shredded, spoiled, smashed, rearranged, designed, invented, engineered, built, edited, out of sorts, askew',
    watch: 'Anything that suggests change, movement, damage or something amiss. The indicator sits right before or right after the fodder, and the fodder has exactly as many letters as the answer.',
  },
  {
    type: 'Hidden word', id: 'hidden', guide: 'hidden-word-clues', what: 'The answer is spelled out inside the clue, across one or more words.',
    words: 'in part, part of, partially, some, a bit of, sample of, fragment, buried in, held in, held by, in, within, hides, conceals, essentially',
    watch: 'Read straight through the words next to the indicator, ignoring spaces and punctuation.',
  },
  {
    type: 'Initial letters', id: 'initials', what: 'Take the first letter of each word in a run of words.',
    words: 'initially, firstly, primarily, to start, at first, first of, heads of, leaders, openers',
    watch: 'The run of words starts or ends right next to the indicator and has one word per letter of the answer.',
  },
  {
    type: 'Final letters', id: 'finals', what: 'Take the last letter of each word in a run.',
    words: 'ends, tails, last, finally, at last, in the end, ultimately',
    watch: 'Same shape as first letters, from the other end of each word.',
  },
  {
    type: 'Alternate letters', id: 'alternate', what: 'Take every other letter of a word or phrase.',
    words: 'odd, oddly, even, evenly, regularly, alternately, every other, now and then',
    watch: '“Odd” means the 1st, 3rd, 5th... letters; “even” the 2nd, 4th, 6th... “Odd” can also be an anagram indicator, so try both.',
  },
  {
    type: 'Container', id: 'container', guide: 'container-indicators', what: 'Put one piece inside another.',
    words: 'inside, in, into, around, about, outside, clutching, holding, keeping, hugging, possessing, devouring, acquiring, occupying, enters, getting into, set in, amidst',
    watch: 'Check which piece goes inside: “A around B” and “B in A” give the same answer.',
  },
  {
    type: 'Reversal', id: 'reversal', what: 'Read a word or piece backwards.',
    words: 'returns, reverses, receding, back, going the wrong way, in the mirror, reflected, going west, to the left; in down clues: rising, up, overturned, mounted, comes up, held up, lifted',
    watch: 'Across answers read left to right, so “west” and “left” mean backwards; down answers read top to bottom, so “up” and “rising” do.',
  },
  {
    type: 'Homophone', id: 'homophone', guide: 'homophone-indicators', what: 'The answer sounds like another word.',
    words: 'reportedly, they say, we hear, I hear, said, sounds like, by the sound of it, aloud, audibly, vocal, on the radio, on the air, broadcast',
    watch: 'Always a word about speaking or hearing. It sits next to the word you say aloud, not next to the definition. “Broadcast” can also mean an anagram.',
  },
  {
    type: 'Deletion', id: 'deletion', what: 'Remove a letter or piece from a word.',
    words: 'first letter off: topless, headless, beheaded, don\'t start, after the first; last letter off: nearly, almost, mostly, unfinished, endless, short, cut; middle off: heartless; a named piece off: without, losing, dropping, not, excluding',
    watch: 'Work out the full word first, then take away what the indicator says.',
  },
  {
    type: 'Charade', id: 'charade', guide: 'charade-clues', what: 'Build the answer from pieces placed one after another.',
    words: 'often none at all; sometimes on, after, with, next to, joining, before, or (in down clues) above and over',
    watch: 'No indicator usually means pieces in a row. Short words often stand for single letters: see the abbreviations guide.',
  },
  {
    type: 'Double definition', id: 'double', guide: 'double-definition-clues', what: 'Two different meanings of one word, with no wordplay at all.',
    words: 'none: at most a link word such as “for”, “and” or “is” between the two meanings',
    watch: 'If no word in the clue reads like an instruction, try two definitions. Two-word clues are very often this type.',
  },
];

const AMBIG = [
  ['about', 'container (“A about B”: B goes inside A), reversal (“brought about”), or the letters C, CA or RE'],
  ['in', 'hidden word (read across the words), container (“A in B”: A goes inside B), or just the letters IN as one piece of a charade'],
  ['over', 'container, reversal in a down clue, or the letter O (an over in cricket)'],
  ['odd', 'alternate letters (the 1st, 3rd, 5th...) or an anagram'],
  ['broadcast', 'homophone or anagram'],
  ['around', 'container (“A around B”) or reversal'],
];

export default {
  slug: 'cryptic-crossword-indicators',
  published: '2026-12-12',
  title: 'Cryptic Crossword Indicators: Lists for Every Clue Type',
  description: 'Cryptic crossword indicators by clue type: anagram, hidden word, container, reversal, homophone and more, with tricky words and worked examples.',
  h1: 'Cryptic crossword indicators, type by type',
  lede: 'Cryptic crossword indicators are the instruction words in a clue: they tell you which kind of wordplay builds the answer. Here are the common ones for each clue type, the words that can mean more than one thing, and real clues worked through.',
  body(k) {
    const { esc } = k;
    const today = k.clues.length ? k.clues[k.clues.length - 1].date : '';
    const cutoff = today ? addDays(today, -2) : '';
    const past = k.clues.filter((c) => c.date <= cutoff);
    const indicatorsOf = (c) => [...new Set([...(c.pieces || []).map((p) => p.indicator), c.containerIndicator].filter(Boolean))];
    const example = (c) => {
      const ind = indicatorsOf(c);
      return `<p class="clue">${esc(c.clue)} <span class="en">${esc(c.en)}</span></p>
<p class="small muted">Our clue #${k.dayNumber(c.date)}, <a href="/cryptic-clue/${c.date}/">${esc(k.longDate(c.date))}</a>. Find the indicator before you open the steps.</p>
<details class="rung"><summary>Show the indicator, the steps and the answer</summary>
<p>${ind.length ? `Indicator: ${ind.map((x) => `“${esc(x)}”`).join(', ')}.` : 'Indicator: none. That absence is the signal.'}</p>
<ol>${(c.steps || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
<p>Answer: <b>${esc(c.a)}</b> ${esc(c.en)}</p>
</details>`;
    };
    const sections = TYPES.map((t) => {
      const ex = past.filter((c) => c.type === t.type).slice(-2).reverse();
      return `<h3 id="${t.id}">${esc(t.type)}</h3>
<p>${esc(t.what)}</p>
<p><b>Indicators:</b> ${esc(t.words)}.</p>
<p class="small">${esc(t.watch)}${t.guide && guideLink(t.guide, 'x') ? ` More in the full guide: ${guideLink(t.guide, `${t.type.toLowerCase()} ${t.guide.endsWith('-clues') ? 'clues' : 'indicators'}`)}.` : ''}</p>
${ex.map(example).join('\n')}`;
    }).join('\n');

    return `<h2>What an indicator does</h2>
<p>Every cryptic clue has a plain definition at one end and wordplay in the rest. The indicator is the part of the wordplay that says what to do: rearrange these letters, read inside these words, put this piece inside that one, turn this word round. Read the clue as a sentence and the indicator looks like an ordinary word; read it as instructions and it is the verb.</p>
<p>So once you have tested both ends of the clue for the definition, scan what is left for a word that could be an instruction. It usually sits right next to the letters it works on.</p>

<h2>Quick table</h2>
<table><tr><th>Type</th><th>Typical indicators</th></tr>
${TYPES.map((t) => `<tr><td><a href="#${t.id}">${esc(t.type)}</a></td><td>${esc(t.words.split(', ').slice(0, 4).join(', '))}</td></tr>`).join('\n')}
</table>

<h2>The indicators for each clue type</h2>
<p>No list is complete: setters use any word that means the same thing. Learn the idea behind each group and you will recognise new ones. Where we have published a clue of that type, it is worked through below.</p>
${sections}

<h2>Words that do more than one job</h2>
<p>Some of the most common indicator words belong to several groups. When one of these appears, try each reading in turn.</p>
<table><tr><th>Word</th><th>It can mean</th></tr>
${AMBIG.map(([w, m]) => `<tr><td><b>${esc(w)}</b></td><td>${esc(m)}</td></tr>`).join('\n')}
</table>

<h2>Practise spotting them</h2>
<p>Our <a href="/cryptic-clue/">cryptic clue of the day</a> names its clue type in the first hint, so you can check your guess before you go any further. Every earlier clue is in the <a href="/archive/">archive</a>, and the <a href="/guides/how-to-solve-cryptic-crossword-clues/">four-step routine</a> shows where the indicator fits into a full solve.</p>`;
  },
  faq: [
    { q: 'What is an indicator in a cryptic crossword?', a: 'An instruction word in the wordplay that tells you what to do, such as rearrange these letters, read inside these words, or turn this word round.' },
    { q: 'Does every cryptic clue have an indicator?', a: 'No. A charade often has none, because the pieces simply sit in a row, and a double definition never has one, because it has no wordplay at all.' },
    { q: 'Where does the indicator sit?', a: 'Usually right next to the letters it works on, for example right before or right after the letters of an anagram.' },
    { q: 'Can one word be more than one kind of indicator?', a: 'Yes. “About” can signal a container or a reversal, or stand for the letters C, CA or RE, so try each reading in turn.' },
  ],
  sources: [
    { name: 'Wikipedia: Cryptic crossword', url: 'https://en.wikipedia.org/wiki/Cryptic_crossword' },
    { name: 'Dummies: Spotting indicator words in cryptic crosswords', url: 'https://www.dummies.com/article/home-auto-hobbies/games/puzzles/crosswords/spotting-indicator-words-when-solving-cryptic-crosswords-175680/' },
    { name: 'Wikipedia: Crossword abbreviations', url: 'https://en.wikipedia.org/wiki/Crossword_abbreviations' },
  ],
  related: ['/guides/how-to-solve-cryptic-crossword-clues/', '/cryptic-clue/', '/archive/'],
  app: 'cryptic',
};
