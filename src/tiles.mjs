// Letter-tile diagrams for the wordplay guides: the pieces a clue gives (top row, each in its own
// colour) and the answer they make (bottom row, every letter coloured by the piece it came from).
// Everything is drawn from a clue's checked annotation; nothing is typed in by hand.
import { AREA_COLORS, esc } from './layout.mjs';

const S = 10, GAP = 8, ROW2 = 24;

/**
 * groups: [{ text: 'HEEL' }, ...] in the order shown on the top row.
 * result: [{ ch: 'W', g: 0 }, ...] the answer's letters, each with the index of its group.
 * label: the accessible description.
 */
export function tilesSvg(groups, result, label) {
  const topW = groups.reduce((w, g) => w + g.text.length * S, 0) + (groups.length - 1) * GAP;
  const botW = result.length * S;
  const W = Math.max(topW, botW);
  const tile = (x, y, ch, gi) => `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${AREA_COLORS[gi % AREA_COLORS.length]}" stroke="#1b1b2f" stroke-width=".5"/><text x="${x + S / 2}" y="${y + 7.3}" text-anchor="middle" font-size="7" font-family="ui-monospace,Consolas,monospace" font-weight="700" fill="#1b1b2f">${esc(ch)}</text>`;
  let out = '', x = (W - topW) / 2;
  groups.forEach((g, gi) => {
    if (gi) { out += `<text x="${x - GAP / 2}" y="7.5" text-anchor="middle" font-size="8" style="fill:var(--mut)">+</text>`; }
    for (const ch of g.text) { out += tile(x, 0, ch, gi); x += S; }
    x += GAP;
  });
  out += `<path d="M${W / 2} ${S + 3}v${ROW2 - S - 6}" style="stroke:var(--mut)" stroke-width=".8"/><path d="M${W / 2 - 2} ${ROW2 - 5}l2 2.5l2-2.5" fill="none" style="stroke:var(--mut)" stroke-width=".8"/>`;
  let bx = (W - botW) / 2;
  for (const r of result) { out += tile(bx, ROW2, r.ch, r.g); bx += S; }
  return `<svg class="diagram" viewBox="-1 -1 ${W + 2} ${ROW2 + S + 2}" role="img" aria-label="${esc(label)}">${out}</svg>`;
}

/** Pieces in a row (a charade): the answer is the pieces' letters joined in order. */
export function charadeTiles(c) {
  const groups = (c.pieces || []).map((p) => ({ text: p.text }));
  const result = groups.flatMap((g, gi) => [...g.text].map((ch) => ({ ch, g: gi })));
  if (result.map((r) => r.ch).join('') !== c.a) return '';
  return tilesSvg(groups, result, `${groups.map((g) => g.text).join(' + ')} makes ${c.a}`);
}

/**
 * One piece inside another (a container). Returns { outer, inner, at } where at is the gap the inner
 * piece goes into (letters of outer before it), or null if the pieces don't make the answer.
 */
export function containerSplit(c) {
  const ps = c.pieces || [];
  if (ps.length !== 2) return null;
  for (const [o, i] of [[0, 1], [1, 0]]) {
    const outer = ps[o].text, inner = ps[i].text;
    for (let at = 1; at < outer.length; at++) {
      if (outer.slice(0, at) + inner + outer.slice(at) === c.a) return { outer: ps[o], inner: ps[i], at };
    }
  }
  return null;
}

export function containerTiles(c) {
  const sp = containerSplit(c);
  if (!sp) return '';
  const { outer, inner, at } = sp;
  const result = [...outer.text.slice(0, at)].map((ch) => ({ ch, g: 0 }))
    .concat([...inner.text].map((ch) => ({ ch, g: 1 })), [...outer.text.slice(at)].map((ch) => ({ ch, g: 0 })));
  return tilesSvg([{ text: outer.text }, { text: inner.text }], result, `${inner.text} goes inside ${outer.text}: ${c.a}`);
}
