// Our own puzzles: every crown grid has exactly one solution and the JS engine agrees with the
// app's Dart engine on its difficulty; every clue passed the Cryptic validator; 60+ days are ready.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, vetCrown, vetClue } from '../src/build.mjs';
import { countSolutions, gradeByLogic, isValidSolution, solveSteps } from '../src/crown/engine.mjs';
import { TEACHING_GRID } from '../src/pages.mjs';
import { addDays } from '../src/dates.mjs';

const { crowns, clues } = loadData();
const LAUNCH = '2026-12-11';

test('crown grids: one solution, logic-solvable, same level as the Dart engine', () => {
  const seen = new Set();
  for (const p of crowns) {
    assert.ok(isValidSolution(p.n, p.regions, p.solution), `${p.date}: stored solution invalid`);
    assert.equal(countSolutions(p.n, p.regions), 1, `${p.date}: not unique`);
    assert.equal(gradeByLogic(p.n, p.regions), p.level, `${p.date}: level differs from Dart`);
    assert.ok(!seen.has(p.r), `${p.date}: repeats an earlier grid`);
    seen.add(p.r);
  }
});

test('the teaching grid: one solution, all five techniques, and not a daily grid', () => {
  const { n, regions, solution } = TEACHING_GRID;
  assert.ok(isValidSolution(n, regions, solution));
  assert.equal(countSolutions(n, regions), 1);
  assert.deepEqual([...new Set(solveSteps(n, regions).map((d) => d.technique))].sort(), ['confinement', 'crownBlocks', 'groupConfinement', 'lastSpot', 'touchesAll']);
  assert.ok(!crowns.some((p) => p.r === regions.join('')));
});

test('one puzzle of each kind per day, no gaps', () => {
  for (const list of [crowns, clues]) {
    for (let i = 1; i < list.length; i++) assert.equal(list[i].date, addDays(list[i - 1].date, 1), list[i].date);
  }
});

test('cryptic clues passed the validator and fit their enumeration', () => {
  for (const c of clues) {
    assert.ok(c.validated.ok, `${c.date}: validator`);
    const total = (c.en.match(/\d+/g) || []).reduce((x, y) => x + Number(y), 0);
    assert.equal(total, c.a.length, `${c.date}: ${c.en}`);
  }
});

test('at least 60 checked days of both puzzles after launch', () => {
  for (let k = 1; k <= 60; k++) {
    const d = addDays(LAUNCH, k);
    const p = crowns.find((x) => x.date === d), c = clues.find((x) => x.date === d);
    assert.ok(p && vetCrown(p).ok, `crown ${d}`);
    assert.ok(c && vetClue(c).ok, `cryptic ${d}`);
  }
});

test('every clue was rated 4 or 5 for fairness (the About page says so)', () => {
  for (const c of clues) assert.ok(c.validated.judge >= 4, `${c.date}: judge ${c.validated.judge}`);
});
