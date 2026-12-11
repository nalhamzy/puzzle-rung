import { DAY1, PUBLISH_HOUR_UTC } from './config.mjs';

const MS_DAY = 86400000;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const parse = (ymd) => new Date(`${ymd}T00:00:00Z`);
export const ymd = (d) => d.toISOString().slice(0, 10);
export const addDays = (s, k) => ymd(new Date(parse(s).getTime() + k * MS_DAY));

/** The newest date whose pages may be live at `now`. */
export function publishedThrough(now = new Date()) {
  return ymd(new Date(now.getTime() - PUBLISH_HOUR_UTC * 3600000));
}

/** Puzzle number: day 1 = DAY1. */
export const dayNumber = (s) => Math.round((parse(s) - parse(DAY1)) / MS_DAY) + 1;

export function longDate(s) {
  const d = parse(s);
  return `${DAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}
export function mediumDate(s) {
  const d = parse(s);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}
export function shortDate(s) {
  const d = parse(s);
  return `${MONTHS[d.getUTCMonth()].slice(0, 3)} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}
export const monthName = (s) => { const d = parse(s); return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
export const weekday = (s) => DAYS[parse(s).getUTCDay()];
