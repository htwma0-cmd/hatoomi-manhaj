// node tools/labs-sync.mjs [--check]
// The professional shell of the design labs has one source. This writes it into every lab page that uses it:
//   design-lab-pro.js        the shell (menus, options bar, docked panels, command search)
//   design-lab-pro.css       its styles (the image and vector pages keep their own tuned copy)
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
for (const [lab, page] of Object.entries(PAGES)) {
  const name = page + '.html', before = read(name); if (!before.includes('id="design-lab-pro-inline"')) continue;
  let h = put(before, '<script id="design-lab-pro-inline">', '</script>', read('design-lab-pro.js'), name);
  h = put(h, `<script id="design-lab-${lab}-pro-inline">`, '</script>', read(`design-lab-${lab}-pro.js`), name);
  if (lab !== 'images' && lab !== 'vector') h = put(h, '<style id="dl-pro-css">', '</style>', read('design-lab-pro.css'), name);
  if (h !== before) { stale.push(name); if (!check) fs.writeFileSync(path.join(src, name), h); }
}
console.log(stale.length ? (check ? 'out of date: ' : 'updated ') + stale.join(', ') : 'every lab matches');
if (check && stale.length) process.exit(1);
