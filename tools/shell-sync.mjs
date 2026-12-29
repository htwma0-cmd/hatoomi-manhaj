// node tools/shell-sync.mjs [--check]
// index.html carries copies of tokens.css and desktop.js so that the first paint needs no request.
// This writes both copies from their source files. With --check it only reports whether they match.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const src = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
const file = path.join(src, 'index.html');
const read = name => fs.readFileSync(path.join(src, name), 'utf8').replace(/\r\n/g, '\n');
let html = fs.readFileSync(file, 'utf8');
const before = html;

function put(open, close, body) {
  const a = html.indexOf(open); // the tag itself comes first; the copies only mention it in a comment
  if (a < 0) throw new Error('not found: ' + open);
  const from = a + open.length, to = html.indexOf(close, from);
  if (to < 0) throw new Error('no end for ' + open);
  if (body.includes(close)) throw new Error('the source contains ' + close);
  html = html.slice(0, from) + '\n' + body + html.slice(to);
}
put('<style id="ds-tokens">', '</style>', read('tokens.css'));
put('<script id="desktopjs-inline">', '</script>', read('desktop.js'));

const same = html === before;
if (process.argv.includes('--check')) { console.log(same ? 'shell copies match' : 'shell copies are out of date'); process.exit(same ? 0 : 1); }
if (!same) fs.writeFileSync(file, html);
console.log(same ? 'already in step' : 'index.html updated');
