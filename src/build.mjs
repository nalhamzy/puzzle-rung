// Builds the static site into dist/. No network, no dependencies.
//   node src/build.mjs                 # publishes every day up to today (04:00 UTC rollover)
//   NOW=2026-12-20T05:00:00Z node src/build.mjs   # pretend it is another time (tests, previews)
//   OUT=some/dir node src/build.mjs    # another output folder
// It refuses to finish (exit 1) if a page breaks a rule: title > 60 or description > 155 characters,
// an answer in a title or description, undefined/NaN on a page, duplicate titles, CSS over 15 KB,
// or fewer than 30 days of checked puzzles left in the buffer.
// A puzzle whose hint ladder fails the checker is left off that day (logged), never published.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DAY1, INDEXNOW_KEY, SITE, UPCOMING_DAYS } from './config.mjs';
import { CSS, AREA_COLORS } from './layout.mjs';
import { addDays, dayNumber, publishedThrough } from './dates.mjs';
import { countSolutions, gradeByLogic, isValidSolution, parsePuzzle } from './crown/engine.mjs';
import { crownLadder, crypticLadder } from './hints/ladders.mjs';
import { checkCrownLadder, checkCrypticLadder, spoilsInMeta } from './hints/check.mjs';
import * as P from './pages.mjs';
import { GUIDES, guidePage, guideProblems, guidesHub, kit } from './guides.mjs';
import { setLiveGuides } from './layout.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIFF = ['easy', 'medium', 'hard'];

export function loadData() {
  const crowns = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/crown.json'), 'utf8')).days.map(parsePuzzle);
  const clues = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/cryptic.json'), 'utf8')).days;
  return { crowns, clues };
}

/** Every check a crown day must pass before anything about it is published. */
export function vetCrown(p) {
  const errs = [];
  if (!isValidSolution(p.n, p.regions, p.solution)) errs.push('invalid solution');
  if (countSolutions(p.n, p.regions) !== 1) errs.push('not exactly one solution');
  if (gradeByLogic(p.n, p.regions) == null) errs.push('not solvable by logic alone');
  const ladder = errs.length ? null : crownLadder(p);
  if (!ladder) errs.push('no ladder');
  else errs.push(...checkCrownLadder(p, ladder));
  return { ok: !errs.length, errs, ladder };
}

export function vetClue(c) {
  const ladder = crypticLadder(c);
  const errs = checkCrypticLadder(c, ladder);
  return { ok: !errs.length, errs, ladder };
}

export function build({ now = new Date(), out = path.join(ROOT, 'dist'), quiet = false } = {}) {
  const log = quiet ? () => {} : console.log;
  const through = publishedThrough(now);
  const { crowns, clues } = loadData();
  const problems = [], skipped = [];

  const vetted = (list, vet, kind) => list.filter((x) => x.date >= DAY1 && x.date <= through).map((x) => {
    const v = vet(x);
    if (!v.ok) { skipped.push(`${kind} ${x.date}: ${v.errs.join('; ')}`); return null; }
    return { ...x, ladder: v.ladder };
  }).filter(Boolean);
  const pubCrowns = vetted(crowns, vetCrown, 'crown');
  const pubClues = vetted(clues, vetClue, 'cryptic');
  if (!pubCrowns.length || !pubClues.length) throw new Error(`nothing to publish through ${through}`);

  const liveGuides = GUIDES.filter((g) => g.published && g.published <= through);
  for (const g of GUIDES) for (const e of guideProblems(g)) problems.push(`guide ${g.file}: ${e}`);
  setLiveGuides(liveGuides.map((g) => g.slug));

  const todayCrown = pubCrowns[pubCrowns.length - 1], todayClue = pubClues[pubClues.length - 1];
  const ctxC = { first: pubCrowns[0].date, last: todayCrown.date }, ctxQ = { first: pubClues[0].date, last: todayClue.date };
  const pages = [
    P.homePage(todayCrown, todayCrown.ladder, todayClue, todayClue.ladder, pubCrowns.slice(-6, -1).reverse(), pubClues.slice(-6, -1).reverse()),
    P.crownHub(todayCrown, pubCrowns.slice(-30).reverse(), ctxC),
    P.crypticHub(todayClue, pubClues.slice(-30).reverse()),
    P.archivePage(pubCrowns, pubClues),
    P.techniquesPage(pubCrowns.length >= 20 ? pubCrowns : crowns.slice(0, 40), crowns),
    P.aboutPage(), P.privacyPage(),
    ...pubCrowns.map((p) => P.crownDayPage(p, p.ladder, ctxC)),
    ...pubClues.map((c) => P.crypticDayPage(c, c.ladder, ctxQ)),
    ...(liveGuides.length ? [guidesHub(liveGuides), ...liveGuides.map((g) => guidePage(g, kit(pubCrowns, pubClues)))] : []),
  ];
  const notFound = P.notFoundPage();

  // ---- page rules
  const titles = new Map();
  for (const pg of [...pages, notFound]) {
    if (pg.title.length > 60) problems.push(`${pg.path}: title ${pg.title.length} chars: ${pg.title}`);
    if (pg.description.length > 155) problems.push(`${pg.path}: description ${pg.description.length} chars`);
    if (titles.has(pg.title)) problems.push(`${pg.path}: same title as ${titles.get(pg.title)}`);
    titles.set(pg.title, pg.path);
    if (/\bundefined\b|\bNaN\b|\[object Object\]|Infinity/.test(pg.html)) problems.push(`${pg.path}: undefined/NaN on the page`);
    if ((pg.html.match(/<h1[\s>]/g) || []).length !== 1) problems.push(`${pg.path}: needs exactly one h1`);
    if (pg.answer && (spoilsInMeta(pg.title, pg.answer) || spoilsInMeta(pg.description, pg.answer))) problems.push(`${pg.path}: answer in title or description`);
  }
  const cssBytes = Buffer.byteLength(CSS + AREA_COLORS.map((c, i) => `.a${i}{background:${c}}`).join(''));
  if (cssBytes > 15000) problems.push(`inline CSS is ${cssBytes} bytes`);

  // ---- buffer: checked puzzles for the days after today (the page script's safety net)
  const upcoming = [];
  for (let k = -1; k <= UPCOMING_DAYS; k++) {
    const date = addDays(through, k);
    const p = crowns.find((x) => x.date === date), c = clues.find((x) => x.date === date);
    if (!p || !c) continue;
    const vp = vetCrown(p), vc = vetClue(c);
    if (!vp.ok || !vc.ok) continue;
    const rungs = (lad) => lad.rungs.slice(0, -1).map((r) => ({ t: r.title, x: r.text, ...(r.list ? { l: r.list } : {}) }));
    upcoming.push({
      date,
      crown: { ...P.crownData(p, vp.ladder), level: DIFF[p.d], live: date <= through, ladder: rungs(vp.ladder) },
      cryptic: { ...P.crypticData(c, vc.ladder), clue: c.clue, en: c.en, live: date <= through, ladder: rungs(vc.ladder) },
    });
  }
  const ahead = upcoming.filter((u) => u.date > through).length;
  if (ahead < 30) problems.push(`only ${ahead} checked days left in the buffer: generate more (tools/gen-crown.dart, tools/export-cryptic.py)`);

  if (problems.length) {
    console.error('BUILD REFUSED:\n- ' + problems.join('\n- '));
    if (!quiet) process.exitCode = 1;
    return { ok: false, problems, skipped, pages };
  }

  // ---- write
  fs.rmSync(out, { recursive: true, force: true });
  const write = (rel, body) => { const f = path.join(out, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body); };
  const areaCss = AREA_COLORS.map((c, i) => `.a${i}{background:${c}}`).join('');
  for (const pg of [...pages, notFound]) {
    const rel = pg.path === '/404.html' ? '404.html' : path.join(pg.path, 'index.html');
    write(rel, pg.html.replace('</style>', `${areaCss}</style>`));
  }
  for (const f of fs.readdirSync(path.join(ROOT, 'assets'))) write(path.join('assets', f), fs.readFileSync(path.join(ROOT, 'assets', f)));
  write('favicon.ico', fs.readFileSync(path.join(ROOT, 'assets/favicon.ico'))); // browsers and Googlebot ask for this path whatever the page says
  write('assets/engine.js', fs.readFileSync(path.join(ROOT, 'src/crown/engine.mjs')));
  write('assets/board.js', fs.readFileSync(path.join(ROOT, 'src/crown/board.mjs'), 'utf8').replace("'./engine.mjs'", "'./engine.js'"));
  write('data/upcoming.json', JSON.stringify({ built: now.toISOString(), through, days: upcoming }));
  write(`${INDEXNOW_KEY}.txt`, INDEXNOW_KEY);
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /data/\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
  // Google only trusts <lastmod> if it is true: articles and static pages carry the day their text was
  // edited, day pages their own day, and only the pages that really change every day carry today.
  const newestGuide = liveGuides.map((g) => g.updated || g.published).sort().pop();
  const lastmod = (pg) => pg.published || P.EDITED[pg.path] || (pg.path === '/guides/' && newestGuide) || (/\/(\d{4}-\d{2}-\d{2})\/$/.exec(pg.path)?.[1]) || through;
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((pg) => `  <url><loc>${SITE.url}${pg.path}</loc><lastmod>${lastmod(pg)}</lastmod></url>`).join('\n')}\n</urlset>\n`);

  log(`built ${pages.length} pages through ${through} (crown #${dayNumber(todayCrown.date)}, cryptic #${dayNumber(todayClue.date)}); buffer ${ahead} days ahead; css ${cssBytes} B`);
  for (const s of skipped) console.warn(`LEFT OFF: ${s}`);
  return { ok: true, problems, skipped, pages, through, ahead };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const now = process.env.NOW ? new Date(process.env.NOW) : new Date();
  build({ now, out: process.env.OUT ? path.resolve(process.env.OUT) : undefined });
}
