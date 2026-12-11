// Is today's puzzle live? Used by the daily routine and the fallback rebuild.
//   node tools/check-live.mjs        # exit 0 = today's two day pages are live, 2 = missing, 1 = error
// Also prints how many checked days are left in the data (regenerate when under 90).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE } from '../src/config.mjs';
import { publishedThrough } from '../src/dates.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const today = publishedThrough();
const lastOf = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8')).days.at(-1).date;
const daysTo = (d) => Math.round((Date.parse(d) - Date.parse(today)) / 86400000);
const lastCrown = lastOf('crown.json'), lastClue = lastOf('cryptic.json');
console.log(`today (04:00 UTC rollover): ${today}`);
console.log(`data left: crown to ${lastCrown} (${daysTo(lastCrown)} days), cryptic to ${lastClue} (${daysTo(lastClue)} days)`);
if (Math.min(daysTo(lastCrown), daysTo(lastClue)) < 90) console.log('WARNING: under 90 days of puzzles left. Run tools/gen-crown.dart / tools/export-cryptic.py.');

let missing = 0;
for (const p of [`/crown/${today}/`, `/cryptic-clue/${today}/`, '/']) {
  try {
    const r = await fetch(SITE.url + p, { headers: { 'cache-control': 'no-cache' } });
    const body = r.ok ? await r.text() : '';
    const fresh = p !== '/' || body.includes(`"date":"${today}"`);
    console.log(`${r.status} ${fresh ? 'ok   ' : 'STALE'} ${SITE.url}${p}`);
    if (!r.ok || !fresh) missing++;
  } catch (e) { console.log(`ERR ${SITE.url}${p}: ${e.message}`); process.exitCode = 1; }
}
if (missing) process.exitCode = 2;
