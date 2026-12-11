// Puzzle Rung page script: plays the crown grid and the cryptic clue, opens hint rungs, shares
// results, and on the home page swaps in the visitor's own local day when it differs from the
// day the page was built for (the 60-day buffer in /data/upcoming.json).
// Progress lives in localStorage only (no cookies).
import { attacks, explain, nextHint } from './engine.js';
import { boardMarkup } from './board.js';

const dec = (s) => [...new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)))].reverse().join('');
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const localYmd = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const longDate = (s) => { const d = new Date(`${s}T00:00:00Z`); return `${DAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`; };

async function shareText(text, msg) {
  try {
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ text }); return; }
    await navigator.clipboard.writeText(text);
    msg.textContent = 'Result copied. Paste it anywhere.';
  } catch { /* cancelled */ }
}

/** Wires a hint ladder: counts first opens as hints, decodes the answer rung on demand. */
function wireLadder(ladder, data, state, onReveal) {
  if (!ladder) return;
  for (const d of ladder.querySelectorAll('details.rung')) {
    const k = +d.dataset.k;
    if (state.opened.includes(k)) d.open = true;
    d.addEventListener('toggle', () => {
      if (!d.open) return;
      if (!state.opened.includes(k)) { state.opened.push(k); state.save(); }
      if (d.hasAttribute('data-reveal')) {
        const p = d.querySelector('.rv');
        p.textContent = dec(data.rv);
        if (!d.querySelector('[data-act="show"]') && onReveal) {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'btn'; b.dataset.act = 'show'; b.textContent = onReveal.label;
          b.addEventListener('click', onReveal.run);
          d.appendChild(b);
        }
      }
    });
  }
}

/** Builds a ladder from buffer data (home page, when the day's own page isn't live yet). */
function ladderFromData(rungs, label) {
  const box = document.createElement('div');
  box.className = 'ladder';
  rungs.forEach((r, i) => {
    const d = document.createElement('details');
    d.className = 'rung'; d.dataset.k = String(i + 1);
    d.innerHTML = '<summary><span class="n"></span></summary><p></p>';
    d.querySelector('.n').textContent = `Hint ${i + 1}`;
    d.querySelector('summary').append(r.t);
    d.querySelector('p').textContent = r.x;
    if (r.l) { const ol = document.createElement('ol'); for (const x of r.l) { const li = document.createElement('li'); li.textContent = x; ol.appendChild(li); } d.appendChild(ol); }
    box.appendChild(d);
  });
  const d = document.createElement('details');
  d.className = 'rung'; d.dataset.k = String(rungs.length + 1); d.setAttribute('data-reveal', '');
  d.innerHTML = '<summary><span class="n">Answer</span></summary><p class="rv"></p>';
  d.querySelector('summary').append(label);
  box.appendChild(d);
  return box;
}

// ---------------------------------------------------------------- crown

function crownGame(root, data, ladder) {
  const n = data.n, regions = [...data.r].map(Number), solution = [...dec(data.s)].map(Number);
  const p = { n, regions, solution };
  const sol = new Set(solution.map((c, r) => r * n + c));
  const key = `pr:crown:${data.date}`;
  const sv = store.get(key) || {};
  const st = {
    marks: sv.marks && sv.marks.length === n * n ? sv.marks : new Array(n * n).fill(0),
    t: sv.t || 0, steps: sv.steps || 0, done: !!sv.done, revealed: !!sv.revealed, opened: sv.opened || [], ph: sv.ph || {},
    save() { store.set(key, { marks: this.marks, t: this.t, steps: this.steps, done: this.done, revealed: this.revealed, opened: this.opened, ph: this.ph }); },
  };
  const hintsUsed = () => st.steps + st.opened.filter((k) => k < 4).length;
  const board = root.querySelector('.board'), cells = [...board.querySelectorAll('.c')];
  const msg = root.querySelector('.msg'), timerEl = root.querySelector('.timer'), shareBox = root.querySelector('.share');
  const hist = [];
  let timer = null;
  const start = () => { if (!timer && !st.done) timer = setInterval(() => { st.t++; timerEl.textContent = fmt(st.t); if (st.t % 5 === 0) st.save(); }, 1000); };
  const stop = () => { clearInterval(timer); timer = null; };
  const clearFocus = () => cells.forEach((el) => el.classList.remove('f'));

  function render() {
    const crowns = [];
    st.marks.forEach((m, i) => { if (m === 2) crowns.push(i); });
    const bad = new Set();
    for (const a of crowns) for (const b of crowns) if (a < b && attacks(n, regions, a, b)) { bad.add(a); bad.add(b); }
    cells.forEach((el, i) => {
      const m = st.marks[i];
      el.classList.toggle('x', m === 1); el.classList.toggle('k', m === 2); el.classList.toggle('bad', bad.has(i));
      el.setAttribute('aria-label', el.getAttribute('aria-label').replace(/, (empty|dot|crown)$/, `, ${m === 2 ? 'crown' : m === 1 ? 'dot' : 'empty'}`));
    });
    timerEl.textContent = fmt(st.t);
  }
  function finish() {
    st.done = true; stop(); st.save();
    msg.className = 'msg ok';
    if (st.revealed) { msg.textContent = 'Here is the solution. A new grid comes tomorrow.'; return; }
    const h = hintsUsed();
    msg.textContent = `Solved in ${fmt(st.t)}${h ? ` with ${h} hint${h > 1 ? 's' : ''}` : ' with no hints'}!`;
    shareBox.hidden = false;
  }
  function checkSolved() {
    const crowns = st.marks.flatMap((m, i) => (m === 2 ? [i] : []));
    if (crowns.length === n && crowns.every((i) => sol.has(i))) { cells.forEach((el) => el.classList.add('done')); finish(); }
  }
  function setMark(i, v) {
    if (st.done) return;
    hist.push(st.marks.slice());
    st.marks[i] = v;
    if (v === 2 && !(i in st.ph)) st.ph[i] = hintsUsed() > 0 ? 1 : 0;
    start(); clearFocus(); msg.className = 'msg'; msg.textContent = '';
    render(); st.save(); checkSolved();
  }
  board.addEventListener('click', (e) => {
    const el = e.target.closest('.c'); if (!el) return;
    const i = +el.dataset.i; setMark(i, (st.marks[i] + 1) % 3);
  });
  board.addEventListener('keydown', (e) => {
    const el = e.target.closest('.c'); if (!el) return;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[e.key];
    if (step === undefined) return;
    const i = +el.dataset.i, j = i + step;
    if (j < 0 || j >= n * n || (Math.abs(step) === 1 && Math.floor(j / n) !== Math.floor(i / n))) return;
    e.preventDefault(); cells[j].focus();
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]'); if (!b) return;
    const act = b.dataset.act;
    if (act === 'undo' && hist.length && !st.done) { st.marks = hist.pop(); clearFocus(); render(); st.save(); }
    if (act === 'clear' && !st.done) { hist.push(st.marks.slice()); st.marks = new Array(n * n).fill(0); clearFocus(); render(); st.save(); }
    if (act === 'hint' && !st.done) {
      const d = nextHint(p, st.marks);
      st.steps++; st.save(); start(); clearFocus();
      d.focus.forEach((i) => cells[i].classList.add('f'));
      msg.className = 'msg'; msg.textContent = explain(d, n);
    }
    if (act === 'share') {
      const crowns = solution.map((c, r) => r * n + c);
      const squares = crowns.map((i) => (st.ph[i] ? '🟨' : '🟩')).join('');
      const h = hintsUsed();
      const url = data.live === false ? `${location.origin}/` : `${location.origin}/crown/${data.date}/`;
      shareText(`Puzzle Rung crown #${data.num} · ${fmt(st.t)} · ${h ? `${h} hint${h > 1 ? 's' : ''}` : 'no hints'}\n${squares}\n${url}`, msg);
    }
  });
  wireLadder(ladder, data, st, {
    label: 'Show it on the board',
    run() { st.revealed = true; st.marks = new Array(n * n).fill(1); for (const i of sol) st.marks[i] = 2; render(); finish(); },
  });
  render();
  if (st.done) { cells.forEach((el) => el.classList.add('done')); finish(); }
  else if (st.marks.some((m) => m) || st.t) start();
}

// ---------------------------------------------------------------- cryptic

function crypticGame(root, data, ladder) {
  const a = dec(data.a), key = `pr:cryptic:${data.date}`;
  const sv = store.get(key) || {};
  const st = {
    done: !!sv.done, revealed: !!sv.revealed, opened: sv.opened || [], tries: sv.tries || 0,
    save() { store.set(key, { done: this.done, revealed: this.revealed, opened: this.opened, tries: this.tries }); },
  };
  const form = root.querySelector('form'), input = form.querySelector('input'), msg = root.querySelector('.msg'), shareBox = root.querySelector('.share');
  const hints = () => st.opened.filter((k) => k < data.rungs).length;
  function solved() {
    st.done = true; st.save(); input.value = a; input.readOnly = true;
    msg.className = 'msg ok';
    if (st.revealed) { msg.textContent = 'There it is. A new clue comes tomorrow.'; return; }
    const h = hints();
    msg.textContent = `Solved${h ? ` with ${h} hint${h > 1 ? 's' : ''}` : ' with no hints'}!`;
    shareBox.hidden = false;
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (st.done) return;
    const g = input.value.toUpperCase().replace(/[^A-Z]/g, '');
    msg.className = 'msg';
    if (g.length !== a.length) { msg.textContent = `The answer has ${a.length} letters.`; return; }
    st.tries++; st.save();
    if (g === a) solved(); else msg.textContent = 'Not this one. Try again, or open a hint.';
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act="share"]'); if (!b) return;
    const sq = Array.from({ length: data.rungs - 1 }, (_, i) => (st.opened.includes(i + 1) ? '🟨' : '⬜')).join('') + '🟩';
    const h = hints();
    const url = data.live === false ? `${location.origin}/` : `${location.origin}/cryptic-clue/${data.date}/`;
    shareText(`Puzzle Rung cryptic #${data.num} · ${h ? `${h} hint${h > 1 ? 's' : ''}` : 'no hints'}\n${sq}\n${url}`, msg);
  });
  wireLadder(ladder, data, st, { label: 'Fill in the answer', run() { st.revealed = true; solved(); } });
  if (st.done) solved();
}

// ---------------------------------------------------------------- page wiring

const pz = document.getElementById('pz');
if (pz) {
  const data = JSON.parse(pz.textContent);
  const root = document.querySelector('.play');
  const ladder = document.querySelector('.ladder');
  if (data.kind === 'crown') crownGame(root, data, ladder); else crypticGame(root, data, ladder);
}

const today = document.getElementById('today');
if (today) {
  let t = JSON.parse(today.textContent);
  const local = localYmd();
  const start = () => {
    crownGame(document.querySelector('[data-puzzle="crown"]'), t.crown, document.querySelector('[data-f="crown-ladder"]'));
    crypticGame(document.querySelector('[data-puzzle="cryptic"]'), t.cryptic, document.querySelector('[data-f="cryptic-ladder"]'));
  };
  if (local === t.crown.date) start();
  else {
    fetch('/data/upcoming.json').then((r) => r.json()).then((u) => {
      const e = u.days.find((d) => d.date === local);
      if (!e) { start(); return; }
      t = e;
      document.getElementById('today-date').textContent = longDate(e.date);
      const cr = document.querySelector('[data-puzzle="crown"]');
      cr.querySelector('.board').outerHTML = boardMarkup(e.crown.n, [...e.crown.r].map(Number));
      document.querySelector('[data-f="crown-num"]').textContent = `#${e.crown.num} · ${e.crown.n}×${e.crown.n} ${e.crown.level}`;
      document.querySelector('[data-f="cryptic-num"]').textContent = `#${e.cryptic.num}`;
      const cy = document.querySelector('[data-puzzle="cryptic"]');
      cy.querySelector('.clue').firstChild.textContent = `${e.cryptic.clue} `;
      cy.querySelector('.en').textContent = e.cryptic.en;
      const inp = cy.querySelector('input');
      inp.maxLength = e.cryptic.len; inp.placeholder = '·'.repeat(e.cryptic.len); inp.setAttribute('aria-label', `Your answer, ${e.cryptic.len} letters`);
      for (const [k, label] of [['crown', 'The full solution'], ['cryptic', 'The answer and explanation']]) {
        const link = document.querySelector(`[data-f="${k}-link"]`);
        if (e[k].live) link.href = `/${k === 'crown' ? 'crown' : 'cryptic-clue'}/${e.date}/`;
        else { const box = ladderFromData(e[k].ladder, label); box.dataset.f = `${k}-ladder`; link.parentElement.replaceWith(box); }
      }
      start();
    }).catch(start);
  }
}
