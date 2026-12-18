// The build's page rules, the 04:00 UTC rollover, and the trademark rule.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build, loadData } from '../src/build.mjs';
import { addDays, publishedThrough } from '../src/dates.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'pr-build-'));

test('rollover: a new day goes live at 04:00 UTC', () => {
  assert.equal(publishedThrough(new Date('2026-12-12T03:59:00Z')), '2026-12-11');
  assert.equal(publishedThrough(new Date('2026-12-12T04:00:00Z')), '2026-12-12');
});

for (const when of ['2026-12-11T14:30:00Z', '2027-03-01T05:00:00Z']) {
  test(`build at ${when} passes every page rule`, () => {
    const out = tmp();
    try {
      const r = build({ now: new Date(when), out, quiet: true });
      assert.deepEqual(r.problems, []);
      assert.deepEqual(r.skipped, []);
      assert.ok(r.ok);
      assert.ok(r.ahead >= 30);
      for (const pg of r.pages) {
        assert.ok(pg.title.length <= 60, pg.path);
        assert.ok(pg.description.length <= 155, pg.path);
        // trademark rule: no other company's game names anywhere on our pages
        assert.ok(!/wordle|\bnyt\b|new york times|linkedin|\bqueens\b|strands|connections/i.test(pg.html), `${pg.path} names another game`);
      }
      for (const f of ['index.html', 'sitemap.xml', 'robots.txt', 'data/upcoming.json', 'assets/play.js', 'assets/engine.js', 'assets/board.js', 'assets/og.png', '404.html']) {
        assert.ok(fs.existsSync(path.join(out, f)), f);
      }
      const sitemap = fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8');
      assert.equal((sitemap.match(/<loc>/g) || []).length, r.pages.length);
    } finally { fs.rmSync(out, { recursive: true, force: true }); }
  });
}

test('sitemap dates follow the content; home links the live guides and the last days', () => {
  const at = (when) => {
    const out = tmp();
    try {
      assert.ok(build({ now: new Date(when), out, quiet: true }).ok);
      const xml = fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8');
      const dates = new Map([...xml.matchAll(/<loc>https?:\/\/[^/]+([^<]+)<\/loc><lastmod>([^<]+)/g)].map((m) => [m[1], m[2]]));
      return { dates, home: fs.readFileSync(path.join(out, 'index.html'), 'utf8') };
    } finally { fs.rmSync(out, { recursive: true, force: true }); }
  };
  const a = at('2026-12-19T05:00:00Z'), b = at('2026-12-20T05:00:00Z');
  const moved = [...a.dates.keys()].filter((p) => a.dates.get(p) !== b.dates.get(p));
  assert.deepEqual(moved.sort(), ['/', '/archive/', '/crown/', '/cryptic-clue/']);
  assert.ok(a.home.includes('href="/guides/hidden-word-clues/"') && a.home.includes('href="/crown/2026-12-18/"') && a.home.includes('href="/cryptic-clue/2026-12-14/"'));
  assert.ok(!a.home.includes('double-definition-clues'), 'not linked before 2026-12-23');
  assert.ok(at('2026-12-23T05:00:00Z').home.includes('href="/guides/double-definition-clues/"'));
});

test('cryptic answers never appear in day-page titles or descriptions', () => {
  const out = tmp();
  try {
    const r = build({ now: new Date('2027-03-01T05:00:00Z'), out, quiet: true });
    const days = r.pages.filter((pg) => pg.answer);
    assert.ok(days.length > 50);
    for (const pg of days) {
      const w = new RegExp(`\\b${pg.answer}\\b`, 'i');
      assert.ok(!w.test(pg.title) && !w.test(pg.description), pg.path);
    }
  } finally { fs.rmSync(out, { recursive: true, force: true }); }
});

test('guides: bad fields are refused, a good guide renders with one h1', async () => {
  const { guideProblems, guidePage, kit } = await import('../src/guides.mjs');
  assert.ok(guideProblems({ slug: 'Bad Slug', file: 'x.mjs', published: '12/11/2026' }).length >= 3);
  const g = {
    slug: 'example-guide', file: 'example-guide.mjs', published: '2026-12-11', title: 'Example Guide', description: 'An example.',
    h1: 'Example guide', lede: 'Lede.', body: (k) => `<p>${k.clues.length} clues</p>`, faq: [{ q: 'Q?', a: 'A.' }],
    sources: [{ name: 'S', url: 'https://example.org' }], related: ['/cryptic-clue/'], app: 'cryptic',
  };
  assert.deepEqual(guideProblems(g), []);
  const pg = guidePage(g, kit([], [{}, {}]));
  assert.equal(pg.path, '/guides/example-guide/');
  assert.equal((pg.html.match(/<h1[\s>]/g) || []).length, 1);
  assert.ok(pg.html.includes('<p>2 clues</p>') && pg.html.includes("Today's cryptic clue"));
});

test('guides never show the answer to today\'s or yesterday\'s puzzles', () => {
  const out = tmp();
  try {
    for (const when of ['2026-12-17T05:00:00Z', '2027-03-01T05:00:00Z']) {
      const r = build({ now: new Date(when), out, quiet: true });
      const { clues } = loadData();
      const days = [r.through, addDays(r.through, -1)];
      const guides = r.pages.filter((pg) => pg.path.startsWith('/guides/') && pg.path !== '/guides/');
      assert.ok(guides.length >= 4, when);
      for (const d of days) {
        const c = clues.find((x) => x.date === d);
        for (const pg of guides) {
          assert.ok(!pg.html.includes(`Answer: <b>${c.a}</b>`), `${pg.path} shows the ${d} answer`);
          assert.ok(!pg.html.includes(`/cryptic-clue/${d}/`) && !pg.html.includes(`/crown/${d}/`), `${pg.path} links the ${d} puzzle as an example`);
        }
      }
    }
  } finally { fs.rmSync(out, { recursive: true, force: true }); }
});

test('store links carry campaign tags Apple and Google accept', async () => {
  const { iosUrl, playUrl } = await import('../src/config.mjs');
  const u = new URL(iosUrl('cryptic', 'guide-a-very-long-guide-slug-that-goes-on-and-on'));
  assert.equal(u.searchParams.get('pt'), '118712129');
  assert.ok(u.searchParams.get('ct').startsWith('puzzlerung-') && u.searchParams.get('ct').length <= 40);
  assert.equal(u.searchParams.get('mt'), '8');
  const g = new URL(playUrl('logicgrids', 'home'));
  assert.equal(g.searchParams.get('referrer'), 'utm_source=puzzlerung&utm_medium=web&utm_campaign=home');
});

test('every guide builds on its publish date with a worked example from our own puzzles', async () => {
  const { GUIDES } = await import('../src/guides.mjs');
  const out = tmp();
  try {
    for (const g of GUIDES) {
      const r = build({ now: new Date(`${g.published}T05:00:00Z`), out, quiet: true });
      assert.deepEqual(r.problems, [], g.slug);
      const pg = r.pages.find((p) => p.path === `/guides/${g.slug}/`);
      assert.ok(pg, `${g.slug} is live on ${g.published}`);
      assert.ok(/href="\/(cryptic-clue|crown)\/\d{4}-\d{2}-\d{2}\/"/.test(pg.html), `${g.slug} links a past puzzle as a worked example on ${g.published}`);
      const before = build({ now: new Date(`${addDays(g.published, -1)}T05:00:00Z`), out, quiet: true });
      assert.ok(!before.pages.some((p) => p.path === `/guides/${g.slug}/` || p.html.includes(`/guides/${g.slug}/`)), `${g.slug} is neither live nor linked before ${g.published}`);
    }
  } finally { fs.rmSync(out, { recursive: true, force: true }); }
});

test('every page has one app bar on top, showing the app that matches the page', () => {
  const out = tmp();
  try {
    const r = build({ now: new Date('2026-12-13T12:00:00Z'), out, quiet: true });
    const shown = (html) => {
      const bar = html.slice(html.indexOf('<div class="appbar'), html.indexOf('<header class="top">'));
      return ['logicgrids', 'cryptic', 'spellbee'].filter((k) => bar.includes(`data-key="${k}"`));
    };
    for (const pg of r.pages) {
      assert.equal((pg.html.match(/<div class="appbar[ "]/g) || []).length, 1, pg.path);
      assert.ok(pg.html.indexOf('<div class="appbar') < pg.html.indexOf('<header class="top">'), pg.path);
      const want = /^\/(crown\/|how-to-solve-crown|guides\/star-battle)/.test(pg.path) ? ['logicgrids']
        : /^\/(cryptic-clue\/|guides\/(?!star-battle)[a-z])/.test(pg.path) ? ['cryptic'] : ['logicgrids', 'cryptic'];
      assert.deepEqual(shown(pg.html), want, pg.path);
    }
    const home = r.pages.find((p) => p.path === '/').html;
    assert.ok(home.includes('ct=puzzlerung-top-bar') && home.includes('utm_campaign%3Dtop-bar'));
  } finally { fs.rmSync(out, { recursive: true, force: true }); }
});
