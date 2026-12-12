// Guide: cryptic crossword abbreviations (keyword: "cryptic crossword abbreviations", US 10-100 a
// month, Keyword Planner 2026-12-12). Every abbreviation below is on Wikipedia's "Crossword
// abbreviations" list (read 2026-12-12); the grouping and notes are ours. Worked examples are our own
// past clues that use one (pieces with base_kind 'abbr'), at least two days old, never today's or
// yesterday's.
import { addDays } from '../dates.mjs';
import { guideLink } from '../layout.mjs';

const GROUPS = [
  {
    head: 'Directions and sides', id: 'directions',
    note: 'Any word for a compass point can stand for N, E, S or W: “point”, “quarter”, “bearing”, “direction”, even “bridge player”.',
    rows: [['north, south, east, west', 'N, S, E, W'], ['point, quarter, bearing, direction', 'N, E, S or W'], ['left', 'L'], ['right', 'R'], ['corner', 'NE, NW, SE, SW']],
  },
  {
    head: 'Roman numerals', id: 'numbers',
    note: 'Numbers are the most reliable shorthand of all: one is I, five V, ten X, and so on up to a thousand.',
    rows: [['one', 'I (also A, AN, ACE)'], ['four', 'IV'], ['five', 'V'], ['ten', 'X'], ['eleven, team', 'XI'], ['fifty', 'L'], ['hundred, century', 'C'], ['five hundred', 'D'], ['thousand', 'M, K, G'], ['million', 'M']],
  },
  {
    head: 'Family and people', id: 'people',
    note: 'Family words shrink to one letter, and jobs to the initials of a title or a qualification.',
    rows: [['wife', 'W'], ['husband', 'H'], ['son', 'S'], ['daughter', 'D'], ['boy', 'B'], ['female', 'F'], ['male', 'M'], ['married', 'M'], ['father', 'PA, DA, FR'], ['mother', 'MA'], ['learner, beginner, student', 'L'], ['saint', 'ST, S'], ['king', 'K, R'], ['queen', 'Q, ER'], ['doctor', 'DR, MO, GP, MB, MD'], ['nurse', 'RN, SEN, EN'], ['sailor', 'AB, TAR, OS'], ['soldier', 'GI, OR, RE'], ['artist', 'RA'], ['graduate', 'BA, MA'], ['editor', 'ED'], ['policeman', 'PC'], ['detective', 'DI, DS, PI']],
  },
  {
    head: 'Size, quality and sound', id: 'quality',
    note: 'Many of these come from labels you see every day: clothing sizes, music markings, film ratings.',
    rows: [['small', 'S'], ['large', 'L'], ['extra large', 'XL'], ['very', 'V'], ['fine', 'F'], ['hard', 'H'], ['new', 'N'], ['old', 'O'], ['former', 'EX'], ['excellent', 'AI'], ['quiet, quietly', 'P, SH'], ['softly, piano', 'P'], ['loud', 'F, FF'], ['universal, for everyone', 'U']],
  },
  {
    head: 'Time and measures', id: 'measures',
    note: 'Units are written the way a science book would write them.',
    rows: [['time', 'T'], ['second', 'S, MO'], ['minute', 'M'], ['hour', 'H, HR'], ['day', 'D'], ['year', 'Y, YR'], ['metre', 'M'], ['inch', 'IN'], ['litre', 'L'], ['pound', 'LB, L'], ['ounce', 'OZ'], ['gram', 'G'], ['grand', 'G, K, M']],
  },
  {
    head: 'Chemistry and physics', id: 'science',
    note: 'Element symbols are fair game, and so are the letters for physical quantities.',
    rows: [['gold', 'AU, OR'], ['silver', 'AG'], ['iron', 'FE'], ['copper', 'CU'], ['lead', 'PB'], ['sodium', 'NA'], ['potassium', 'K'], ['hydrogen', 'H'], ['oxygen', 'O'], ['nitrogen', 'N'], ['energy', 'E'], ['power', 'P'], ['resistance', 'R'], ['current', 'AC, DC, I']],
  },
  {
    head: 'Shapes and small words', id: 'small-words',
    note: 'Anything round can be O, and anything that marks a cross or an unknown can be X.',
    rows: [['love, nothing, nil, zero, ring, round, circle, egg, duck', 'O'], ['kiss, cross, vote, times', 'X'], ['unknown', 'X, Y, Z'], ['about', 'C, CA, RE'], ['concerning', 'RE'], ['against, versus', 'V, VS'], ['with', 'W'], ['without', 'WO'], ['that is', 'IE'], ['for example, say', 'EG']],
  },
  {
    head: 'Places and things', id: 'places',
    note: 'Addresses and buildings shrink the way they do on a map or an envelope.',
    rows: [['street', 'ST'], ['road', 'RD'], ['avenue', 'AVE'], ['church', 'CH, CE'], ['hospital', 'H'], ['island', 'IS, I'], ['river', 'R'], ['ship, boat', 'SS'], ['note', 'A to G, DO, RE, MI, FA, SO, LA, TE'], ['key', 'A to G'], ['Los Angeles', 'LA']],
  },
  {
    head: 'Cricket (the British sport words)', id: 'cricket',
    note: 'Cryptics grew up in Britain, so cricket turns up. You only need a handful.',
    rows: [['run', 'R'], ['over', 'O'], ['duck', 'O'], ['caught', 'C'], ['bowled', 'B'], ['maiden', 'M'], ['leg', 'ON'], ['side', 'ON, OFF, LEG']],
  },
];

export default {
  slug: 'cryptic-crossword-abbreviations',
  published: '2026-12-12',
  title: 'Cryptic Crossword Abbreviations: The Common Ones by Topic',
  description: 'The cryptic crossword abbreviations you meet most, grouped by topic: directions, Roman numerals, people, units, elements, cricket. With worked clues.',
  h1: 'Cryptic crossword abbreviations',
  lede: 'Cryptic crossword abbreviations let a short word stand for one or two letters: wife is W, new is N, ten is X. Here are the common ones grouped by topic, so you can learn them as families instead of a long list, with real clues that use them.',
  body(k) {
    const { esc } = k;
    const today = k.clues.length ? k.clues[k.clues.length - 1].date : '';
    const cutoff = today ? addDays(today, -2) : '';
    const withAbbr = k.clues.filter((c) => c.date <= cutoff && (c.pieces || []).some((p) => p.base_kind === 'abbr')).slice(-4).reverse();
    const total = GROUPS.reduce((n, g) => n + g.rows.length, 0);
    const examples = withAbbr.map((c) => `<p class="clue">${esc(c.clue)} <span class="en">${esc(c.en)}</span></p>
<p class="small muted">Our clue #${k.dayNumber(c.date)}, <a href="/cryptic-clue/${c.date}/">${esc(k.longDate(c.date))}</a>. Spot the abbreviation first.</p>
<details class="rung"><summary>Show the abbreviation and the answer</summary>
<p>${c.pieces.filter((p) => p.base_kind === 'abbr').map((p) => `“${esc(p.from)}” gives ${esc(p.base)}`).join('; ')}.</p>
<ol>${(c.steps || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
<p>Answer: <b>${esc(c.a)}</b> ${esc(c.en)}</p>
</details>`).join('\n');

    return `<h2>Why clues use abbreviations</h2>
<p>A cryptic answer is often built from small pieces, and the smallest pieces are single letters. Setters can't write “add a W”, so they write a word that the letter is a standard abbreviation for: “wife”. Most of these come from ordinary dictionary abbreviations, Roman numerals, chemical symbols and unit symbols. Setters lean on the big British dictionaries for them, so a few are more British than American.</p>
<p>You don't need hundreds. Below are ${total} entries in ${GROUPS.length} families that cover most of what you will meet, grouped so that one idea (compass points, Roman numerals, element symbols) unlocks many at once.</p>
${examples ? `<h2>Seen in our clues</h2>\n<p>These past clues of the day each use at least one abbreviation. Try them before you open the steps.</p>\n${examples}` : ''}

<h2>The common abbreviations, by topic</h2>
<p class="small muted">Jump to: ${GROUPS.map((g) => `<a href="#${g.id}">${esc(g.head.split(' (')[0])}</a>`).join(' · ')}</p>
${GROUPS.map((g) => `<h3 id="${g.id}">${esc(g.head)}</h3>
<p>${esc(g.note)}</p>
<table><tr><th>Clue word</th><th>Letters</th></tr>
${g.rows.map(([w, l]) => `<tr><td>${esc(w)}</td><td><b>${esc(l)}</b></td></tr>`).join('\n')}
</table>`).join('\n')}

<h2>How to spot one</h2>
<ul class="list">
<li><b>Count the letters.</b> If the definition gives you a word that is one or two letters short, look for a short word in the wordplay that could supply them.</li>
<li><b>Suspect the small, plain words.</b> “Wife”, “new”, “time”, “right”, “about”, “one”: when an ordinary word seems to do nothing in the sentence, it is often a letter.</li>
<li><b>Think in families.</b> A direction is a compass letter, a number is a Roman numeral, a metal is an element symbol.</li>
<li><b>Check the whole answer.</b> The pieces must build the answer letter by letter and the definition must fit it. If only one half works, keep looking.</li>
</ul>
<p>Abbreviations mostly appear in ${guideLink('charade-clues', 'charades') || 'charades'}, where pieces sit in a row, and in ${guideLink('container-indicators', 'containers') || 'containers'}, where one piece goes inside another. The <a href="/guides/cryptic-crossword-indicators/">indicators guide</a> covers how to tell which, and <a href="/guides/how-to-solve-cryptic-crossword-clues/">how to solve cryptic crossword clues</a> puts it all into a four-step routine.</p>`;
  },
  faq: [
    { q: 'Why does “wife” mean W in a cryptic crossword?', a: 'Cryptic clues use ordinary dictionary abbreviations as single-letter pieces, and W is a standard dictionary abbreviation for wife.' },
    { q: 'What does “about” mean in a cryptic clue?', a: 'As an abbreviation it can give C, CA or RE. It can also be an instruction to put one piece around another or to turn a word round.' },
    { q: 'Why do so many clues use the letter O?', a: 'Anything round or empty can be O: love, nothing, nil, zero, ring, round, circle, egg and duck all stand for it.' },
    { q: 'Are the abbreviations British or American?', a: 'Mostly universal, but setters lean on the big British dictionaries, so a few, such as the cricket terms, are more British than American.' },
  ],
  sources: [
    { name: 'Wikipedia: Crossword abbreviations', url: 'https://en.wikipedia.org/wiki/Crossword_abbreviations' },
    { name: 'Wikipedia: Cryptic crossword', url: 'https://en.wikipedia.org/wiki/Cryptic_crossword' },
  ],
  related: ['/guides/cryptic-crossword-indicators/', '/guides/how-to-solve-cryptic-crossword-clues/', '/cryptic-clue/', '/archive/'],
  app: 'cryptic',
};
