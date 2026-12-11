// Board markup, shared by the build (static HTML) and the browser (when the page script swaps in
// another day's grid). Thick borders mark area edges; every cell is a button with a full label.
import { AREA_NAMES } from './engine.mjs';

export function boardMarkup(n, regions, id = 'board') {
  let cells = '';
  for (let i = 0; i < n * n; i++) {
    const r = Math.floor(i / n), c = i % n, g = regions[i];
    let cls = `c a${g}`;
    if (c < n - 1 && regions[i + 1] !== g) cls += ' rb';
    if (r < n - 1 && regions[i + n] !== g) cls += ' bb';
    cells += `<button type="button" class="${cls}" data-i="${i}" aria-label="Row ${r + 1}, column ${c + 1}, ${AREA_NAMES[g]} area, empty"></button>`;
  }
  return `<div class="board" id="${id}" style="--n:${n}" role="group" aria-label="${n} by ${n} crown grid">${cells}</div>`;
}
