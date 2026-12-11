// Builds the hint ladders. Every rung is made from the puzzle's own proof:
//  - crown grid: the logic engine's sure steps (the same steps the app's hint button uses);
//  - cryptic clue: the clue's validated annotation (definition, pieces, indicators).
// No AI writes any published text. Every rung declares the facts it reveals; check.mjs proves
// those facts against the real answer and refuses leaks and ladders that don't get stronger.
import { AREA_NAMES, LogicState, cellName, explain, solveSteps, unitName } from '../crown/engine.mjs';
import { leaksAnswer } from './leak.mjs';

const join = (xs) => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

function unitsPhrase(us) {
  if (us.length === 1) return unitName(us[0]);
  if (us.every((u) => u.type === 'region')) return `the ${join(us.map((u) => AREA_NAMES[u.index]))} areas`;
  return `${us[0].type === 'row' ? 'rows' : 'columns'} ${join(us.map((u) => String(u.index + 1)))}`;
}

/** p: parsed puzzle {n, regions, solution}. Returns {puzzle:'crown', rungs:[...]} or null. */
export function crownLadder(p) {
  const { n, regions, solution } = p;
  const steps = solveSteps(n, regions);
  if (!steps || !steps.length) return null;
  const d0 = steps[0];
  const focus = d0.units.length ? d0.units : d0.targets;

  // Facts settled after steps[0..k].
  const settledAfter = (k) => {
    const s = new LogicState(n, regions);
    for (let i = 0; i <= k; i++) s.apply(steps[i]);
    const place = [], eliminate = [];
    for (let i = 0; i < n * n; i++) {
      if (s.crown[i]) place.push(i);
      else if (!s.cand[i]) eliminate.push(i);
    }
    return { place, eliminate };
  };

  let k = 1;
  while (k < steps.length && !steps[k].place.length) k++;
  if (k >= steps.length) return null;
  const newCrown = steps[k].place[0];
  const all = { place: solution.map((c, r) => r * n + c), eliminate: [] };
  for (let i = 0; i < n * n; i++) if (!all.place.includes(i)) all.eliminate.push(i);

  return {
    puzzle: 'crown',
    rungs: [
      {
        kind: 'nudge', title: 'Where to start',
        text: `Start with ${unitsPhrase(focus)}. Look at where ${focus.length > 1 ? 'their' : 'its'} open cells sit.`,
        facts: { focus },
      },
      {
        kind: 'step', title: 'A sure first step',
        text: explain(d0, n),
        facts: { settled: settledAfter(0) },
      },
      {
        kind: 'crown', title: 'The first sure crown',
        text: `Keep making sure steps like that one. After ${k + 1} of them, the first crown goes at ${cellName(newCrown, n)}.`,
        list: steps.slice(0, k + 1).map((d) => explain(d, n)),
        facts: { settled: settledAfter(k), newCrown },
      },
      {
        kind: 'reveal', title: 'The full solution',
        text: `Crowns: ${solution.map((c, r) => `row ${r + 1}, column ${c + 1}`).join('; ')}.`,
        facts: { settled: all },
      },
    ],
  };
}

// ---------------------------------------------------------------- cryptic

/** Fixed sentences per clue type, first choice first. The builder takes the first wording
 *  that doesn't happen to contain the answer ("alternate" holds ALTER); the checker accepts
 *  only these sentences for that type. */
export const TYPE_SENTENCES = {
  'Anagram': ['It is an anagram: some of the clue’s letters are rearranged.', 'It is an anagram: letters from the clue are mixed up.'],
  'Hidden word': ['The answer is hidden inside the clue.', 'The answer is written inside the clue, across its words.'],
  'Charade': ['It is a charade: the answer is built from pieces joined one after another.', 'It is a charade: the answer is built from pieces placed in a row.'],
  'Container': ['It is a container clue: one piece goes inside another.', 'It is a container clue: one piece sits inside a second piece.'],
  'Double definition': ['It is a double definition: two different meanings of the same word.', 'It is a double definition: one word, two meanings.'],
  'Initial letters': ['The answer comes from first letters.', 'The answer is spelled by the opening letters of some words.'],
  'Final letters': ['The answer comes from last letters.', 'The answer is spelled by the closing letters of some words.'],
  'Alternate letters': ['The answer comes from alternate letters.', 'The answer comes from every second letter of some words.'],
  'Homophone': ['It is a homophone: the answer sounds like another word.', 'It is a homophone: say something aloud and you hear the answer.'],
  'Deletion': ['It is a deletion: some letters are taken away.', 'It is a deletion: a word loses some letters.'],
  'Reversal': ['It is a reversal: something is read backwards.', 'It is a reversal: a word is turned round.'],
};
export const typeSentences = (t) => TYPE_SENTENCES[t] || [`It is a ${t.toLowerCase()} clue.`];

const q = (s) => `“${s}”`;

/** Wordings for one piece of wordplay, first choice first. */
function piecePhrases(pc) {
  const f = q(pc.from), ind = pc.indicator ? q(pc.indicator) : '';
  switch (pc.transform) {
    case 'hidden': return [`${ind} tells you the answer is hidden in ${f}.`, `${ind} tells you the answer sits inside ${f}.`];
    case 'anagram': return [`${ind} tells you to rearrange the letters of ${f}.`, `${ind} tells you to mix up the letters of ${f}.`];
    case 'initials': return [`${ind} tells you to take the first letters of ${f}.`, `${ind} tells you to take the opening letter of each word in ${f}.`];
    case 'finals': return [`${ind} tells you to take the last letters of ${f}.`, `${ind} tells you to take the closing letter of each word in ${f}.`];
    case 'alternate_odd': case 'alternate_even':
      return [`${ind} tells you to take alternate letters of ${f}.`, `${ind} tells you to take every second letter of ${f}.`];
    case 'reversal': return [`${ind} tells you to read what ${f} gives backwards.`, `${ind} tells you to turn round what ${f} gives.`];
    case 'behead': return [`${ind} tells you to drop the first letter of what ${f} gives.`];
    case 'curtail': return [`${ind} tells you to drop the last letter of what ${f} gives.`];
    case 'middle': case 'remove': return [`${ind} tells you to take letters away from what ${f} gives.`];
    case 'homophone': return [`${ind} tells you the answer sounds like what ${f} gives.`, `${ind} tells you to say aloud what ${f} gives.`];
    default:
      if (pc.base_kind === 'syn') return [`${f} gives a word with that meaning.`, `${f} gives a synonym.`];
      if (pc.base_kind === 'abbr') return [`${f} gives a short abbreviation.`, `${f} gives a standard short form.`];
      return [`${f} is used letter for letter.`, `${f} is used exactly as written.`];
  }
}

/** First wording that doesn't leak; if all leak, the first (the checker will then refuse it). */
const safe = (options, answer, clue) => options.find((o) => !leaksAnswer(o, answer, clue)) ?? options[0];

/** Every clue phrase the wordplay rung quotes. */
export function wordplayPhrases(c) {
  if (c.op === 'double_def') return c.defs.filter((x) => x !== c.definition);
  const out = [];
  if (c.containerIndicator) out.push(c.containerIndicator);
  for (const pc of c.pieces) { out.push(pc.from); if (pc.indicator) out.push(pc.indicator); }
  return out;
}

export function crypticLadder(c) {
  const len = c.a.length;
  let wordplay;
  if (c.op === 'double_def') {
    wordplay = `The other definition is ${q(wordplayPhrases(c)[0])}.`;
  } else {
    const parts = c.pieces.map((pc) => safe(piecePhrases(pc), c.a, c.clue));
    if (c.op === 'container') parts.unshift(`${q(c.containerIndicator)} tells you one piece goes inside the other.`);
    wordplay = parts.join(' ');
  }
  const defEnd = c.defPos === 'start' ? 'start' : c.defPos === 'end' ? 'end' : 'whole';
  const defText = c.op === 'double_def'
    ? `One definition is ${q(c.definition)}, at the ${defEnd} of the clue.`
    : `The definition is ${q(c.definition)}, at the ${defEnd} of the clue.`;
  return {
    puzzle: 'cryptic',
    rungs: [
      { kind: 'type', title: 'What kind of clue', text: `${safe(typeSentences(c.type), c.a, c.clue)} The answer has ${len} letters.`, facts: { type: c.type, length: len } },
      { kind: 'definition', title: 'The definition', text: defText, facts: { definition: c.definition, defPos: c.defPos } },
      { kind: 'wordplay', title: 'The wordplay', text: wordplay, facts: { phrases: wordplayPhrases(c) } },
      { kind: 'letter', title: 'The first letter', text: `It starts with ${q(c.a[0])}.`, facts: { firstLetter: c.a[0] } },
      { kind: 'reveal', title: 'The answer', text: `${c.answer}. ${c.steps.join(' ')}`, facts: { answer: c.a } },
    ],
  };
}
