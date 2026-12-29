// node tools/labs-sync.mjs [--check]
// The professional shell of the design labs has one source. This writes it into every lab page that uses it:
//   design-lab-pro.js        the shell (menus, options bar, docked panels, command search)
//   design-lab-pro.css       its styles, and design-lab-<lab>-pro.css those of one lab 
//   design-lab-terms.js      the English name of every tool, for the help cards and the search (each page gets the shared names and its own)
//   design-lab-mp4.js, design-lab-fx.js  parts used by some labs
//   design-lab-<lab>-pro.js  the professional tools of one lab
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const src = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
const read = n => fs.readFileSync(path.join(src, n), 'utf8').replace(/\r\n/g, '\n');
const check = process.argv.includes('--check'), stale = [];
function put(html, open, close, body, page) {
  const a = html.indexOf(open); if (a < 0) throw new Error(page + ' has no ' + open);
  if (body.includes(close)) throw new Error('the source contains ' + close);
  const from = a + open.length; return html.slice(0, from) + '\n' + body.trim() + '\n' + html.slice(html.indexOf(close, from));
}
const PAGES = { images: 'design-lab-images', vector: 'design-lab', layout: 'design-lab-layout', video: 'design-lab-video', motion: 'design-lab-motion', '3d': 'design-lab-3d' };
const PARTS = { video: ['design-lab-mp4.js'], motion: ['design-lab-mp4.js', 'design-lab-fx.js'], '3d': ['design-lab-mp4.js', 'design-lab-earcut.js', 'design-lab-3d-mesh.js', 'design-lab-3d-mods.js', 'design-lab-3d-core.js', 'design-lab-3d-view.js', 'design-lab-3d-look.js', 'design-lab-3d-edit.js', 'design-lab-3d-io.js'].filter(n => fs.existsSync(path.join(src, n))) };
const terms = {}; new Function('HatPro', read('design-lab-terms.js'))({ terms: o => { for (const k in o) terms[k] = { ...terms[k], ...o[k] }; } });
const termsOf = lab => `HatPro.terms(${JSON.stringify({ all: terms.all, [lab]: terms[lab] || {} })});`;
for (const [lab, page] of Object.entries(PAGES)) {
  const name = page + '.html', before = read(name); if (!before.includes('id="design-lab-pro-inline"')) continue;
  let h = put(before, '<script id="design-lab-pro-inline">', '</script>', [read('design-lab-pro.js').trim(), termsOf(lab), ...(PARTS[lab] || []).map(n => read(n).trim())].join('\n'), name);
  h = put(h, `<script id="design-lab-${lab}-pro-inline">`, '</script>', read(`design-lab-${lab}-pro.js`), name);
  h = put(h, '<style id="dl-pro-css">', '</style>', read('design-lab-pro.css') + (fs.existsSync(path.join(src, `design-lab-${lab}-pro.css`)) ? read(`design-lab-${lab}-pro.css`) : ''), name);
  if (h !== before) { stale.push(name); if (!check) fs.writeFileSync(path.join(src, name), h); }
}
console.log(stale.length ? (check ? 'out of date: ' : 'updated ') + stale.join(', ') : 'every lab matches');
if (check && stale.length) process.exit(1);
