// The hint checker must refuse leaks, ladders that don't get stronger, and wrong facts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/build.mjs';
import { crownLadder, crypticLadder } from '../src/hints/ladders.mjs';
import { checkCrownLadder, checkCrypticLadder, leaksAnswer, spoilsInMeta } from '../src/hints/check.mjs';

const { crowns, clues } = loadData();
const clone = (x) => JSON.parse(JSON.stringify(x));
const has = (errs, re) => assert.ok(errs.some((e) => re.test(e)), `expected /${re.source}/ in: ${errs.join(' | ') || '(no errors)'}`);

test('leak test catches the answer in every disguise', () => {
  assert.ok(leaksAnswer('The answer is about the weather.', 'ABOUT'));
  assert.ok(leaksAnswer('Spell it A-B-O-U-T.', 'ABOUT'));
  assert.ok(leaksAnswer('Spell it a b o u t.', 'ABOUT'));
  assert.ok(leaksAnswer('Visit sambA BOUTiques', 'ABOUT'));
  assert.ok(leaksAnswer('Take alternate letters.', 'ALTER'));
  assert.ok(leaksAnswer('Pick another word.', 'OTHER'));
  assert.ok(!leaksAnswer('It is a charade: pieces joined.', 'ABOUT'));
  // quoting the clue itself is not a leak (hidden-word clues contain the letters)
  assert.ok(!leaksAnswer('“Lucy cleaned” holds it.', 'CYCLE', 'Bike Lucy cleaned in part'));
  // but quoting something that is NOT in the clue is checked
  assert.ok(leaksAnswer('“cycle” is it.', 'CYCLE', 'Bike Lucy cleaned in part'));
});

test('titles and descriptions: answer as a word is a spoiler', () => {
  assert.ok(spoilsInMeta('Daily cryptic: SIDES explained', 'SIDES'));
  assert.ok(!spoilsInMeta('Daily cryptic: Fries and slaw, perhaps', 'SIDES'));
});

test('every crown day in the data has a ladder that passes', () => {
  for (const p of crowns) {
    const lad = crownLadder(p);
    assert.ok(lad, `${p.date}: no ladder`);
    assert.deepEqual(checkCrownLadder(p, lad), [], p.date);
  }
});

test('every cryptic day in the data has a ladder that passes', () => {
  for (const c of clues) assert.deepEqual(checkCrypticLadder(c, crypticLadder(c)), [], c.date);
});

test('crown checker refuses wrong, weak and leaky ladders', () => {
  const p = crowns[3], n = p.n, good = crownLadder(p);
  const sol = new Set(p.solution.map((c, r) => r * n + c));
  const notSol = [...Array(n * n).keys()].find((i) => !sol.has(i));

  let l = clone(good); l.rungs[1].facts.settled.place.push(notSol);
  has(checkCrownLadder(p, l), /not in the solution/);

  l = clone(good); l.rungs[1].facts.settled.eliminate.push([...sol][0]);
  has(checkCrownLadder(p, l), /holds a crown/);

  l = clone(good); l.rungs[2].facts.settled = clone(good.rungs[1].facts.settled);
  has(checkCrownLadder(p, l), /not more than rung/);

  l = clone(good); l.rungs[2].facts.settled = clone(good.rungs[3].facts.settled);
  has(checkCrownLadder(p, l), /gives the whole solution away/);

  l = clone(good); l.rungs[1].text += ' ' + p.solution.map((c, r) => `row ${r + 1}, column ${c + 1}`).join('; ');
  has(checkCrownLadder(p, l), /names every crown/);

  l = clone(good); l.rungs[3].text = l.rungs[3].text.replace(/row 1, column \d+/, 'row 1, column 99');
  has(checkCrownLadder(p, l), /reveal: row 1/);

  l = clone(good); l.rungs[0].facts.focus = [{ type: 'row', index: 99 }];
  has(checkCrownLadder(p, l), /does not start a sure step/);

  l = clone(good); l.rungs[2].facts.newCrown = notSol;
  has(checkCrownLadder(p, l), /crown rung/);

  l = clone(good); [l.rungs[0], l.rungs[1]] = [l.rungs[1], l.rungs[0]];
  has(checkCrownLadder(p, l), /rung order/);
});

test('cryptic checker refuses leaks, weak ladders and wrong facts', () => {
  const c = clues.find((x) => x.type === 'Anagram') || clues[0];
  const good = crypticLadder(c);
  const a = c.a;
  assert.deepEqual(checkCrypticLadder(c, good), []);

  let l = clone(good); l.rungs[0].text += ` It is ${a.toLowerCase()}.`;
  has(checkCrypticLadder(c, l), /rung 1: text leaks/);

  l = clone(good); l.rungs[2].text += ` Spell ${a.split('').join('-')}.`;
  has(checkCrypticLadder(c, l), /rung 3: text leaks/);

  l = clone(good); l.rungs[1].facts.answer = a;
  has(checkCrypticLadder(c, l), /reveals the answer early/);

  l = clone(good); l.rungs[2].facts = {};
  has(checkCrypticLadder(c, l), /missing fact phrases/);
  has(checkCrypticLadder(c, l), /reveals nothing new/);

  l = clone(good); l.rungs[0].facts.type = 'Homophone';
  has(checkCrypticLadder(c, l), /validator says/);

  l = clone(good); l.rungs[0].text = l.rungs[0].text.replace(`${a.length} letters`, `${a.length + 1} letters`);
  has(checkCrypticLadder(c, l), /letter count/);

  const wrongFirst = a[0] === 'Z' ? 'Y' : 'Z';
  l = clone(good); l.rungs[3] = { ...l.rungs[3], text: `It starts with “${wrongFirst}”.`, facts: { firstLetter: wrongFirst } };
  has(checkCrypticLadder(c, l), /first letter is wrong/);

  l = clone(good); l.rungs[1].facts.definition = 'nothing like it';
  has(checkCrypticLadder(c, l), /definition differs/);

  l = clone(good); l.rungs[1].facts.defPos = c.defPos === 'start' ? 'end' : 'start';
  has(checkCrypticLadder(c, l), /not at the (start|end)/);

  l = clone(good); l.rungs[2].facts.phrases = ['words that are not in the clue'];
  has(checkCrypticLadder(c, l), /is not in the clue/);

  l = clone(good); l.rungs[4] = { ...l.rungs[4], text: 'WRONG.', facts: { answer: 'WRONG' } };
  has(checkCrypticLadder(c, l), /reveal does not give the real answer/);

  has(checkCrypticLadder({ ...c, validated: { ok: false } }, good), /validator/);
  has(checkCrypticLadder({ ...c, en: '(9)' }, good), /enumeration/);
});

test('a malformed ladder is refused, never a crash', () => {
  const p = crowns[0], c = clues[0];
  assert.ok(checkCrownLadder(p, null).length);
  assert.ok(checkCrownLadder(p, { rungs: [{ kind: 'nudge' }, { kind: 'step' }, { kind: 'crown' }, { kind: 'reveal' }] }).length);
  assert.ok(checkCrypticLadder(c, null).length);
  assert.ok(checkCrypticLadder(c, { rungs: ['type', 'definition', 'wordplay', 'letter', 'reveal'].map((kind) => ({ kind, facts: {}, text: '' })) }).length);
});
