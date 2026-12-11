// The hint checker. A ladder is published only if it passes:
//  1. NO LEAK: no rung before the last gives the answer away.
//  2. STRONGER: every rung reveals strictly more than the one before; only the last reveals all.
//  3. CONSISTENT: every fact a rung claims is true for the real answer, and its text says it.
// Returns a list of problems; an empty list means the ladder may be published.
// The checker works on any ladder with declared facts, so AI-written rungs (if we ever add
// them) must pass the same gate. It recomputes truth from the solution / validated clue data,
// never from the ladder builder.
import { LogicState, cellName, findDeduction, isValidSolution, unitName } from '../crown/engine.mjs';
import { typeSentences } from './ladders.mjs';
import { leaksAnswer, norm } from './leak.mjs';

export { leaksAnswer };

// ---------------------------------------------------------------- crown

/** p: {n, regions, solution}; ladder from crownLadder(). */
export function checkCrownLadder(p, ladder) {
  try { return crownErrors(p, ladder); } catch (e) { return [`malformed ladder: ${e.message}`]; }
}

function crownErrors(p, ladder) {
  const errs = [];
  const { n, regions, solution } = p;
  if (!isValidSolution(n, regions, solution)) return ['solution is not a valid placement'];
  const sol = new Set(solution.map((c, r) => r * n + c));
  const rungs = ladder?.rungs || [];
  const kinds = rungs.map((r) => r.kind).join(',');
  if (kinds !== 'nudge,step,crown,reveal') errs.push(`rung order is ${kinds}`);
  if (errs.length) return errs;

  let prev = -1;
  rungs.forEach((r, i) => {
    const last = i === rungs.length - 1;
    const st = r.facts.settled || { place: [], eliminate: [] };
    // consistent: claimed crowns are in the solution, claimed crosses are not
    for (const c of st.place) if (!sol.has(c)) errs.push(`rung ${i + 1}: crown at ${cellName(c, n)} is not in the solution`);
    for (const c of st.eliminate) if (sol.has(c)) errs.push(`rung ${i + 1}: crosses out ${cellName(c, n)}, which holds a crown`);
    const count = new Set([...st.place, ...st.eliminate]).size;
    // stronger
    if (count <= prev && !(i === 0 && count === 0)) errs.push(`rung ${i + 1}: settles ${count} cells, not more than rung ${i}`);
    prev = Math.max(prev, count);
    // leak: nothing before the last rung settles the whole board or names every crown
    if (!last) {
      if (count >= n * n || st.place.length >= n) errs.push(`rung ${i + 1}: gives the whole solution away`);
      const named = [...[r.text, ...(r.list || [])].join(' ').matchAll(/row (\d+), column (\d+)/g)].map((m) => (m[1] - 1) * n + (m[2] - 1)).filter((x) => sol.has(x));
      if (new Set(named).size >= n) errs.push(`rung ${i + 1}: its text names every crown`);
    } else if (count !== n * n || st.place.length !== n) errs.push('last rung does not reveal the full solution');
  });

  // nudge: the units it names really start a sure step on the empty board
  const nudge = rungs[0];
  const d0 = findDeduction(new LogicState(n, regions));
  const real = [...(d0?.units || []), ...(d0?.targets || [])];
  for (const u of nudge.facts.focus || []) {
    if (!real.some((x) => x.type === u.type && x.index === u.index)) errs.push(`nudge: ${unitName(u)} does not start a sure step`);
  }
  if (!(nudge.facts.focus || []).length) errs.push('nudge names no area or line');
  // text says what it claims
  const step = rungs[1].facts.settled;
  for (const c of step.place) if (!rungs[1].text.includes(cellName(c, n))) errs.push('step: text does not name its crown');
  const crown = rungs[2];
  if (!sol.has(crown.facts.newCrown)) errs.push('crown rung: its crown is not in the solution');
  if (!crown.text.includes(cellName(crown.facts.newCrown, n))) errs.push('crown rung: text does not name its crown');
  if (!crown.facts.settled.place.includes(crown.facts.newCrown)) errs.push('crown rung: crown is not among its settled cells');
  for (let r = 0; r < n; r++) {
    if (!rungs[3].text.includes(`row ${r + 1}, column ${solution[r] + 1}`)) errs.push(`reveal: row ${r + 1} missing or wrong`);
  }
  return errs;
}

// ---------------------------------------------------------------- cryptic

const ORDER = ['type', 'definition', 'wordplay', 'letter', 'reveal'];
const FACT_KEYS = { type: ['type', 'length'], definition: ['definition'], wordplay: ['phrases'], letter: ['firstLetter'], reveal: ['answer'] };

/** c: one day of data/cryptic.json; ladder from crypticLadder(). */
export function checkCrypticLadder(c, ladder) {
  try { return crypticErrors(c, ladder); } catch (e) { return [`malformed ladder: ${e.message}`]; }
}

function crypticErrors(c, ladder) {
  const errs = [];
  const a = c.a;
  const rungs = ladder?.rungs || [];
  if (rungs.map((r) => r.kind).join(',') !== ORDER.join(',')) return [`rung order is ${rungs.map((r) => r.kind).join(',')}`];
  if (!c.validated?.ok) errs.push('clue did not pass the Cryptic validator');
  if (a !== c.answer.toUpperCase().replace(/[^A-Z]/g, '')) errs.push('answer letters do not match the answer');
  const enumTotal = (c.en.match(/\d+/g) || []).reduce((x, y) => x + Number(y), 0);
  if (enumTotal !== a.length) errs.push(`enumeration ${c.en} does not fit ${a}`);
  if (new RegExp(`(^|[^a-z])${a.toLowerCase()}([^a-z]|$)`, 'i').test(c.clue)) errs.push('the clue itself contains the answer as a word');

  const seen = new Set();
  rungs.forEach((r, i) => {
    const last = i === rungs.length - 1;
    const keys = Object.keys(r.facts);
    // stronger: each rung adds its own facts and nothing the next ones own
    for (const k of FACT_KEYS[r.kind]) {
      if (!(k in r.facts)) errs.push(`rung ${i + 1}: missing fact ${k}`);
      if (seen.has(k)) errs.push(`rung ${i + 1}: repeats fact ${k}`);
    }
    const before = seen.size;
    for (const k of keys) seen.add(k);
    if (seen.size <= before) errs.push(`rung ${i + 1}: reveals nothing new`);
    if (!last && 'answer' in r.facts) errs.push(`rung ${i + 1}: reveals the answer early`);
    if (!last && leaksAnswer(r.text, a, c.clue)) errs.push(`rung ${i + 1}: text leaks the answer`);
  });

  const [t, d, w, l, rv] = rungs;
  // consistent
  if (t.facts.type !== c.type) errs.push(`type rung says ${t.facts.type}, validator says ${c.type}`);
  if (!typeSentences(c.type).some((x) => t.text.startsWith(x))) errs.push('type rung text does not match the type');
  if (t.facts.length !== a.length || !t.text.includes(`${a.length} letters`)) errs.push('letter count is wrong or missing');
  const nc = norm(c.clue), nd = norm(d.facts.definition || '');
  if (d.facts.definition !== c.definition) errs.push('definition differs from the validated one');
  if (d.facts.defPos === 'start' && !nc.startsWith(nd)) errs.push('definition is not at the start of the clue');
  if (d.facts.defPos === 'end' && !nc.endsWith(nd)) errs.push('definition is not at the end of the clue');
  if (!d.text.includes(`“${d.facts.definition}”`)) errs.push('definition rung text does not quote the definition');
  const phrases = w.facts.phrases || [];
  if (!phrases.length) errs.push('wordplay rung quotes nothing');
  for (const ph of phrases) {
    if (!nc.includes(norm(ph))) errs.push(`wordplay phrase “${ph}” is not in the clue`);
    if (!w.text.includes(`“${ph}”`)) errs.push(`wordplay text does not quote “${ph}”`);
  }
  if (l.facts.firstLetter !== a[0] || !l.text.includes(`“${a[0]}”`)) errs.push('first letter is wrong');
  if (rv.facts.answer !== a || !rv.text.toUpperCase().includes(c.answer.toUpperCase())) errs.push('reveal does not give the real answer');
  return errs;
}

/** Titles and descriptions must never carry the answer (word match; clue text is allowed). */
export function spoilsInMeta(text, answer) {
  const a = answer.toUpperCase().replace(/[^A-Z]/g, '');
  return new RegExp(`(^|[^a-z])${a.toLowerCase()}([^a-z]|$)`, 'i').test(text);
}
