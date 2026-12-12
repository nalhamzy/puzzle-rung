// Guide: Star Battle puzzle (keywords: "star battle puzzle" US 1K-10K, "star battle" 10K-100K,
// "star battle rules" 10-100; Keyword Planner 2026-12-12). "Star Battle" is the genre's name, not a
// company's game: the only US mark for the exact words (73164557, a 1977 pinball game) is dead,
// cancelled (USPTO trademark search, 2026-12-12). Our crown grid is a one-star Star Battle.
// The worked solve uses a past easy grid only, never today's or yesterday's (a visitor whose local
// date is still yesterday may be playing it on the home page). Origin facts come from the sources.
import { LogicState, explain, solveSteps } from '../crown/engine.mjs';
import { miniSvg, stepSvg } from '../pages.mjs';
import { addDays } from '../dates.mjs';

/** Steps of a solve, with each crown's "rules out" step merged into the step that placed it. */
function solvePictures(p, k) {
  const steps = solveSteps(p.n, p.regions) || [];
  const s = new LogicState(p.n, p.regions);
  const out = [];
  for (let i = 0; i < steps.length; i++) {
    const d = steps[i], nx = steps[i + 1];
    const merge = d.place.length && nx && nx.technique === 'crownBlocks' && nx.cell === d.place[0];
    const shown = merge ? { ...d, eliminate: nx.eliminate, focus: d.focus } : d;
    const text = merge ? `${explain(d, p.n)} ${explain(nx, p.n)}` : explain(d, p.n);
    out.push({ svg: stepSvg(p, s, shown, `Step ${out.length + 1}: ${text}`), text, technique: d.technique });
    s.apply(d);
    if (merge) { s.apply(nx); i++; }
  }
  return { out, solved: stepSvg(p, s, { focus: [], eliminate: [], place: [] }, `Grid #${k.dayNumber(p.date)} solved`) };
}

export default {
  slug: 'star-battle-puzzle',
  published: '2026-12-12',
  title: 'Star Battle Puzzle: Rules, a Full Solve and a Daily Grid',
  description: 'The Star Battle puzzle rules in four lines, then a real grid solved step by step with pictures, the five techniques, and a free one-star grid every day.',
  h1: 'Star Battle puzzle: the rules and how to solve one',
  lede: 'A Star Battle puzzle asks you to place stars on a grid of coloured areas so every row, column and area gets the same number, and no two stars touch. Below are the rules, a real grid solved one picture at a time, and a free one to play every day.',
  body(k) {
    const { esc } = k;
    const today = k.crowns.length ? k.crowns[k.crowns.length - 1].date : '';
    const cutoff = today ? addDays(today, -2) : '';
    const p = k.crowns.find((x) => x.n === 7 && x.d === 0 && x.date <= cutoff) || k.crowns.find((x) => x.date <= cutoff);
    let solve = '';
    if (p) {
      const { out, solved } = solvePictures(p, k);
      solve = `<h2 id="worked">A full solve, one picture at a time</h2>
<p>This is our crown grid #${k.dayNumber(p.date)} from <a href="/crown/${p.date}/">${esc(k.longDate(p.date))}</a>, a ${p.n}×${p.n} easy grid. In our grids the stars are crowns, but the rules are the same one-star rules. Try it on that page first if you like, then follow along. In each picture a blue outline marks the cells the reason is about, a green ring is the crown being placed, red crosses are cells it rules out, and grey dots are cells already ruled out.</p>
${miniSvg(p, `Grid #${k.dayNumber(p.date)} before the first step`)}
<p class="small muted">The empty grid: ${p.n} rows, ${p.n} columns, ${p.n} coloured areas, so ${p.n} crowns in all.</p>
<ol class="list">${out.map((o, i) => `<li><p>${esc(o.text)}</p>${o.svg}</li>`).join('\n')}</ol>
${solved}
<p class="small muted">Solved: one crown in every row, column and area, and no two touching. Every step above was forced; at no point did we guess.</p>
<p>Notice how the solve began: three areas here are a single cell each, so their crowns are free. Tiny areas, and areas squeezed into one row or column, are almost always the place to start.</p>`;
    }
    return `<h2>The rules</h2>
<ol class="list">
<li>Place stars in some cells of the grid.</li>
<li>Every row and every column gets the same number of stars.</li>
<li>Every outlined (or coloured) area gets that number of stars too.</li>
<li>No two stars may touch, not even at a corner.</li>
</ol>
<p>The number of stars per row is given with the puzzle. In a <b>one-star</b> puzzle the board is n×n with n areas, so a 7×7 board has 7 areas and 7 stars. <b>Two-star</b> puzzles are usually 10×10, with two stars in every row, column and area. A well-made Star Battle has exactly one solution, and you can reach it by logic alone, without guessing.</p>
<p>Star Battle is a Dutch puzzle style created by Hans Eendebak for the 2003 World Puzzle Championship, held in Arnhem in the Netherlands. Since then it has become a standard genre that many puzzle makers publish under their own names.</p>

<h2>Our daily grid is a one-star Star Battle</h2>
<p>Every day we publish a free crown grid: the one-star rules, with crowns in place of stars. Monday's is a 7×7 easy grid, and the size grows through the week to 9×9 on Friday and Saturday. Each grid was checked by a solver to have one solution that logic alone reaches, and it comes with a hint ladder that gives one sure step at a time. <a href="/crown/">Play today's grid</a>.</p>
${solve}

<h2>Star Battle strategy: the five techniques that solve every grid</h2>
<table><tr><th>Technique</th><th>What it says</th></tr>
<tr><td><a href="/how-to-solve-crown-puzzles/#crownBlocks">Blocks</a></td><td>A placed star rules out its row, its column, its area and the eight cells around it.</td></tr>
<tr><td><a href="/how-to-solve-crown-puzzles/#lastSpot">Last open cell</a></td><td>A row, column or area with one cell left must take its star there.</td></tr>
<tr><td><a href="/how-to-solve-crown-puzzles/#confinement">Confinement</a></td><td>An area that fits inside one row (or column) uses up that line's star, so the rest of the line is out.</td></tr>
<tr><td><a href="/how-to-solve-crown-puzzles/#touchesAll">Touches all</a></td><td>A cell whose star would rule out all of some area's open cells can't hold a star.</td></tr>
<tr><td><a href="/how-to-solve-crown-puzzles/#groupConfinement">Group confinement</a></td><td>Two areas that share the same two rows use up both rows' stars; the same works with three.</td></tr>
</table>
<p>Each one is drawn on a real grid in <a href="/how-to-solve-crown-puzzles/">how to solve crown puzzles</a>.</p>

<h2>Star Battle tips that save the most time</h2>
<ul class="list">
<li><b>Mark what can't be a star.</b> A dot in every ruled-out cell is most of the work. Our grids let you tap once for a dot, twice for a crown.</li>
<li><b>Remember the corners.</b> The most common slip is putting two stars diagonally next to each other.</li>
<li><b>Start small.</b> Look first at the smallest areas and at any area that lies in a single row or column.</li>
<li><b>Count lines against areas.</b> If two areas sit entirely inside two rows, those rows are full: everything else in them is out.</li>
<li><b>Never guess.</b> If you are stuck, a step exists that you haven't seen yet. Our "Next step" button names one and shows why.</li>
</ul>

<h2>Where to play</h2>
<ul class="list">
<li><a href="/crown/">Today's crown grid</a>, free, with hints one rung at a time.</li>
<li><a href="/archive/">Every past grid</a>. The Monday grids are the gentlest place to start.</li>
</ul>`;
  },
  faq: [
    { q: 'What are the rules of a Star Battle puzzle?', a: 'Every row, every column and every outlined area gets the same number of stars, and no two stars may touch, not even at a corner.' },
    { q: 'Who invented Star Battle?', a: 'Hans Eendebak, who created it for the 2003 World Puzzle Championship, held in Arnhem in the Netherlands.' },
    { q: 'What is the difference between one-star and two-star puzzles?', a: 'In a one-star puzzle the board is n×n with n areas, so a 7×7 board has 7 areas and 7 stars. Two-star puzzles are usually 10×10, with two stars in every row, column and area.' },
    { q: 'Do you ever have to guess?', a: 'No. A well-made Star Battle has exactly one solution, and you can reach it by logic alone. Every grid on this site was checked by a solver for that.' },
    { q: 'Is a crown puzzle the same as a Star Battle?', a: 'Our daily crown grid uses the one-star rules, with crowns in place of stars.' },
  ],
  sources: [
    { name: 'The Art of Puzzles: Star Battle rules and info', url: 'https://www.gmpuzzles.com/blog/star-battle-rules-and-info/' },
    { name: 'Puzzles Wiki: Star Battle', url: 'https://www.puzzles.wiki/wiki/Star_Battle' },
  ],
  related: ['/crown/', '/how-to-solve-crown-puzzles/', '/archive/', '/'],
  app: 'logicgrids',
};
