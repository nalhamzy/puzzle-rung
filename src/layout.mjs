import { GA_SNIPPET } from './analytics.mjs';
import { APPS, SITE, iosUrl, playUrl } from './config.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Area colours (same order as the engine's AREA_NAMES). Light pastels: marks stay dark on them. */
export const AREA_COLORS = ['#f9c58d', '#b6e3a8', '#a9cff5', '#f5b5cf', '#cdb8f0', '#f2dc7d', '#92dcd2', '#cfd3d8', '#f19a92', '#e3cfae'];

const CROWN_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%231b1b2f' d='M2.5 7.5l4.8 3.9L12 4l4.7 7.4 4.8-3.9-1.9 11H4.4z'/%3E%3C/svg%3E";

export const CSS = `
:root{--bg:#fbfaf7;--fg:#1d1d24;--mut:#5b5b66;--line:#dedad2;--card:#fff;--acc:#3b3a8f;--acc2:#b4530f;--ok:#1f7a3a;--bad:#b3261e}
@media (prefers-color-scheme:dark){:root{--bg:#15151b;--fg:#ececf1;--mut:#a8a8b5;--line:#33333d;--card:#1e1e26;--acc:#a9a8ff;--acc2:#f3a35c;--ok:#6fd08c;--bad:#ff8a80}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--acc)}
a:focus-visible,button:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid var(--acc2);outline-offset:2px}
.skip{position:absolute;left:-999px}.skip:focus{left:8px;top:8px;background:var(--card);padding:8px;z-index:9}
header.top{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;justify-content:space-between;max-width:760px;margin:0 auto;padding:14px 16px}
.brand{font-weight:800;font-size:20px;color:var(--fg);text-decoration:none;display:flex;gap:8px;align-items:center}
.brand svg{width:26px;height:26px}
nav{display:flex;overflow-x:auto;white-space:nowrap;scrollbar-width:none}nav a{margin-right:14px;font-size:15px;color:var(--mut);text-decoration:none;padding:6px 0}nav a[aria-current]{color:var(--fg);font-weight:600}
main{max-width:760px;margin:0 auto;padding:0 16px 28px}
h1{font-size:28px;line-height:1.2;margin:10px 0 6px}h2{font-size:21px;margin:30px 0 8px}h3{font-size:17px;margin:18px 0 6px}
.kicker{color:var(--mut);font-size:14px;margin:0;text-transform:uppercase;letter-spacing:.04em}
.lead{color:var(--mut);margin:4px 0 16px}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;margin:16px 0}
.board{display:grid;grid-template-columns:repeat(var(--n),1fr);width:100%;max-width:min(470px,100%);aspect-ratio:1;margin:8px auto;border:3px solid #1b1b2f;border-radius:6px;overflow:hidden;touch-action:manipulation;user-select:none}
.c{position:relative;border:0;margin:0;padding:0;border-right:1px solid rgba(27,27,47,.28);border-bottom:1px solid rgba(27,27,47,.28);font:inherit;color:#1b1b2f;cursor:pointer;min-width:0;min-height:0}
.c.rb{border-right:3px solid #1b1b2f}.c.bb{border-bottom:3px solid #1b1b2f}
.c.x::after{content:"";position:absolute;inset:38%;background:#1b1b2f;border-radius:50%;opacity:.55}
.c.k::after{content:"";position:absolute;inset:14%;background:url("${CROWN_SVG}") center/contain no-repeat}
.c.bad{box-shadow:inset 0 0 0 3px #c4161c}.c.f{box-shadow:inset 0 0 0 3px #fff,inset 0 0 0 6px #1b1b2f}
.c.done{animation:pop .4s ease-out}@keyframes pop{50%{filter:brightness(1.15)}}
@media (prefers-reduced-motion:reduce){.c.done{animation:none}}
.bar{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin:8px 0}
.btn{appearance:none;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:10px;padding:9px 14px;font:inherit;font-size:15px;cursor:pointer;text-decoration:none;display:inline-block}
.btn.p{background:var(--acc);border-color:var(--acc);color:#fff}@media (prefers-color-scheme:dark){.btn.p{color:#15151b}}
.timer{font-variant-numeric:tabular-nums;color:var(--mut);min-width:52px;text-align:center}
.msg{min-height:1.5em;text-align:center;margin:6px 0;font-weight:600}.msg.ok{color:var(--ok)}
.clue{font-size:24px;line-height:1.35;margin:8px 0 4px;font-family:Georgia,"Times New Roman",serif}
.en{color:var(--mut);font-size:18px;font-family:system-ui,sans-serif}
.answer{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:12px 0}
.answer input{font:600 24px/1 ui-monospace,Consolas,monospace;letter-spacing:.35em;text-transform:uppercase;width:12ch;padding:10px 8px 10px 14px;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--fg);text-align:center}
.ladder{margin:8px 0}
.rung{border:1px solid var(--line);border-radius:12px;background:var(--card);margin:8px 0;padding:0 14px}
.rung summary{cursor:pointer;padding:12px 0;font-weight:600;list-style-position:inside}
.rung summary .n{display:inline-block;min-width:68px;color:var(--acc2)}
.rung p,.rung ol{margin:0 0 12px}.rung ol{padding-left:22px}.rung li{margin:4px 0}
.reveal{display:block;width:100%;text-align:left;font-weight:600}
.app{display:flex;gap:14px;align-items:flex-start}.app img{border-radius:18px;flex:none}
.app p{margin:4px 0 10px;color:var(--mut)}.app .row{display:flex;gap:8px;flex-wrap:wrap}
.list{padding-left:20px}.list li{margin:4px 0}
.grid2{display:grid;grid-template-columns:1fr;gap:0 18px}@media (min-width:640px){.grid2{grid-template-columns:1fr 1fr}}
.mini{display:block;width:100%;max-width:220px;height:auto;margin:8px auto;border-radius:4px}
.diagram{display:block;width:100%;max-width:300px;height:auto;margin:10px auto}
table{border-collapse:collapse;width:100%;font-size:15px}td,th{border-bottom:1px solid var(--line);padding:7px 6px;text-align:left;vertical-align:top}
.muted{color:var(--mut)}.small{font-size:14px}
footer{max-width:760px;margin:0 auto;padding:20px 16px 40px;border-top:1px solid var(--line);color:var(--mut);font-size:14px}
footer a{color:var(--mut)}
.appbar{background:var(--card);border-bottom:1px solid var(--line);font-size:14px;line-height:1.3}
.appbar-in{max-width:760px;margin:0 auto;padding:7px 16px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px}
.appbar-app{display:flex;align-items:center;gap:8px;min-width:0}
.appbar-app img{border-radius:6px;flex:none}
.appbar-text{min-width:0}.appbar-text b{color:var(--fg)}
.appbar-lead{color:var(--mut);font-weight:600}
.appbar-go{display:flex;gap:6px;flex:none}
.appbar-go a{background:var(--acc);color:#fff;border-radius:999px;padding:5px 10px;font-size:13px;font-weight:600;text-decoration:none;white-space:nowrap}
@media (prefers-color-scheme:dark){.appbar-go a{color:#15151b}}
.appbar-one .appbar-in{flex-wrap:nowrap}.appbar-one .appbar-app{flex:1 1 auto}.appbar-one .appbar-text{flex:1 1 auto}
@media (max-width:560px){.appbar-lead{display:none}}
`;

const BRAND_SVG = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="2" width="4" height="28" rx="2" fill="#3b3a8f"/><rect x="23" y="2" width="4" height="28" rx="2" fill="#3b3a8f"/><rect x="7" y="8" width="18" height="3" rx="1.5" fill="#b4530f"/><rect x="7" y="15" width="18" height="3" rx="1.5" fill="#b4530f"/><rect x="7" y="22" width="18" height="3" rx="1.5" fill="#b4530f"/></svg>';

const BASE_NAV = [['/', 'Today'], ['/crown/', 'Crown grid'], ['/cryptic-clue/', 'Cryptic clue'], ['/archive/', 'Archive'], ['/how-to-solve-crown-puzzles/', 'How to solve']];
let NAV = BASE_NAV;
/** The Guides menu item appears once at least one guide is live. */
export function setGuidesNav(on) { NAV = on ? [...BASE_NAV, ['/guides/', 'Guides']] : BASE_NAV; }
let LIVE_GUIDES = new Set();
/** The build tells the page builders which guides are live, so they only link to live ones. */
export function setLiveGuides(slugs) { LIVE_GUIDES = new Set(slugs); setGuidesNav(LIVE_GUIDES.size > 0); }
/** A link to a guide if it is live, else ''. */
export const guideLink = (slug, text) => (LIVE_GUIDES.has(slug) ? `<a href="/guides/${slug}/">${esc(text)}</a>` : '');

export function appCard(key, campaign, heading) {
  const a = APPS[key];
  return `<aside class="card app" aria-label="${esc(a.name)} app"><img src="${a.icon}" width="72" height="72" alt="" loading="lazy">
<div><b>${esc(heading || `${a.name}: ${a.sub}`)}</b><p>${esc(a.blurb)}</p>
<div class="row"><a class="btn" href="${esc(iosUrl(key, campaign))}" data-app="${key}-ios">App Store</a><a class="btn" href="${esc(playUrl(key, campaign))}" data-app="${key}-play">Google Play</a></div></div></aside>`;
}

/** Which app the top bar shows, by the page's nav item. Pages for neither show both. */
const BAR_APPS = { '/crown/': ['logicgrids'], '/how-to-solve-crown-puzzles/': ['logicgrids'], '/cryptic-clue/': ['cryptic'] };

/**
 * Slim app bar at the very top of every page (owner, 2026-12-13: "link to our app appears on top").
 * Both stores were checked live for both apps on 2026-12-13 (App Store and Google Play answered 200).
 * Store taps send gtag('event','store_click',{store, placement:'top_bar', app}) from the script in page().
 */
export function appBar(keys) {
  const go = (key) => `<span class="appbar-go"><a href="${esc(iosUrl(key, 'top-bar'))}" data-store="ios" data-key="${key}">App Store</a><a href="${esc(playUrl(key, 'top-bar'))}" data-store="android" data-key="${key}">Google Play</a></span>`;
  if (keys.length === 1) {
    const a = APPS[keys[0]];
    return `<div class="appbar appbar-one" role="complementary" aria-label="${esc(a.name)} app"><div class="appbar-in"><span class="appbar-app"><img src="${a.icon}" width="28" height="28" alt=""><span class="appbar-text">Get the free app <b>${esc(a.name)}</b></span></span>${go(keys[0])}</div></div>`;
  }
  const one = (key) => `<span class="appbar-app"><img src="${APPS[key].icon}" width="22" height="22" alt=""><b>${esc(APPS[key].name)}</b>${go(key)}</span>`;
  return `<div class="appbar" role="complementary" aria-label="Our apps"><div class="appbar-in"><span class="appbar-lead">Free apps</span>${keys.map(one).join('')}</div></div>`;
}

const STORE_CLICK = `<script>document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-store]');if(a&&typeof gtag==='function')gtag('event','store_click',{store:a.getAttribute('data-store'),placement:'top_bar',app:a.getAttribute('data-key')});});</script>`;

/**
 * Full HTML page. opts: path, title, description, h1-less body (main inner HTML), nav (path of
 * the active nav item), scripts (extra head/body script tags), noindex, jsonld, apps (keys of the
 * apps the top bar shows; default from nav, else both daily-puzzle apps).
 */
export function page(o) {
  const url = SITE.url + o.path;
  const navHtml = NAV.map(([href, label]) => `<a href="${href}"${o.nav === href ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${GA_SNIPPET}<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${esc(url)}">
${o.noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="max-image-preview:large">'}
${SITE.gscToken && o.path === '/' ? `<meta name="google-site-verification" content="${esc(SITE.gscToken)}">\n` : ''}<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(o.ogTitle || o.title)}">
<meta property="og:description" content="${esc(o.description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${SITE.url}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#3b3a8f">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/icon-180.png">
<style>${CSS}</style>
${o.jsonld ? `<script type="application/ld+json">${JSON.stringify(o.jsonld)}</script>\n` : ''}</head>
<body>
<a class="skip" href="#main">Skip to the puzzle</a>
${appBar(o.apps || BAR_APPS[o.nav] || ['logicgrids', 'cryptic'])}
<header class="top"><a class="brand" href="/">${BRAND_SVG}${SITE.name}</a><nav aria-label="Main">${navHtml}</nav></header>
<main id="main">
${o.body}
</main>
<footer>
${o.footerApp === false ? '' : appCard('spellbee', 'footer', 'Also from us: SpellBee, spelling bee practice')}
<p>${SITE.name} publishes two free puzzles a day, made by our own puzzle engines: every crown grid is checked by a solver to have exactly one answer, and every cryptic clue is proven letter by letter. Hints are built from each puzzle's own solution steps and checked before they go live. ${SITE.name} is independent and not affiliated with any other puzzle publisher.</p>
<p><a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · <a href="/archive/">Archive</a> · © Ideal Intelligence</p>
</footer>
${STORE_CLICK}
${o.scripts || ''}
</body>
</html>
`;
}
