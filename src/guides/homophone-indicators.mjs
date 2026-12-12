// Guide: homophone indicators (keyword: "homophone indicators", US 10-100 a month, Keyword Planner
// 2026-12-12). Goes live 2027-01-18, when our first homophone clue of the day (2027-01-16) is two
// days old. Examples are only clues at least two days old (today's is live, and a visitor whose local
// date is still yesterday may be playing yesterday's on the home page); later homophone clues join by
// themselves. Indicator words come from the sources below plus plain words for speaking and hearing;
// the families and the method are ours.
// The sound-alike pairs in PAIRS were checked against every answer in data/cryptic.json on
// 2026-12-12: none is the answer to one of our clues, so the table never gives a future clue away.
import { addDays } from '../dates.mjs';
import { guideLink } from '../layout.mjs';

const FAMILIES = [
  ['Hearing', 'You catch the word by ear.', 'we hear, I hear, heard, by the sound of it, sounds like, to the ear, audibly'],
  ['Speaking', 'The word is said out loud.', 'say, said, spoken, aloud, out loud, vocal, voiced, in speech, orally'],
  ['Reporting', 'Someone passes the word on.', 'reportedly, it is said, so they say'],
  ['Broadcasting', 'The word goes out over the air.', 'on the radio, on the air, broadcast'],
];

const PAIRS = [['SEA', 'SEE'], ['SUN', 'SON'], ['KNOWS', 'NOSE'], ['MAIL', 'MALE'], ['FLOUR', 'FLOWER'], ['PAIR', 'PEAR'], ['WEIGHT', 'WAIT'], ['TAIL', 'TALE'], ['BARE', 'BEAR'], ['PLAIN', 'PLANE'], ['SAIL', 'SALE'], ['BLUE', 'BLEW'], ['WEAK', 'WEEK'], ['MEAT', 'MEET']];

export default {
  slug: 'homophone-indicators',
  published: '2027-01-18',
  title: 'Homophone Indicators: Cryptic Crossword List and Examples',
  description: 'Homophone indicators in cryptic crosswords in four families, how to tell which half of the clue is heard, and real clues worked through. Try each first.',
  h1: 'Homophone indicators in cryptic crosswords',
  lede: 'Homophone indicators are the words that tell you a cryptic clue works by sound: the answer sounds like a word the clue gives you. Here are the four families they come from, the one question that trips most solvers up (which half is heard?), and real clues from our archive to try first.',
  body(k) {
    const { esc } = k;
    const today = k.clues.length ? k.clues[k.clues.length - 1].date : '';
    const cutoff = today ? addDays(today, -2) : '';
    const past = k.clues.filter((c) => c.date <= cutoff && c.type === 'Homophone').slice(-4).reverse();
    const example = (c) => {
      const h = (c.pieces || []).find((p) => p.transform === 'homophone');
      return `<p class="clue">${esc(c.clue)} <span class="en">${esc(c.en)}</span></p>
<p class="small muted">Our clue #${k.dayNumber(c.date)}, <a href="/cryptic-clue/${c.date}/">${esc(k.longDate(c.date))}</a>. Before you open it: which word is the indicator, and which half of the clue does it point at?</p>
<details class="rung"><summary>Show the parts and the answer</summary>
${h ? `<p>Indicator: “${esc(h.indicator)}”. It sits next to “${esc(h.from)}”, so that is the half you hear: “${esc(h.from)}” gives ${esc(h.base)}.</p>
<p>Definition: “${esc(c.definition)}”, at the ${c.defPos === 'end' ? 'end' : 'start'}. The answer is the word that fits the definition and sounds like ${esc(h.base)}.</p>
<p class="small">Sound check: <b>${esc(h.base)}</b> and <b>${esc(c.a)}</b> are said the same way but spelled differently. The definition decides which spelling goes in the grid.</p>` : ''}
<ol>${(c.steps || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
<p>Answer: <b>${esc(c.a)}</b> ${esc(c.en)}</p>
</details>`;
    };

    return `<h2>How a homophone clue works</h2>
<p>Like every cryptic clue, a homophone clue has a plain definition at one end. The rest gives you a different word, usually through a synonym, and an indicator says “now say it out loud”. The answer is the word that sounds the same as that one but fits the definition.</p>
<ol class="list">
<li><b>The definition</b>: a plain synonym for the answer, at the start or the end.</li>
<li><b>The sound-alike</b>: a word or phrase that gives a different word, the one you hear.</li>
<li><b>The indicator</b>: a word about speaking or hearing, next to the sound-alike.</li>
</ol>

<h2>Which half is heard?</h2>
<p>This is where most homophone clues are won or lost. Both halves of the clue lead to words that sound the same, so you will often think of both words. Only one of them is the answer, and only one is spelled the way the grid wants.</p>
<p>The rule of thumb: <b>the indicator sits next to the half you hear</b>. The other half, the definition, gives the spelling that goes in. If the indicator could belong to either half, write both spellings down and let the crossing letters or the definition decide.</p>
${past.length ? `<h2>Worked examples from our clues</h2>
<p>Each of these was a cryptic clue of the day on this site, checked letter by letter before it went up.</p>
${past.map(example).join('\n')}` : ''}

<h2>The four families of homophone indicators</h2>
<p>A homophone indicator is always about sound: speaking, hearing, reporting or broadcasting. You will never learn every one, but almost all of them fall into these four families.</p>
<table><tr><th>Family</th><th>The idea</th><th>Examples</th></tr>
${FAMILIES.map(([f, idea, words]) => `<tr><td><b>${esc(f)}</b></td><td>${esc(idea)}</td><td>${esc(words)}</td></tr>`).join('\n')}
</table>

<h2>Words that do double duty</h2>
<ul class="list">
<li><b>“Say”</b> can be a homophone indicator, but it can also mean “for example”, so that the definition is an example of the answer rather than a synonym for it.</li>
<li><b>“Broadcast”</b> can mean a word said over the air, or it can mean letters scattered: an anagram.</li>
<li><b>“They say”</b> and <b>“it is said”</b> can also just be part of the clue's story. Check that a sound-alike really comes out of the words next to them.</li>
</ul>
<p>The <a href="/guides/cryptic-crossword-indicators/">indicators guide</a> has a longer table of words that belong to more than one group.</p>

<h2>Sound-alike pairs to know</h2>
<p>Homophone clues lean on pairs of words that are said the same way but spelled differently. A few common ones:</p>
<table><tr><th>Word</th><th>Sounds like</th></tr>
${PAIRS.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('\n')}
</table>
<p class="small">How words sound depends on accent. A pair that matches in one accent may not in another, so a fair clue uses pairs that sound the same for most speakers.</p>

<h2>Keep practising</h2>
<p>Our <a href="/cryptic-clue/">cryptic clue of the day</a> names its clue type in the first hint, so you can check whether it works by sound before going further.${guideLink('cryptic-crossword-examples', 'every past clue, marked up part by part') ? ` For more practice, see ${guideLink('cryptic-crossword-examples', 'every past clue, marked up part by part')}.` : ''}</p>`;
  },
  faq: [
    { q: 'What is a homophone indicator?', a: 'A word in a cryptic clue that tells you the answer works by sound, such as reportedly, we hear, say or on the radio.' },
    { q: 'How do I know which word is the answer?', a: 'The indicator sits next to the half you hear. The other half, the definition, gives the spelling that goes in the grid.' },
    { q: 'Does “say” always mean a homophone?', a: 'No. “Say” can also mean “for example”, so check whether a sound-alike really comes out of the words next to it.' },
    { q: 'Why do some homophone clues feel unfair?', a: 'How words sound depends on accent. A pair that matches in one accent may not in another.' },
  ],
  sources: [
    { name: 'Wikipedia: Cryptic crossword', url: 'https://en.wikipedia.org/wiki/Cryptic_crossword' },
    { name: 'Dummies: Spotting indicator words in cryptic crosswords', url: 'https://www.dummies.com/article/home-auto-hobbies/games/puzzles/crosswords/spotting-indicator-words-when-solving-cryptic-crosswords-175680/' },
  ],
  related: ['/guides/cryptic-crossword-indicators/', '/guides/anagram-indicators/', '/guides/how-to-solve-cryptic-crossword-clues/', '/cryptic-clue/', '/archive/'],
  app: 'cryptic',
};
