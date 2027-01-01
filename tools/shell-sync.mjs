// node tools/shell-sync.mjs [--check]
// tokens.css is the one source of colour, corner and type for the whole product.
//   index.html      carries one built CSS block (<style id="hatoomi-css">) and inline copies of desktop.js + madar.js
//   the other pages carry one <link> to their shared layer (studio/labs.css, trainer.css ...)
//   The CSS is NEVER appended here any more: tokens.css and shell/madar.css are folded into the single
//   block by the CSS build (build.py). Appending is what re-created the 43 layers in build 240.
//   the games       also carry shell/games-levels.css + games-levels.js, the ladder of levels they share
// This writes every copy from its source. With --check it only reports whether they match.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const src = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
const read = name => fs.readFileSync(path.join(src, name), 'utf8').replace(/\r\n/g, '\n');
const check = process.argv.includes('--check'), stale = [];
const save = (name, before, after) => { if (before === after) return; stale.push(name); if (!check) fs.writeFileSync(path.join(src, name), after); };

function put(html, open, close, body) {
  const a = html.indexOf(open); // the tag itself comes first; the copies only mention it in a comment
  if (a < 0) throw new Error('not found: ' + open);
  const from = a + open.length, to = html.indexOf(close, from);
  if (to < 0) throw new Error('no end for ' + open);
  if (body.includes(close)) throw new Error('the source contains ' + close);
  return html.slice(0, from) + '\n' + body + html.slice(to);
}

/* ---------- index.html ---------- */
const index = read('index.html');
const shell = name => read('../shell/' + name);
/* the names of the German lessons, so that the learning page needs no request; german.html holds them */
const names = JSON.parse(/const HOME_INDEX = (\{.*\});/.exec(read('german.html'))[1]), german = 'var DE_NAMES = ' + JSON.stringify(Object.fromEntries(Object.entries(names).map(([l, x]) => [l, x.map(y => [y[1], y[2]])]))) + ';\n';
/* the app's CSS is one built block: strip any legacy layer and refuse to add a new one */
function foldLayers(html) {
  const out = html.replace(/<style id="(ds-tokens|madar-css)">[\s\S]*?<\/style>\n?/g, '');
  if (!/<style id="hatoomi-css">/.test(out)) throw new Error('index.html has no #hatoomi-css block — run the CSS build (build.py); this script never appends a style block');
  return out;
}
save('index.html', index, foldLayers([['/* german:start, written by tools/shell-sync.mjs */', '/* german:end */', german], ['<script id="date-ar">', '</script>', shell('date-ar.js')], ['<script id="desktopjs-inline">', '</script>', read('desktop.js')], ['<script id="madarjs-inline">', '</script>', shell('madar.js')]].reduce((h, x) => put(h, ...x), index)));

/* the build number under every page is the one the app asks for its files with */
const build = /\?v=(r\d+)/.exec(index)[1];
for (const name of fs.readdirSync(src).filter(f => f.endsWith('.html') && f !== 'index.html')) { const html = read(name); save(name, html, html.replace(/(aria-label="رقم البناء">[^<]*?بناء )r\d+/g, '$1' + build)); }

/* ---------- the pages that stand on their own ---------- */
const WORLD = {
  quran: ['adhkar', 'makharij-3d', 'tajweed-audit'],
  learn: ['course', 'cards-engine', 'german', 'german-trainer', 'german-b1b2', 'english-trainer', 'english-exam'],
  play: ['german-games', 'english-games'],
  day: ['daily-tasks', 'secretary'],
  create: ['design-lab', 'design-lab-images', 'design-lab-vector', 'design-lab-layout', 'design-lab-motion', 'design-lab-video', 'design-lab-3d'],
  settings: ['sync-demo']
};
const css = read('tokens.css').replace(/\/\*[\s\S]*?\*\//g, '');
const block = head => { const a = css.indexOf(head); if (a < 0) throw new Error('tokens.css has no ' + head); return Object.fromEntries([...css.slice(a + head.length, css.indexOf('}', a)).matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)].map(m => [m[1], m[2].trim()])); };
const day = block(':root{'), night = block('html:not(.light):where(:not([data-theme="light"])){');
const BASE = ['bg', 'bg2', 'panel', 'panel2', 'line', 'line2', 'line-strong', 'text', 'muted', 'accent', 'accent2', 'accent-soft', 'on-accent', 'gold', 'danger', 'on-danger', 'danger-soft',
  'ok', 'on-success', 'success-soft', 'warning-soft', 'info', 'info-soft', 'scrim', 'guide', 'shadow', 'elev-1', 'elev-2', 'elev-3'].map(n => '--' + n);
const ARTICLES = [{ der: '#1f55a5', die: '#b02a4c', das: '#7a5600' }, { der: '#8db8ff', die: '#ff9db4', das: '#e6c069' }]; // German articles, always shown with the word itself
const same = { // the names the pages use for the same things
  'panel-2': 'panel2', ink: 'text', hair: 'line2', 'accent-dark': 'accent2', tint: 'accent-soft', wash: 'accent-soft', select: 'accent', focus: 'accent', 'v4-lab': 'accent', base: 'info',
  hero: 'accent', 'on-hero': 'on-accent', 'hero-btn': 'on-accent', 'on-hero-btn': 'accent',
  gold2: 'gold', 'gold-soft': 'warning-soft', 'gold-tint': 'warning-soft', 'warn-bg': 'warning-soft', hard: 'gold', 'hard-tint': 'warning-soft', easy: 'info', 'easy-tint': 'info-soft',
  bad: 'danger', 'bad-soft': 'danger-soft', 'bad-bg': 'danger-soft', 'danger-tint': 'danger-soft', 'ok-soft': 'success-soft', 'ok-bg': 'success-soft', shade: 'scrim', 'shadow-sm': 'elev-1', 'sh-1': 'elev-1', 'sh-2': 'elev-2'
};
const lab = {
  'surface-0': 'bg', 'surface-1': 'panel', 'surface-2': 'panel2', 'surface-3': 'stage', ink: 'text', 'ink-2': 'muted', line: 'line', 'line-strong': 'line-strong', accent: 'accent', 'accent-ink': 'on-accent', 'accent-soft': 'accent-soft',
  info: 'info', mark: 'gold', danger: 'danger', 'danger-soft': 'danger-soft', guide: 'guide', handle: 'handle', scrim: 'scrim', 'field-bg': 'panel', 'chip-bg': 'panel2', 'card-bg': 'panel', 'elev-1': 'elev-1', 'elev-2': 'elev-2', 'elev-3': 'elev-3'
};
const list = o => Object.entries(o).map(([k, v]) => k + ':' + v).join('; ') + ';';
const pick = (from, names) => Object.fromEntries(names.filter(n => n in from).map(n => [n, from[n]]));
const own = o => Object.fromEntries(Object.entries(o).map(([k, v]) => ['--' + k, v]));
const refs = o => Object.fromEntries(Object.entries(o).map(([k, v]) => ['--' + k, 'var(--' + v + ')']));

function paper(world, isLab) {
  const w = '--w-' + world, soft = w + '-soft', names = isLab ? [...BASE, '--stage', '--handle'] : BASE;
  const light = { '--world': day[w], '--world-soft': day[soft], ...pick(day, names), ...(isLab ? {} : own(ARTICLES[0])) }, dark = { '--world': night[w], '--world-soft': night[soft], ...pick(night, names), ...(isLab ? {} : own(ARTICLES[1])) };
  const shape = isLab ? { '--lab-r-xs': day['--r-xs'], '--lab-r-md': day['--r-md'], '--lab-r-lg': day['--r-lg'] } : { ...pick(day, ['--r-sm', '--r-md', '--r-lg', '--r-pill']), '--r1': day['--r-sm'], '--r2': day['--r-lg'] };
  const nightRule = '\n  ' + list(dark) + ' color-scheme:dark;\n';
  return `/* Written by tools/shell-sync.mjs from tokens.css. Never edit it here.
   data-theme is the choice made in this page, data-app is what the app around it shows now; without both the system decides */
html:root:root{
  ${list(light)}
  ${list(refs(same))}
${isLab ? '  ' + list(Object.fromEntries(Object.entries(lab).map(([k, v]) => ['--lab-' + k, 'var(--' + v + ')']))) + '\n' : ''}  ${list({ ...shape, '--font-ui': day['--font-ui'], '--font-display': day['--font-display'] })} color-scheme:light;
}
@media (prefers-color-scheme:dark){html:root:root:not([data-theme="light"],[data-app="light"]){${nightRule}}}
html:root:root[data-theme="dark"],html:root:root[data-app="dark"]:not([data-theme="light"]){${nightRule}}
`;
}
for (const [world, pages] of Object.entries(WORLD)) for (const p of pages) {
  const name = p + '.html', html = read(name);
  let out;
  if (html.includes('<style id="ds-paper">')) {
    out = put(html, '<style id="ds-paper">', '</style>', paper(world, p.startsWith('design-lab')));
  } else if (/href="\/(studio\/labs|trainer)[^"]*\.css/.test(html)) {
    out = html; /* one shared layer, already linked: nothing to add */
  } else {
    throw new Error(name + ' carries no shared CSS layer — rebuild the CSS instead of appending a block');
  }
  if (world === 'play') out = put(put(out, '<style id="levels-css">', '</style>', shell('games-levels.css')), '<script id="levels-inline">', '</script>', shell('games-levels.js'));
  if (p === 'daily-tasks') out = put(out, '<script id="date-ar">', '</script>', shell('date-ar.js'));
  save(name, html, out);
}

if (check) { console.log(stale.length ? 'out of date: ' + stale.join(', ') : 'every copy matches'); process.exit(stale.length ? 1 : 0); }
console.log(stale.length ? 'updated ' + stale.join(', ') : 'already in step');