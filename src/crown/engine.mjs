// Crown grid engine: a line-by-line port of the Logic Grids app engine
// (apps/logicgrids/lib/engine/{puzzle,solver,logic,explain}.dart). Runs in Node (build, tests)
// and in the browser (the "Next step" button). Keep it in step with the Dart engine:
// test/engine.test.mjs checks that it grades every web grid exactly as the Dart engine did.
//
// Rules: one crown in every row, every column and every coloured area; crowns never touch,
// not even diagonally. Cells are numbered row-major: i = row * n + col.

export const AREA_NAMES = ['orange', 'green', 'blue', 'pink', 'purple', 'yellow', 'teal', 'grey', 'red', 'sand'];

/** True when a crown at a rules out cell b: same row, column or area, or touching. */
export function attacks(n, regions, a, b) {
  if (a === b) return false;
  const ar = Math.floor(a / n), ac = a % n, br = Math.floor(b / n), bc = b % n;
  if (ar === br || ac === bc) return true;
  if (regions[a] === regions[b]) return true;
  return Math.abs(ar - br) <= 1 && Math.abs(ac - bc) <= 1;
}

/** Brute-force solution count, stopping at `limit`. */
export function countSolutions(n, regions, limit = 2) {
  const usedCol = new Array(n).fill(false), usedRegion = new Array(n).fill(false);
  let count = 0;
  const rec = (r, prevCol) => {
    if (r === n) { count++; return count >= limit; }
    for (let c = 0; c < n; c++) {
      if (usedCol[c] || Math.abs(c - prevCol) <= 1) continue;
      const g = regions[r * n + c];
      if (usedRegion[g]) continue;
      usedCol[c] = true; usedRegion[g] = true;
      if (rec(r + 1, c)) return true;
      usedCol[c] = false; usedRegion[g] = false;
    }
    return false;
  };
  rec(0, -10);
  return count;
}

/** True when solution[row] = col is a valid full placement for these areas. */
export function isValidSolution(n, regions, solution) {
  if (solution.length !== n) return false;
  const cols = new Set(), areas = new Set();
  for (let r = 0; r < n; r++) {
    const c = solution[r];
    if (!(c >= 0 && c < n)) return false;
    if (r > 0 && Math.abs(solution[r - 1] - c) <= 1) return false;
    cols.add(c); areas.add(regions[r * n + c]);
  }
  return cols.size === n && areas.size === n;
}

export const LEVEL = { crownBlocks: 1, lastSpot: 1, confinement: 1, touchesAll: 2, groupConfinement: 3 };
export const levelOf = (t) => LEVEL[t] || 0;

const unit = (type, index) => ({ type, index });
const sameUnit = (a, b) => a.type === b.type && a.index === b.index;

export class LogicState {
  constructor(n, regions, cand, crown) {
    this.n = n; this.regions = regions;
    this.cand = cand || new Array(n * n).fill(true);
    this.crown = crown || new Array(n * n).fill(false);
  }
  get crownCount() { return this.crown.filter(Boolean).length; }
  get solved() { return this.crownCount === this.n; }
  cellsOf(u) {
    const n = this.n, out = [];
    if (u.type === 'row') for (let c = 0; c < n; c++) out.push(u.index * n + c);
    else if (u.type === 'column') for (let r = 0; r < n; r++) out.push(r * n + u.index);
    else for (let i = 0; i < n * n; i++) if (this.regions[i] === u.index) out.push(i);
    return out;
  }
  hasCrown(u) { return this.cellsOf(u).some((i) => this.crown[i]); }
  candidatesOf(u) { return this.cellsOf(u).filter((i) => this.cand[i]); }
  get allUnits() {
    const out = [];
    for (const t of ['region', 'row', 'column']) for (let k = 0; k < this.n; k++) out.push(unit(t, k));
    return out;
  }
  apply(d) {
    for (const i of d.eliminate || []) this.cand[i] = false;
    for (const i of d.place || []) { this.crown[i] = true; this.cand[i] = false; }
  }
}

function* combinations(items, k) {
  if (k === 0) { yield []; return; }
  for (let i = 0; i <= items.length - k; i++) {
    for (const rest of combinations(items.slice(i + 1), k - 1)) yield [items[i], ...rest];
  }
}

const D = (o) => ({ place: [], eliminate: [], focus: [], units: [], targets: [], cell: null, ...o });

/** The easiest available step, using techniques up to maxLevel (same order as the app). */
export function findDeduction(s, maxLevel = 3) {
  const n = s.n;
  // 1. A crown rules out the cells it attacks.
  for (let p = 0; p < n * n; p++) {
    if (!s.crown[p]) continue;
    const blocked = [];
    for (let q = 0; q < n * n; q++) if (s.cand[q] && attacks(n, s.regions, p, q)) blocked.push(q);
    if (blocked.length) return D({ technique: 'crownBlocks', cell: p, focus: [p], eliminate: blocked });
  }
  // 2. A unit with one open cell left.
  for (const u of s.allUnits) {
    if (s.hasCrown(u)) continue;
    const cands = s.candidatesOf(u);
    if (cands.length === 1) {
      return D({ technique: 'lastSpot', units: [u], place: cands, focus: s.cellsOf(u), cell: cands[0] });
    }
  }
  // 3. Confinement, both directions.
  for (const t of ['row', 'column']) {
    for (let k = 0; k < n; k++) {
      const line = unit(t, k);
      if (s.hasCrown(line)) continue;
      const cands = s.candidatesOf(line);
      if (!cands.length) continue;
      const gs = new Set(cands.map((i) => s.regions[i]));
      if (gs.size !== 1) continue;
      const area = unit('region', [...gs][0]);
      const elim = s.candidatesOf(area).filter((i) => !cands.includes(i));
      if (elim.length) return D({ technique: 'confinement', units: [line], targets: [area], focus: cands, eliminate: elim });
    }
  }
  for (let g = 0; g < n; g++) {
    const area = unit('region', g);
    if (s.hasCrown(area)) continue;
    const cands = s.candidatesOf(area);
    if (!cands.length) continue;
    for (const t of ['row', 'column']) {
      const lines = new Set(cands.map((i) => (t === 'row' ? Math.floor(i / n) : i % n)));
      if (lines.size !== 1) continue;
      const line = unit(t, [...lines][0]);
      const elim = s.candidatesOf(line).filter((i) => s.regions[i] !== g);
      if (elim.length) return D({ technique: 'confinement', units: [area], targets: [line], focus: cands, eliminate: elim });
    }
  }
  if (maxLevel < 2) return null;
  // 4. A candidate that would wipe out every option of some unit.
  for (let q = 0; q < n * n; q++) {
    if (!s.cand[q]) continue;
    for (const u of s.allUnits) {
      if (s.hasCrown(u)) continue;
      if (s.cellsOf(u).includes(q)) continue;
      const cands = s.candidatesOf(u);
      if (!cands.length) continue;
      if (cands.every((x) => attacks(n, s.regions, q, x))) {
        return D({ technique: 'touchesAll', cell: q, units: [u], focus: cands, eliminate: [q] });
      }
    }
  }
  if (maxLevel < 3) return null;
  // 5. k areas confined to k lines, or k lines confined to k areas (k = 2, 3).
  const openAreas = [];
  for (let g = 0; g < n; g++) if (!s.hasCrown(unit('region', g))) openAreas.push(g);
  for (const k of [2, 3]) {
    for (const t of ['row', 'column']) {
      const lineOf = (i) => (t === 'row' ? Math.floor(i / n) : i % n);
      for (const combo of combinations(openAreas, k)) {
        const cands = combo.flatMap((g) => s.candidatesOf(unit('region', g)));
        const lines = new Set(cands.map(lineOf));
        if (lines.size !== k) continue;
        const elim = [];
        for (const l of lines) for (const i of s.candidatesOf(unit(t, l))) if (!combo.includes(s.regions[i])) elim.push(i);
        if (elim.length) {
          return D({
            technique: 'groupConfinement', units: combo.map((g) => unit('region', g)),
            targets: [...lines].sort((a, b) => a - b).map((l) => unit(t, l)), focus: cands, eliminate: elim,
          });
        }
      }
      const openLines = [];
      for (let l = 0; l < n; l++) if (!s.hasCrown(unit(t, l))) openLines.push(l);
      for (const combo of combinations(openLines, k)) {
        const cands = combo.flatMap((l) => s.candidatesOf(unit(t, l)));
        const areas = new Set(cands.map((i) => s.regions[i]));
        if (areas.size !== k) continue;
        const elim = [];
        for (const g of areas) for (const i of s.candidatesOf(unit('region', g))) if (!combo.includes(lineOf(i))) elim.push(i);
        if (elim.length) {
          return D({
            technique: 'groupConfinement', units: combo.map((l) => unit(t, l)),
            targets: [...areas].sort((a, b) => a - b).map((g) => unit('region', g)), focus: cands, eliminate: elim,
          });
        }
      }
    }
  }
  return null;
}

/** Solves with logic only; returns the hardest level used, or null if stuck. */
export function gradeByLogic(n, regions, maxLevel = 3) {
  const s = new LogicState(n, regions);
  let hardest = 1;
  for (let guard = 0; guard < n * n * 4; guard++) {
    if (s.solved) return hardest;
    const d = findDeduction(s, maxLevel);
    if (!d) return null;
    if (levelOf(d.technique) > hardest) hardest = levelOf(d.technique);
    s.apply(d);
  }
  return s.solved ? hardest : null;
}

/** Every logical step from an empty board to the solution (null if logic gets stuck). */
export function solveSteps(n, regions, maxLevel = 3) {
  const s = new LogicState(n, regions);
  const steps = [];
  for (let guard = 0; guard < n * n * 4 && !s.solved; guard++) {
    const d = findDeduction(s, maxLevel);
    if (!d) return null;
    steps.push(d);
    s.apply(d);
  }
  return s.solved ? steps : null;
}

/** marks: 0 empty, 1 cross, 2 crown. Errors first, then the easiest step, else a reveal. */
export function nextHint(p, marks) {
  const n = p.n, sol = new Set(p.solution.map((c, r) => r * n + c));
  for (let i = 0; i < n * n; i++) if (marks[i] === 2 && !sol.has(i)) return D({ technique: 'wrongCrown', cell: i, focus: [i] });
  for (let i = 0; i < n * n; i++) if (marks[i] === 1 && sol.has(i)) return D({ technique: 'wrongCross', cell: i, focus: [i] });
  const s = new LogicState(n, p.regions, marks.map((m) => m === 0), marks.map((m) => m === 2));
  const d = findDeduction(s);
  if (d) return d;
  let r = 0;
  for (let k = 0; k < n; k++) if (marks[k * n + p.solution[k]] !== 2) { r = k; break; }
  const cell = r * n + p.solution[r];
  return D({ technique: 'reveal', cell, place: [cell], focus: [cell] });
}

const join = (xs) => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export function cellName(i, n) { return `row ${Math.floor(i / n) + 1}, column ${(i % n) + 1}`; }
export function unitName(u) {
  return u.type === 'row' ? `row ${u.index + 1}` : u.type === 'column' ? `column ${u.index + 1}` : `the ${AREA_NAMES[u.index]} area`;
}

/** One or two plain sentences, the same wording as the app's hint panel. */
export function explain(d, n) {
  const cell = (i) => cellName(i, n);
  const unitsList = (us) => {
    if (us.every((u) => u.type === 'region')) return `the ${join(us.map((u) => AREA_NAMES[u.index]))} areas`;
    const word = us[0].type === 'row' ? 'rows' : 'columns';
    return `${word} ${join(us.map((u) => `${u.index + 1}`))}`;
  };
  const k = d.units.length, count = d.eliminate.length, cellsWord = count === 1 ? 'cell' : 'cells';
  switch (d.technique) {
    case 'crownBlocks':
      return `The crown at ${cell(d.cell)} rules out its row, its column, its area and every cell touching it. Cross out ${count} ${cellsWord}.`;
    case 'lastSpot':
      return `${cap(unitName(d.units[0]))} has only one open cell left, so its crown goes at ${cell(d.cell)}.`;
    case 'confinement':
      return d.units[0].type === 'region'
        ? `Every open cell of ${unitName(d.units[0])} is in ${unitName(d.targets[0])}. That crown will use up ${unitName(d.targets[0])}, so cross out its other ${count} ${cellsWord}.`
        : `Every open cell in ${unitName(d.units[0])} belongs to ${unitName(d.targets[0])}. So ${unitName(d.targets[0])} gets its crown in ${unitName(d.units[0])}: cross out its ${count} ${cellsWord} elsewhere.`;
    case 'touchesAll':
      return `A crown at ${cell(d.cell)} would rule out every open cell in ${unitName(d.units[0])}, leaving it with nowhere to go. So ${cell(d.cell)} can't hold a crown.`;
    case 'groupConfinement':
      return d.units[0].type === 'region'
        ? `${cap(unitsList(d.units))} only have open cells in ${unitsList(d.targets)}. ${k} areas fill ${k} lines, so no other area can use ${unitsList(d.targets)}. Cross out ${count} ${cellsWord}.`
        : `${cap(unitsList(d.units))} only have open cells in ${unitsList(d.targets)}. ${k} lines need ${k} crowns, which use up those areas, so their other cells are out. Cross out ${count} ${cellsWord}.`;
    case 'wrongCrown':
      return `The crown at ${cell(d.cell)} isn't right. Remove it, then ask again for a sure step.`;
    case 'wrongCross':
      return `One cross is on a cell that still needs its crown: ${cell(d.cell)}. Remove that cross.`;
    default:
      return `No simple step left from here. Here is a sure crown: ${cell(d.cell)}.`;
  }
}

/** Parses the compact data form: r = area digit per cell, s = column digit per row. */
export function parsePuzzle(p) {
  return { ...p, regions: [...p.r].map(Number), solution: [...p.s].map(Number) };
}
