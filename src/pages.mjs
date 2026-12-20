// Page builders. Each returns {path, title, description, html}. build.mjs checks every page.
import { APPS, SITE } from './config.mjs';
import { AREA_COLORS, appCard, esc, guideLink, page } from './layout.mjs';
import { addDays, dayNumber, longDate, mediumDate, monthName, shortDate, weekday } from './dates.mjs';
import { AREA_NAMES, LEVEL, LogicState, explain, solveSteps } from './crown/engine.mjs';
import { boardMarkup } from './crown/board.mjs';
import { spoilsInMeta } from './hints/check.mjs';

const DIFF = ['Easy', 'Medium', 'Hard'];
/** Day the text of each static page was last edited (its <lastmod>). CHANGE IT WHEN YOU EDIT THE PAGE. */
export const EDITED = { '/how-to-solve-crown-puzzles/': '2026-12-20', '/about/': '2026-12-11', '/privacy/': '2026-12-12' };
const TECH_NAME = {
  crownBlocks: 'crown blocks', lastSpot: 'last open cell', confinement: 'confinement',
  touchesAll: 'touches all', groupConfinement: 'group confinement',
};
/** Encodes text so answers never sit in the HTML as plain words (no spoilers in snippets). */
export const enc = (s) => Buffer.from([...s].reverse().join(''), 'utf8').toString('base64');
const crypticLevel = (d) => (d <= 1.8 ? 'Gentle' : 'Standard');
const playScript = '<script type="module" src="/assets/play.js"></script>';
const dataScript = (obj, id = 'pz') => `<script type="application/json" id="${id}">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

// ---------------------------------------------------------------- SVG pictures

/** Plain coloured grid (no crowns): used as a preview on hubs and the archive. */
export function miniSvg(p, label) {
  const { n, regions } = p, s = 10;
  let rects = '';
  for (let i = 0; i < n * n; i++) rects += `<rect x="${(i % n) * s}" y="${Math.floor(i / n) * s}" width="${s}" height="${s}" fill="${AREA_COLORS[regions[i]]}"/>`;
  return `<svg class="mini" viewBox="0 0 ${n * s} ${n * s}" role="img" aria-label="${esc(label)}">${rects}${edges(p, s)}</svg>`;
}

function edges(p, s) {
  const { n, regions } = p;
  let d = '';
  for (let i = 0; i < n * n; i++) {
    const r = Math.floor(i / n), c = i % n;
    if (c < n - 1 && regions[i + 1] !== regions[i]) d += `M${(c + 1) * s} ${r * s}v${s}`;
    if (r < n - 1 && regions[i + n] !== regions[i]) d += `M${c * s} ${(r + 1) * s}h${s}`;
  }
  return `<path d="${d}" stroke="#1b1b2f" stroke-width="1.2" fill="none"/><rect x="0" y="0" width="${n * s}" height="${n * s}" fill="none" stroke="#1b1b2f" stroke-width="2"/>`;
}

/** A board state with one deduction drawn on it (technique guide). `axes` adds row and column numbers. */
export function stepSvg(p, state, d, label, axes = false) {
  const { n, regions } = p, s = 10;
  let body = '';
  for (let i = 0; i < n * n; i++) {
    const x = (i % n) * s, y = Math.floor(i / n) * s;
    body += `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${AREA_COLORS[regions[i]]}"/>`;
  }
  body += edges(p, s);
  for (let i = 0; i < n * n; i++) {
    const x = (i % n) * s, y = Math.floor(i / n) * s;
    if (d.focus.includes(i)) body += `<rect x="${x + 0.8}" y="${y + 0.8}" width="${s - 1.6}" height="${s - 1.6}" fill="none" stroke="#3b3a8f" stroke-width="1.4"/>`;
    if (state.crown[i]) body += `<path transform="translate(${x + 1.5} ${y + 1.5}) scale(0.29)" d="M2.5 7.5l4.8 3.9L12 4l4.7 7.4 4.8-3.9-1.9 11H4.4z" fill="#1b1b2f"/>`;
    else if (!state.cand[i]) body += `<circle cx="${x + s / 2}" cy="${y + s / 2}" r="1.3" fill="#1b1b2f" opacity=".55"/>`;
    if (d.eliminate.includes(i)) body += `<path d="M${x + 2.5} ${y + 2.5}l5 5M${x + 7.5} ${y + 2.5}l-5 5" stroke="#c4161c" stroke-width="1.3"/>`;
    if (d.place.includes(i)) body += `<circle cx="${x + s / 2}" cy="${y + s / 2}" r="3.6" fill="none" stroke="#1f7a3a" stroke-width="1.4"/>`;
  }
  if (axes) for (let i = 0; i < n; i++) body += `<text x="${i * s + s / 2}" y="-2" text-anchor="middle" font-size="5" fill="currentColor">${i + 1}</text><text x="-4" y="${i * s + s / 2 + 1.8}" text-anchor="middle" font-size="5" fill="currentColor">${i + 1}</text>`;
  const lo = axes ? -8 : -1;
  return `<svg class="diagram" viewBox="${lo} ${lo} ${n * s + 1 - lo} ${n * s + 1 - lo}" role="img" aria-label="${esc(label)}">${body}</svg>`;
}

/** Every step of a solve as { svg, text, technique }, each crown's "rules out" step merged into the step that placed it. */
export function solvePictures(p, solvedLabel, axes = false) {
  const steps = solveSteps(p.n, p.regions) || [];
  const s = new LogicState(p.n, p.regions);
  const out = [];
  for (let i = 0; i < steps.length; i++) {
    const d = steps[i], nx = steps[i + 1];
    const merge = d.place.length && nx && nx.technique === 'crownBlocks' && nx.cell === d.place[0];
    const shown = merge ? { ...d, eliminate: nx.eliminate, focus: d.focus } : d;
    const text = merge ? `${explain(d, p.n)} ${explain(nx, p.n)}` : explain(d, p.n);
    out.push({ svg: stepSvg(p, s, shown, `Step ${out.length + 1}: ${text}`, axes), text, technique: d.technique });
    s.apply(d);
    if (merge) { s.apply(nx); i++; }
  }
  return { out, solved: stepSvg(p, s, { focus: [], eliminate: [], place: [] }, solvedLabel, axes) };
}

// ---------------------------------------------------------------- ladders (static HTML)

function ladderHtml(ladder, revealLabel) {
  const rungs = ladder.rungs;
  return `<div class="ladder" data-nosnippet>
${rungs.slice(0, -1).map((r, i) => `<details class="rung" data-k="${i + 1}"><summary><span class="n">Hint ${i + 1}</span>${esc(r.title)}</summary><p>${esc(r.text)}</p>${r.list ? `<ol>${r.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}</details>`).join('\n')}
<details class="rung" data-k="${rungs.length}" data-reveal><summary><span class="n">Answer</span>${esc(revealLabel)}</summary><p class="rv">Turn on JavaScript to see the answer.</p></details>
</div>`;
}

function solveFacts(p) {
  const steps = solveSteps(p.n, p.regions);
  const counts = {};
  for (const d of steps) counts[d.technique] = (counts[d.technique] || 0) + 1;
  const hardest = Object.keys(counts).sort((a, b) => LEVEL[b] - LEVEL[a])[0];
  return { steps: steps.length, counts, hardest };
}

function prevNext(kind, date, first, last) {
  const base = kind === 'crown' ? '/crown/' : '/cryptic-clue/';
  const prev = date > first ? `<a href="${base}${addDays(date, -1)}/">← ${shortDate(addDays(date, -1))}</a>` : '';
  const next = date < last ? `<a href="${base}${addDays(date, 1)}/">${shortDate(addDays(date, 1))} →</a>` : '';
  return `<p class="bar small">${prev}<a href="/archive/">Archive</a>${next}</p>`;
}

// ---------------------------------------------------------------- crown pages

export function crownPlayBlock(p, opts = {}) {
  return `<div class="play" data-puzzle="crown">
${boardMarkup(p.n, p.regions, opts.id || 'board')}
<div class="bar"><span class="timer" aria-label="Time">0:00</span><button type="button" class="btn" data-act="undo">Undo</button><button type="button" class="btn" data-act="clear">Clear</button><button type="button" class="btn p" data-act="hint">Next step</button></div>
<p class="msg" role="status" aria-live="polite"></p>
<div class="share bar" hidden><button type="button" class="btn p" data-act="share">Share result</button></div>
</div>`;
}

export function crownData(p, ladder) {
  const rv = ladder.rungs[ladder.rungs.length - 1].text;
  return { kind: 'crown', date: p.date, num: dayNumber(p.date), n: p.n, r: p.r, s: enc(p.s), rv: enc(rv) };
}

export function crownDayPage(p, ladder, ctx) {
  const num = dayNumber(p.date), size = `${p.n}×${p.n}`, diff = DIFF[p.d];
  const f = solveFacts(p);
  const list = Object.entries(f.counts).map(([t, k]) => `${k} ${TECH_NAME[t]}`).join(', ');
  const title = `Daily Crown Puzzle #${num}: ${shortDate(p.date)}, With Hints`;
  const description = `Free ${size} crown logic grid for ${longDate(p.date)}. Play it here, or open hints one rung at a time: where to start, a sure step, the first crown.`;
  const body = `<p class="kicker">Crown grid #${num} · ${size} · ${diff}</p>
<h1>Daily Crown Puzzle: ${longDate(p.date)}</h1>
<p class="lead">Put one crown in every row, every column and every coloured area. Crowns never touch, not even at the corners. Tap a cell once to mark it with a dot, twice for a crown.</p>
<section class="card" aria-label="Today's grid">
${crownPlayBlock(p)}
</section>
<h2>Hints, one rung at a time</h2>
<p>Open only what you need. Each hint is stronger than the one before, and every one was checked against the solution before it went live.</p>
${ladderHtml(ladder, 'The full solution')}
<h2>About this grid</h2>
<p>This ${size} grid has exactly one solution, checked by a solver, and you can finish it by logic alone: no guessing. Our solver needs ${f.steps} sure steps (${list}). The hardest is <a href="/how-to-solve-crown-puzzles/#${f.hardest}">${TECH_NAME[f.hardest]}</a>.${guideLink('star-battle-puzzle', 'a full grid solved one picture at a time') ? ` New to this kind of puzzle? See the rules and ${guideLink('star-battle-puzzle', 'a full grid solved one picture at a time')}.` : ''}</p>
${prevNext('crown', p.date, ctx.first, ctx.last)}
${appCard('logicgrids', 'crown-day', 'Want more grids? Logic Grids, our app')}
${dataScript(crownData(p, ladder))}`;
  return { path: `/crown/${p.date}/`, title, description, html: page({ path: `/crown/${p.date}/`, title, description, nav: '/crown/', body, scripts: playScript }) };
}

export function crownHub(today, recent, ctx) {
  const title = 'Daily Crown Puzzle: Free One-Star Logic Grid With Hints';
  const description = 'A new crown logic grid every day: one crown per row, column and area, none touching. Free to play, with step-by-step hints and an archive.';
  const t = today;
  const body = `<p class="kicker">New every day</p>
<h1>Daily Crown Puzzle</h1>
<p class="lead">A free logic grid every day. Put one crown in every row, every column and every coloured area; crowns never touch, not even at the corners. Every grid has exactly one solution you can reach by logic alone.</p>
<section class="card"><h2 style="margin-top:0">Today: #${dayNumber(t.date)}, ${longDate(t.date)}</h2>
${miniSvg(t, `Today's ${t.n} by ${t.n} grid`)}
<p class="bar"><a class="btn p" href="/crown/${t.date}/">Play today's ${t.n}×${t.n} ${DIFF[t.d].toLowerCase()} grid</a></p></section>
<h2>How to play</h2>
<ul class="list"><li>One crown in each row and each column.</li><li>One crown in each coloured area.</li><li>Crowns never touch each other, not even diagonally.</li><li>Tap once to mark a cell with a dot (no crown here), twice for a crown. Stuck? "Next step" shows a sure move and why.</li></ul>
<p>New to these? Read <a href="/how-to-solve-crown-puzzles/">how to solve crown puzzles</a>: five techniques, with pictures from real grids.${guideLink('star-battle-puzzle', 'Star Battle puzzle guide') ? ` The ${guideLink('star-battle-puzzle', 'Star Battle puzzle guide')} solves a whole easy grid step by step.` : ''}</p>
<h2>The week</h2>
<table><tr><th>Day</th><th>Size</th><th>Level</th></tr>
<tr><td>Monday</td><td>7×7</td><td>Easy</td></tr><tr><td>Tuesday</td><td>7×7</td><td>Medium</td></tr><tr><td>Wednesday</td><td>8×8</td><td>Medium</td></tr><tr><td>Thursday</td><td>8×8</td><td>Hard</td></tr><tr><td>Friday</td><td>9×9</td><td>Medium</td></tr><tr><td>Saturday</td><td>9×9</td><td>Hard</td></tr><tr><td>Sunday</td><td>8×8</td><td>Medium</td></tr></table>
<h2>Recent grids</h2>
<ul class="list">${recent.map((p) => `<li><a href="/crown/${p.date}/">#${dayNumber(p.date)} · ${weekday(p.date)}, ${shortDate(p.date)}</a> <span class="muted">${p.n}×${p.n} ${DIFF[p.d].toLowerCase()}</span></li>`).join('')}</ul>
<p><a href="/archive/">Every grid in the archive</a></p>
<h2>Questions</h2>
<h3>What kind of puzzle is this?</h3><p>It is the classic one-star Star Battle: an n×n board split into n coloured areas, with one star (here a crown) in every row, column and area, and no two touching. Many apps and sites use the same rules. ${SITE.name} makes its own grids and is not affiliated with any other game.${guideLink('star-battle-puzzle', 'Where Star Battle comes from') ? ` ${guideLink('star-battle-puzzle', 'Where Star Battle comes from')}, and the full rules.` : ''}</p>
<h3>When does a new grid come out?</h3><p>Every day at midnight where you are. The grid is the same for everyone that day, so you can compare times.</p>
<h3>Is there a way to play more?</h3><p>Our app Logic Grids has a daily grid, a 300-level journey and a weekly 9×9.</p>
${appCard('logicgrids', 'crown-hub')}`;
  return { path: '/crown/', title, description, html: page({ path: '/crown/', title, description, nav: '/crown/', body }) };
}

// ---------------------------------------------------------------- cryptic pages

/** Links to the live cryptic guides, joined into one line ('' if none is live). */
function crypticGuides() {
  return [
    guideLink('how-to-solve-cryptic-crossword-clues', 'how to solve cryptic clues'),
    guideLink('cryptic-crossword-examples', 'example clues explained'),
    guideLink('cryptic-crossword-indicators', 'indicator words by clue type'),
    guideLink('hidden-word-clues', 'hidden word clues'),
    guideLink('double-definition-clues', 'double definition clues'),
    guideLink('charade-clues', 'charade clues'),
    guideLink('anagram-indicators', 'anagram indicators'),
    guideLink('container-indicators', 'container indicators'),
    guideLink('homophone-indicators', 'homophone indicators'),
    guideLink('cryptic-crossword-abbreviations', 'common abbreviations'),
  ].filter(Boolean).join(' · ');
}

export function crypticPlayBlock(c) {
  const len = c.a.length;
  return `<div class="play" data-puzzle="cryptic">
<p class="clue">${esc(c.clue)} <span class="en">${esc(c.en)}</span></p>
<form class="answer" data-act="check"><input name="a" maxlength="${len}" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Your answer, ${len} letters" placeholder="${'·'.repeat(len)}"><button class="btn p">Check</button></form>
<p class="msg" role="status" aria-live="polite"></p>
<div class="share bar" hidden><button type="button" class="btn p" data-act="share">Share result</button></div>
</div>`;
}

export function crypticData(c, ladder) {
  const rv = ladder.rungs[ladder.rungs.length - 1].text;
  return { kind: 'cryptic', date: c.date, num: dayNumber(c.date), len: c.a.length, a: enc(c.a), rv: enc(rv), rungs: ladder.rungs.length };
}

export function crypticDayPage(c, ladder, ctx) {
  const num = dayNumber(c.date);
  // The answer must never be in a title or description, even by coincidence ("FIRST", "HINTS").
  const pick = (xs) => xs.find((x) => x.length && !spoilsInMeta(x, c.a)) || xs[xs.length - 1];
  const title = pick([`Cryptic Clue of the Day #${num}: ${shortDate(c.date)}, Hints`, `Daily Cryptic Clue #${num}, ${shortDate(c.date)}`]);
  const description = pick([
    `Today's cryptic crossword clue: “${c.clue}” ${c.en}. Solve it, or take hints one at a time: clue type, definition, wordplay, first letter.`,
    `The cryptic crossword clue for ${longDate(c.date)}: “${c.clue}” ${c.en}. Solve it here, or open the hints one by one.`,
    `The cryptic crossword clue for ${longDate(c.date)}. Solve it here, or open the hints one by one.`,
  ].filter((x) => x.length <= 155));
  const body = `<p class="kicker">Cryptic clue #${num} · ${crypticLevel(c.difficulty)}</p>
<h1>Cryptic Clue of the Day: ${longDate(c.date)}</h1>
<section class="card" aria-label="Today's clue">
${crypticPlayBlock(c)}
</section>
<h2>Hints, one rung at a time</h2>
<p>Open only what you need. Each hint gives away a little more, and every one was checked against the answer before it went live.</p>
${ladderHtml(ladder, 'The answer and explanation')}
<h2>How cryptic clues work</h2>
<p>A cryptic clue has two halves: a plain definition at one end, and wordplay that builds the same answer from the other words. Find the definition first, then make the wordplay give you a word that fits it. This clue was checked letter by letter by the same engine that writes the clues for our Cryptic Daily app.${crypticGuides() ? ` Learn more: ${crypticGuides()}.` : ''} New to cryptics? <a href="https://nalhamzy.github.io/cryptic/learn/">Read the free beginner's guide</a>.</p>
${prevNext('cryptic', c.date, ctx.first, ctx.last)}
${appCard('cryptic', 'cryptic-day', 'Want a whole puzzle? Cryptic Daily, our app')}
${dataScript(crypticData(c, ladder))}`;
  return { path: `/cryptic-clue/${c.date}/`, title, description, html: page({ path: `/cryptic-clue/${c.date}/`, title, description, nav: '/cryptic-clue/', body, scripts: playScript }), answer: c.a };
}

export function crypticHub(today, recent) {
  const title = 'Cryptic Clue of the Day: Free, With Step-by-Step Hints';
  const description = 'One cryptic crossword clue a day, free. Solve it cold or open hints one at a time: the clue type, the definition, the wordplay, then the answer.';
  const body = `<p class="kicker">New every day</p>
<h1>Cryptic Clue of the Day</h1>
<p class="lead">One cryptic crossword clue a day, the same for everyone. Solve it cold, or climb the hints one rung at a time.</p>
<section class="card"><h2 style="margin-top:0">Today: #${dayNumber(today.date)}, ${longDate(today.date)}</h2>
<p class="clue">${esc(today.clue)} <span class="en">${esc(today.en)}</span></p>
<p class="bar"><a class="btn p" href="/cryptic-clue/${today.date}/">Solve today's clue, with hints</a></p></section>
<h2>How the hints work</h2>
<ol class="list"><li>The kind of clue (anagram, hidden word, charade…) and the letter count.</li><li>The definition, and which end of the clue it sits at.</li><li>The wordplay: which words do the work, and what they tell you to do.</li><li>The first letter.</li><li>The answer, with the full explanation.</li></ol>
<h2>Recent clues</h2>
<ul class="list">${recent.map((c) => `<li><a href="/cryptic-clue/${c.date}/">#${dayNumber(c.date)} · ${shortDate(c.date)}</a>: <span class="muted">${esc(c.clue)} ${esc(c.en)}</span></li>`).join('')}</ul>
<p><a href="/archive/">Every clue in the archive</a></p>
${crypticGuides() ? `<h2>Learn to solve them</h2>\n<p>${crypticGuides()}.</p>\n` : ''}<h2>Questions</h2>
<h3>Where do the clues come from?</h3><p>From the clue bank of Cryptic Daily, our crossword app. Every clue is stored with its wordplay spelled out and proven by a checker: the anagram letters, the hidden word, every abbreviation. It is the same clue of the day as on the Cryptic Daily site.</p>
<h3>British or American?</h3><p>Cryptic crosswords come from Britain, and a few clues use British abbreviations. The hints explain each one.</p>
${appCard('cryptic', 'cryptic-hub')}`;
  return { path: '/cryptic-clue/', title, description, html: page({ path: '/cryptic-clue/', title, description, nav: '/cryptic-clue/', body }) };
}

// ---------------------------------------------------------------- home

export function homePage(crownP, crownLad, clue, clueLad, pastCrowns = [], pastClues = []) {
  const title = 'Puzzle Rung: Free Daily Logic Grid and Cryptic Clue';
  const description = 'Two free puzzles every day: a crown logic grid and a cryptic crossword clue. Stuck? Open hints one rung at a time, from a nudge to the answer.';
  const body = `<p class="kicker" id="today-date">${longDate(crownP.date)}</p>
<h1>Today's puzzles</h1>
<p class="lead">A logic grid and a cryptic clue, new every day and free. When you're stuck, take one hint at a time instead of the whole answer.</p>
<section class="card" aria-labelledby="h-crown"><h2 id="h-crown" style="margin-top:0">Crown grid <span class="muted" data-f="crown-num">#${dayNumber(crownP.date)} · ${crownP.n}×${crownP.n} ${DIFF[crownP.d].toLowerCase()}</span></h2>
<p class="small muted">One crown in every row, column and coloured area. Crowns never touch. Tap once for a dot, twice for a crown.</p>
${crownPlayBlock(crownP, { id: 'board' })}
<p class="small"><a data-f="crown-link" href="/crown/${crownP.date}/">Hints for this grid, one rung at a time →</a></p></section>
<section class="card" aria-labelledby="h-cryptic"><h2 id="h-cryptic" style="margin-top:0">Cryptic clue <span class="muted" data-f="cryptic-num">#${dayNumber(clue.date)}</span></h2>
${crypticPlayBlock(clue)}
<p class="small"><a data-f="cryptic-link" href="/cryptic-clue/${clue.date}/">Hints for this clue, one rung at a time →</a></p></section>
<h2>Why "rung"?</h2>
<p>Every hint here is a rung on a ladder: first a nudge, then a sure step, then a stronger one, and the answer only at the top. Each rung is built from the puzzle's own solution and checked before it goes live, so it never gives away more than it says.</p>
<div class="grid2"><div><h3>Crown grid</h3><p>Our own grids, a new size each weekday: 7×7 early in the week, 9×9 by Saturday. <a href="/crown/">About the daily grid</a>.</p></div>
<div><h3>Cryptic clue</h3><p>One British-style cryptic clue a day, from our Cryptic Daily app. <a href="/cryptic-clue/">About the daily clue</a>.</p></div></div>
<h2>Learn to solve them</h2>
<ul class="list"><li><b>Crown grids:</b> <a href="/how-to-solve-crown-puzzles/">the five techniques, with pictures</a>${guideLink('star-battle-puzzle', 'Star Battle rules and a full solve') ? ` · ${guideLink('star-battle-puzzle', 'Star Battle rules and a full solve')}` : ''}</li>
${crypticGuides() ? `<li><b>Cryptic clues:</b> ${crypticGuides()}</li>` : ''}</ul>
${pastCrowns.length ? `<h2>The last few days</h2>
<div class="grid2"><div><h3>Crown grids</h3><ul class="list">${pastCrowns.map((p) => `<li><a href="/crown/${p.date}/">#${dayNumber(p.date)} · ${shortDate(p.date)}</a> <span class="muted">${p.n}×${p.n} ${DIFF[p.d].toLowerCase()}</span></li>`).join('')}</ul></div>
<div><h3>Cryptic clues</h3><ul class="list">${pastClues.map((c) => `<li><a href="/cryptic-clue/${c.date}/">#${dayNumber(c.date)} · ${shortDate(c.date)}</a> <span class="muted">${esc(c.clue)} ${esc(c.en)}</span></li>`).join('')}</ul></div></div>
<p><a href="/archive/">Every past puzzle</a></p>` : ''}
${appCard('logicgrids', 'home')}
${appCard('cryptic', 'home')}
${dataScript({ crown: crownData(crownP, crownLad), cryptic: crypticData(clue, clueLad) }, 'today')}`;
  return {
    path: '/', title, description,
    html: page({ path: '/', title, description, nav: '/', body, scripts: playScript,
      jsonld: { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: `${SITE.url}/` } }),
  };
}

// ---------------------------------------------------------------- archive + static

export function archivePage(crowns, clues) {
  const byDate = new Map();
  for (const p of crowns) byDate.set(p.date, { crown: p });
  for (const c of clues) byDate.set(c.date, { ...(byDate.get(c.date) || {}), clue: c });
  const dates = [...byDate.keys()].sort().reverse();
  const months = new Map();
  for (const d of dates) { const m = monthName(d); if (!months.has(m)) months.set(m, []); months.get(m).push(d); }
  // Clue types are hint 1 of each ladder, so they are shown only for clues at least two days old:
  // today's is live, and a visitor whose local date is still yesterday may be playing yesterday's.
  const last = clues.length ? clues[clues.length - 1].date : '';
  const typed = new Map(clues.filter((c) => last && c.date <= addDays(last, -2)).map((c) => [c.date, c.type]));
  const byType = new Map();
  for (const c of clues) if (typed.has(c.date)) { if (!byType.has(c.type)) byType.set(c.type, []); byType.get(c.type).push(c.date); }
  const practice = byType.size ? `<h2>Practise by clue type</h2>
<p>Cryptic clues more than a day old, grouped by type. Pick one type and work through it until the pattern sticks.</p>
<ul class="list">${[...byType].sort((a, b) => b[1].length - a[1].length).map(([t, ds]) => `<li><b>${esc(t)}</b> (${ds.length}): ${ds.slice().reverse().map((d) => `<a href="/cryptic-clue/${d}/">#${dayNumber(d)}</a>`).join(', ')}</li>`).join('')}</ul>${guideLink('cryptic-crossword-indicators', 'the indicators guide') ? `\n<p class="small">How to recognise each type: ${guideLink('cryptic-crossword-indicators', 'the indicators guide')}.</p>` : ''}` : '';
  const title = 'Puzzle Archive: Every Daily Crown Grid and Cryptic Clue';
  const description = 'Every Puzzle Rung daily puzzle so far: the crown logic grids and the cryptic clues, by date, each with its hints. Free to play any day.';
  const body = `<h1>Puzzle archive</h1>
<p class="lead">Every daily puzzle so far, newest first. Each one keeps its hints.</p>
${practice}
${[...months].map(([m, ds]) => `<h2>${m}</h2><table><tr><th>Date</th><th>Crown grid</th><th>Cryptic clue</th></tr>
${ds.map((d) => { const e = byDate.get(d); return `<tr><td>${weekday(d).slice(0, 3)} ${shortDate(d)}</td><td>${e.crown ? `<a href="/crown/${d}/">#${dayNumber(d)} ${e.crown.n}×${e.crown.n} ${DIFF[e.crown.d].toLowerCase()}</a>` : '—'}</td><td>${e.clue ? `<a href="/cryptic-clue/${d}/">${esc(e.clue.clue)} ${esc(e.clue.en)}</a>${typed.has(d) ? `<br><span class="small muted">${esc(typed.get(d))}</span>` : ''}` : '—'}</td></tr>`; }).join('\n')}</table>`).join('\n')}`;
  return { path: '/archive/', title, description, html: page({ path: '/archive/', title, description, nav: '/archive/', body }) };
}

/** A 5x5 made for the technique page (not a daily grid): one solution, and its solve uses all five techniques.
 *  test/puzzles.test.mjs checks both. */
export const TEACHING_GRID = { n: 5, regions: [...'1100212202222224222344333'].map(Number), solution: [3, 0, 2, 4, 1] };

/** How often each kind of step is needed, by level, over every grid in the bank (counts only: no answers). */
function techniqueTable(bank) {
  const rows = [0, 1, 2].map((d) => {
    const grids = bank.filter((p) => p.d === d);
    if (!grids.length) return '';
    let one = 0;
    const need = { confinement: 0, touchesAll: 0, groupConfinement: 0 };
    for (const p of grids) {
      const size = new Array(p.n).fill(0);
      for (const g of p.regions) size[g]++;
      if (Math.min(...size) === 1) one++;
      const used = new Set(solveSteps(p.n, p.regions).map((x) => x.technique));
      for (const t of Object.keys(need)) if (used.has(t)) need[t]++;
    }
    const pc = (x) => `${Math.round((x / grids.length) * 100)}%`;
    return `<tr><td>${DIFF[d]}</td><td>${pc(one)}</td><td>${pc(need.confinement)}</td><td>${pc(need.touchesAll)}</td><td>${pc(need.groupConfinement)}</td></tr>`;
  }).join('');
  return `<h2 id="how-often">Which steps will you need?</h2>
<p>We ran our solver over all ${bank.length} daily grids we have made, published and still to come, always letting it take the easiest step it could find. The table shows the share of grids at each level that needed each kind of step at least once:</p>
<table><tr><th>Level</th><th>Has a one-cell area</th><th>Confine&shy;ment</th><th>Touches all</th><th>Group</th></tr>${rows}</table>
<p>So look for a one-cell area first: it is a free crown. On a hard grid, expect to need a group of two or three areas (or lines) at some point, so when the easy steps run out, look for one.</p>`;
}

/** Five techniques, each pictured at the first moment it is needed in one of our real grids. */
export function techniquesPage(crowns, bank = crowns) {
  const want = ['crownBlocks', 'lastSpot', 'confinement', 'touchesAll', 'groupConfinement'];
  const found = {};
  for (const p of crowns) {
    const s = new LogicState(p.n, p.regions);
    const steps = solveSteps(p.n, p.regions);
    for (const d of steps) {
      if (!found[d.technique] && want.includes(d.technique) && (d.eliminate.length || d.place.length)) {
        found[d.technique] = { p, svg: stepSvg(p, s, d, `Grid #${dayNumber(p.date)}: ${explain(d, p.n)}`), text: explain(d, p.n) };
      }
      s.apply(d);
    }
    if (want.every((t) => found[t])) break;
  }
  const blurb = {
    crownBlocks: ['Crown blocks', 'Once a crown is down, its row, its column, its area and the eight cells around it can hold no other crown. Mark them all with dots straight away: most of the board clears this way.'],
    lastSpot: ['Last open cell', 'When a row, a column or an area has only one cell left without a dot, the crown must go there.'],
    confinement: ['Confinement', 'If every open cell of an area lies in one row (or column), that area will use up that row\'s crown, so every other cell of the row is out. It works the other way too: a line whose open cells all belong to one area.'],
    touchesAll: ['Touches all', 'Try a cell in your head: if a crown there would rule out every open cell of some row, column or area, that crown is impossible. Dot it.'],
    groupConfinement: ['Group confinement', 'Two areas whose open cells all sit in the same two rows will take both of those rows\' crowns, so no other area can use those rows. The same works with three areas in three lines, or lines inside areas.'],
  };
  const demo = solvePictures(TEACHING_GRID, 'The small grid solved', true);
  const quiet = demo.out.findIndex((o) => o.technique === 'lastSpot'); // steps before the first crown
  const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const title = 'How to Solve Crown Puzzles: a Worked Grid, 5 Techniques';
  const description = 'A small crown puzzle solved one picture at a time, then the five logic steps that solve every grid, the mistakes to avoid and what to do when stuck.';
  const body = `<h1>How to solve crown puzzles</h1>
<p class="lead">Every daily grid here can be finished with five kinds of step, and never needs a guess. These are the same steps our "Next step" button and our hints use. First comes a small grid solved from start to finish, then each step on its own.</p>
<h2>The rules</h2>
<p>Put one crown in every row, every column and every coloured area. Crowns never touch each other, not even at a corner. These are the classic one-star Star Battle rules, and every technique below follows from them.${guideLink('star-battle-puzzle', 'the Star Battle puzzle guide') ? ` To watch all of it come together on one grid, see ${guideLink('star-battle-puzzle', 'the Star Battle puzzle guide')}, which solves an easy 7×7 grid one picture at a time.` : ''}</p>
<h2 id="worked">A small grid, solved step by step</h2>
<p>This 5×5 grid has one solution, and it needs all five techniques. Try it on paper first. It has ${COUNT[TEACHING_GRID.n]} rows, ${COUNT[TEACHING_GRID.n]} columns and ${COUNT[TEACHING_GRID.n]} areas, so it takes ${COUNT[TEACHING_GRID.n]} crowns.</p>
${stepSvg(TEACHING_GRID, new LogicState(TEACHING_GRID.n, TEACHING_GRID.regions), { focus: [], eliminate: [], place: [] }, 'A 5 by 5 crown grid with five coloured areas, before the first step', true)}
<p>In the pictures below, a blue outline marks the cells the reason is about, a red cross is a cell that step rules out, a green ring is the crown it places, and grey dots are cells already ruled out. The numbers count rows down and columns across.</p>
<ol class="list">${demo.out.map((o) => `<li><p><b><a href="#${o.technique}">${blurb[o.technique][0]}</a>.</b> ${esc(o.text)}</p>${o.svg}</li>`).join('\n')}</ol>
<p><b>Solved.</b> One crown in every row, column and area, and no two touching:</p>
${demo.solved}
<p>Look at how it went: the first ${COUNT[quiet]} steps placed no crown at all. They only crossed cells out, and then all ${COUNT[TEACHING_GRID.n]} crowns fell one after another. That is normal. When you can't see where a crown goes, look for where one can't.</p>
<h2>The five techniques, one by one</h2>
<p>Each picture here is a real moment from one of our daily grids.</p>
${want.filter((t) => found[t]).map((t, i) => `<h3 id="${t}">${i + 1}. ${blurb[t][0]}</h3>
<p>${esc(blurb[t][1])}</p>
${found[t].svg}
<p class="small muted">From <a href="/crown/${found[t].p.date}/">grid #${dayNumber(found[t].p.date)}</a>: ${esc(found[t].text)}</p>`).join('\n')}
<h2>Order of attack</h2>
<ol class="list"><li>Look for an area with a single cell: its crown is free. Then look for areas squeezed into one row or column (confinement).</li><li>Every time you place a crown, dot everything it blocks.</li><li>Scan rows, columns and areas for a last open cell.</li><li>When nothing is left, test cells that touch a nearly full area (touches all).</li><li>On hard grids, look for two or three areas that share the same lines (group confinement).</li></ol>
${techniqueTable(bank)}
<h2>Common mistakes</h2>
<ul class="list"><li><b>Two crowns touching at a corner.</b> Rows, columns and areas can all look right while two crowns sit diagonally next to each other. Dot all eight cells around every crown.</li>
<li><b>Dotting only the area.</b> A new crown closes its whole row and its whole column too.</li>
<li><b>Reading areas but not lines.</b> The small grid above starts from a row: every cell of row 3 is in one area. Check rows and columns as well as areas.</li>
<li><b>Guessing.</b> A wrong guess often looks fine until the last two crowns. If you did guess, clear back to the last crown you can give a reason for.</li></ul>
<h2>Questions</h2>
<h3>Which technique should I look for first?</h3><p>A one-cell area, which is a crown straight away, then confinement: areas squeezed into one row or column. Dot everything each new crown blocks, and scan for a last open cell.</p>
<h3>Do I ever need to guess?</h3><p>No. Every grid here has exactly one solution, and a solver checked that these five kinds of step reach it. If you are stuck, a sure step exists that you haven't seen yet.</p>
<h3>Why do the late-week grids feel harder?</h3><p>They are bigger (9×9 on Friday and Saturday), and the hard grids (Thursday and Saturday) need group confinement, which asks you to look at two or three areas at once.</p>
<h3>Where can I practise?</h3><p>Monday's 7×7 easy grids are the gentlest. Every past grid is in the <a href="/archive/">archive</a>, each with its own hint ladder.</p>
<p><a class="btn p" href="/crown/">Try today's grid</a></p>
${appCard('logicgrids', 'how-to')}`;
  return { path: '/how-to-solve-crown-puzzles/', title, description, html: page({ path: '/how-to-solve-crown-puzzles/', title, description, nav: '/how-to-solve-crown-puzzles/', body }) };
}

export function aboutPage() {
  const title = 'About Puzzle Rung: Our Daily Puzzles and How Hints Work';
  const description = 'Who makes Puzzle Rung, where the daily crown grids and cryptic clues come from, and how every hint is checked before it is published.';
  const body = `<h1>About ${SITE.name}</h1>
<p>${SITE.name} is made by Ideal Intelligence, a small studio that makes puzzle and learning apps, including Logic Grids and Cryptic Daily.</p>
<h2>Where the puzzles come from</h2>
<p><b>Crown grids</b> come from the same generator as our Logic Grids app, with seeds of their own, so the web grid is never the app's grid. Before a grid is published, a solver proves it has exactly one solution and that logic alone reaches it.</p>
<p><b>Cryptic clues</b> come from the clue bank behind our Cryptic Daily app. Each clue is stored with its wordplay spelled out, and a checker proves the wordplay: the letters of an anagram, the hidden word, every abbreviation. A separate fairness review scores what a letter check can't, such as whether a synonym or an indicator is fair; only clues rated 4 or 5 out of 5 are used.</p>
<h2>How hints are checked</h2>
<p>Hints are built from the puzzle's own proof: the solver's sure steps for a grid, the clue's checked wordplay for a cryptic. Before anything goes live, a second program checks every hint ladder: no hint before the last gives the answer away, each hint says more than the one before, and every fact in a hint is true for the real answer. A ladder that fails is not published.</p>
<h2>Other puzzles</h2>
<p>We only publish puzzles we make ourselves. We don't publish hints or answers for other companies' games.</p>
<h2>Contact</h2>
<p>contact@idealailabs.com</p>`;
  return { path: '/about/', title, description, html: page({ path: '/about/', title, description, body }) };
}

export function privacyPage() {
  const title = 'Privacy: What Puzzle Rung Collects';
  const description = 'Puzzle Rung counts visits with Google Analytics and runs no ads. Your puzzle progress stays in your own browser.';
  const body = `<h1>Privacy</h1>
<p>Last updated December 12, 2026.</p>
<ul class="list"><li>No ads, no accounts.</li><li>We use Google Analytics to count visits: which pages are viewed, the rough country and the type of device. We don't run ads or sell data. In the EU, UK and Switzerland it runs without analytics cookies. Elsewhere Google Analytics may set its own cookies; we set no other cookies.</li><li>Your progress on each puzzle (marks, time, hints opened) is saved in your own browser's local storage so you can come back to it. It never leaves your device. Clearing your browser data removes it.</li><li>Our host (Render) keeps standard server logs, such as IP addresses, for security.</li><li>Links to the App Store and Google Play carry a campaign tag, so the stores can tell us how many people came from this site. They don't tell us who you are.</li></ul>
<p>Questions: contact@idealailabs.com</p>`;
  return { path: '/privacy/', title, description, html: page({ path: '/privacy/', title, description, body }) };
}

export function notFoundPage() {
  const title = 'Page Not Found | Puzzle Rung';
  const description = 'This page does not exist. Today\'s crown grid and cryptic clue are on the home page.';
  const body = `<h1>Page not found</h1><p>That page doesn't exist, or that day's puzzle isn't out yet.</p><p><a class="btn p" href="/">Today's puzzles</a> <a class="btn" href="/archive/">Archive</a></p>`;
  return { path: '/404.html', title, description, html: page({ path: '/404.html', title, description, body, noindex: true }) };
}

export { AREA_NAMES, APPS };
