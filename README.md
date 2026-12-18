# Puzzle Rung

A free daily puzzle site: one **crown grid** (a one-star Star Battle logic grid) and one **cryptic crossword clue** every day, each with a hint ladder. The ladder gives a little more with each step (where to start, a sure step, the first crown; or clue type, definition, wordplay, first letter), and the answer comes last. Both puzzles are the studio's own. Links go to Logic Grids, Cryptic Daily and SpellBee with campaign tags.

Live: https://puzzle-rung.onrender.com (Render static site, free plan). "Puzzle Rung" is a working name; no domain is bought.

Plan, terms check and logs live in the studio monorepo: `ops/growth/puzzle-hints/`.

## Why our own puzzles only

The first idea was hint pages for other companies' daily games. Their terms forbid it: the New York Times terms (Jan 2026) bar automated collection and any publishing of their content without written consent, and the LinkedIn User Agreement bars scraping and redistributing anything from its services. So the site publishes **only puzzles the studio made**. Never add another company's puzzle text, grid or game name. A test fails the build if a page names Wordle, NYT, LinkedIn, Queens, Strands or Connections.

## Commands

```
node --test                                  # 22 tests, about 8 s, no network
node src/build.mjs                           # writes dist/ for "now" (04:00 UTC rollover)
NOW=2027-01-15T05:00:00Z node src/build.mjs  # build as if it were another time
OUT=some/folder node src/build.mjs           # write somewhere else
node tools/serve.mjs                         # look at dist/ on http://localhost:8787 (DIR=, PORT=)
node tools/check-live.mjs                    # is today's page live? how many days of puzzles left?
node tools/indexnow.mjs --today              # tell Bing & co. about today's pages (after the deploy)
```

Render runs `node --test && node src/build.mjs`, so a failing test or a refused build leaves yesterday's site live.

## The daily publish

- A new day goes live at **04:00 UTC** (11 pm Eastern / 8 pm Pacific the evening before; 4 am London). Day 1 (#1) is 2026-12-05.
- **Now:** the Windows task "Puzzle Rung daily publish" on the studio PC runs `IdealIntelligenceMobileApps/ops/growth/puzzle-hints/rebuild.ps1` at 08:05, 12:05 and 20:05 Oman time (04:05, 08:05, 16:05 UTC), and at the next start if the PC was off. Each run asks `tools/check-live.mjs` whether today's pages are live and only then asks Render (API, service `srv-dce0d9afngtc73b8v6mg`) to deploy again, so extra runs cost no build minutes. Log: `%LOCALAPPDATA%\puzzle-rung-rebuild.log`.
- **Later, without the PC:** `tools/daily-publish.yml` is a GitHub Actions workflow (04:07 UTC) that pushes an empty "publish" commit, which makes Render rebuild; no secrets needed. It is not installed because the studio's `gh` token has no `workflow` scope. To install: `gh auth refresh -h github.com -s workflow`, then `mkdir .github/workflows && git mv tools/daily-publish.yml .github/workflows/daily.yml`, commit, push. The Windows task then becomes a backup that does nothing on days the workflow worked.
- Even with no rebuild, the home page stays current: its script compares the visitor's local date with the build date and, if they differ, takes that day's puzzle and hints from `/data/upcoming.json` (yesterday through 60 days ahead, all checked). Only the day pages and the sitemap need the rebuild.
- The studio's `puzzle-rung-seo-daily` scheduled task checks the live site every day and logs to `ops/growth/puzzle-hints/daily-log.md`.

## How a hint gets published

Every rung comes from the puzzle's own proof; no AI writes any published text.

- **Crown grid**: the JS port of the Logic Grids engine (`src/crown/engine.mjs`, same deductions and same wording as the app's hint button) solves the grid in sure steps. Rung 1 names the area or line to start with, rung 2 is the first sure step, rung 3 the steps up to the first crown, last the full solution.
- **Cryptic clue**: built from the clue's validated annotation (definition, pieces, indicators).
- Every rung declares the facts it reveals. `src/hints/check.mjs` re-proves them from the solution or the validated clue, separately from the builder, and refuses:
  - **leaks**: the answer anywhere before the last rung, as a word, spelled out (A-B-O-U-T), run inside a longer word ("alternate" holds ALTER) or hidden in capitals;
  - **weak ladders**: a rung that reveals nothing new, or (crown) settles no more cells than the one before, or gives the whole solution before the last rung;
  - **wrong facts**: a crown not in the solution, a cross on a crown cell, a start hint that isn't a real first step, a wrong clue type, length, definition, definition end, wordplay phrase not in the clue, wrong first letter, wrong answer.
- A day whose ladder fails is **left off** (logged as `LEFT OFF`), never published.
- The build also refuses: a title over 60 characters, a description over 155, two pages with the same title, `undefined`/`NaN`/`[object Object]` on a page, a page without exactly one h1, a cryptic answer in a title or description, inline CSS over 15 KB, fewer than 30 checked days ahead.
- Answers are in the HTML only base64-encoded and reversed; ladders carry `data-nosnippet` so search results don't show hints.

## The puzzles (data/)

- `data/crown.json`: 392 grids, 2026-12-05 to 2027-12-31. Made by `tools/gen-crown.dart` with the Logic Grids engine (read straight from the monorepo, never changed), seeds `910000000000 + yyyymmdd`, so they never match the app's daily or its 300 Journey levels. Each grid has exactly one solution and is solvable by logic alone. Sizes by weekday: Mon 7×7 easy, Tue 7×7 medium, Wed 8×8 medium, Thu 8×8 hard, Fri 9×9 medium, Sat 9×9 hard, Sun 8×8 medium. Append-only: a published grid never changes.
- `data/cryptic.json`: 366 clues, 2026-12-05 to 2027-12-05. The same clue of the day as the Cryptic Daily site (one clue for everyone), exported by `tools/export-cryptic.py` from the app's approved clue bank and re-checked with the Cryptic validator.

To add days (do it when `check-live` says under 90 days are left):

```
cd C:\Users\PC\Documents\GitHub\IdealIntelligenceMobileApps\apps\logicgrids
dart run C:\Users\PC\Documents\GitHub\puzzle-rung\tools\gen-crown.dart 2028-01-01 2028-12-31
cd C:\Users\PC\Documents\GitHub\puzzle-rung
python -X utf8 tools/export-cryptic.py      # after the Cryptic Daily list grows
node --test
```

## Pages

| Path | What it is |
|---|---|
| `/` | Today's grid and clue, both playable, with hint buttons |
| `/crown/` and `/crown/<date>/` | Crown hub (this week) and one page per day: playable grid, 4-rung ladder, about this grid |
| `/cryptic-clue/` and `/cryptic-clue/<date>/` | Clue hub and one page per day: answer box, 5-rung ladder |
| `/archive/` | Every published day |
| `/how-to-solve-crown-puzzles/` | The five solving techniques, each drawn on a real grid |
| `/guides/` and `/guides/<slug>/` | Evergreen how-to guides, one module each in `src/guides/` (format in the header of `src/guides.mjs`). A guide goes live on its `published` date; other pages link to it only from then (`guideLink` in `src/layout.mjs`). Worked examples are at least two days old (a test checks) |
| `/about/`, `/privacy/` | Who runs it (contact@idealailabs.com); Google Analytics counts visits, no ads, progress in the browser only |

## Settings (Render environment)

| Name | What |
|---|---|
| `NODE_VERSION` | `22` |
| `SITE_URL` | `https://puzzle-rung.onrender.com` (change when a domain is bought) |
| `GSC_TOKEN` | Search Console HTML-tag token, printed on `/` only |
| `APPSTORE_PT` | App Store provider token for campaign links; defaults to the studio's `118712129` (read in App Store Connect 2026-12-11) |

## Money and decisions that need the owner

Buying a domain, any ad or affiliate account, posting off the site, or changing our apps or store listings all wait for the owner's yes. The keep/stop line is in `ops/growth/puzzle-hints/PLAN.md`.
