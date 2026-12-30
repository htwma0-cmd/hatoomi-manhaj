// Hatoomi version guard — naming rule of docs/VERSIONING.md: v1.6.9 · build 1.6.9.NN (NN = publish counter)
//   node tools/check-version.mjs [dir]      (default: src)
// Blocks a publish whose stamp is not one consistent 1.6.9.NN across:
//   HATOOMI_BUILD · ?v= tokens (index + sw) · footer stamp (APP_STAMP) · RAIL nav · sw APP_VER
import fs from 'node:fs';
import path from 'node:path';

export function checkVersion(dir) {
  const read = f => fs.readFileSync(path.join(dir, f), 'utf8');
  const idx = read('index.html'), sw = read('sw.js');
  const errors = [];
  const push = m => errors.push(m);

  const m = /const HATOOMI_BUILD = \{ version: '([^']+)', build: (\d+), hash: '([^']+)', date: '([^']+)' \};/.exec(idx);
  let ver = '', build = 0, hash = '';
  if (!m) push("HATOOMI_BUILD not found (expected { version:'1.6.9.NN', build: NN, hash:'1.6.9.NN', date })");
  else {
    ver = m[1]; build = Number(m[2]); hash = m[3];
    if (!/^1\.6\.9\.\d+$/.test(ver)) push('HATOOMI_BUILD.version must be 1.6.9.NN, got ' + ver);
    else {
      const nn = Number(ver.split('.')[3]);
      if (nn < 76) push('publish counter NN must be 76 or more (r76+ carry 1.6.9.NN), got ' + ver);
      if (nn !== build) push('HATOOMI_BUILD.build ' + build + ' does not match version ' + ver);
    }
    if (hash !== ver) push('HATOOMI_BUILD.hash must equal version, got ' + hash);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(m[4])) push('HATOOMI_BUILD.date must be YYYY-MM-DD, got ' + m[4]);
  }

  if (!idx.includes('const APP_BUILD = HATOOMI_BUILD.hash;')) push('APP_BUILD is not HATOOMI_BUILD.hash');

  // every hard-coded ?v= token must be the same version
  for (const t of idx.matchAll(/\?v=([0-9A-Za-z][\w.-]*)/g)) {
    if (t[1] !== ver) push('index ?v=' + t[1] + ' != version ' + ver);
  }
  if (/\?v=r\d/i.test(idx)) push('index carries an rNN token (?v=r…)');

  // footer: every «نسخة ١.٦.٩» renders through APP_STAMP as «نسخة ١.٦.٩.NN» (no «· بناء»)
  const STAMP_DECL = String.raw`const APP_STAMP = 'نسخة ' + String(HATOOMI_BUILD.version).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; });`;
  if (!idx.includes(STAMP_DECL)) push('APP_STAMP rule missing (نسخة ١.٦.٩.NN from HATOOMI_BUILD.version)');
  if (idx.includes("' · بناء '")) push('footer must not carry «· بناء NN»: the last number is the build');
  if (!idx.includes(String.raw`body).replace(/نسخة ١\.٦\.٩(?!\.\d)/g, APP_STAMP)`)) push('footer replace rule missing (uses APP_STAMP)');
  if (/بناء\s*r\d{2}/.test(idx) || /بناء\s*(0\.0|1\.6\.)\d/.test(idx)) push('old «بناء NN» stamp in index (footer is «نسخة ١.٦.٩.NN» alone)');
  const foots = idx.match(/<div class="v9-foot">[^<]*<\/div>/g) || [];
  if (foots.length && !foots.every(f => f.includes('نسخة ١.٦.٩'))) push('a v9-foot does not carry نسخة ١.٦.٩');
  const hmFoot = idx.match(/<footer class="hm-foot">[\s\S]*?<\/footer>/);
  if (hmFoot && !hmFoot[0].includes('نسخة ١.٦.٩')) push('hm-foot does not carry نسخة ١.٦.٩');

  // nav identity (RAIL) stays the one order
  if (!idx.includes("var RAIL = ['home', 'day', 'quran', 'create', 'learn', 'play'], TABS = RAIL;")) push('RAIL nav order changed');

  // service worker: base app version stays v1.6.9, shell icons carry the build token
  if (!sw.includes("const APP_VER = 'v1.6.9';")) push('sw APP_VER is not v1.6.9');
  for (const t of sw.matchAll(/\?v=([0-9A-Za-z][\w.-]*)/g)) {
    if (t[1] !== ver) push('sw ?v=' + t[1] + ' != version ' + ver);
  }
  if (/\?v=r\d/i.test(sw)) push('sw carries an rNN token (?v=r…)');

  return { ok: errors.length === 0, errors, ver, build, hash };
}

if (process.argv[1] && process.argv[1].endsWith('check-version.mjs')) {
  const dir = process.argv[2] || 'src';
  const r = checkVersion(dir);
  if (!r.ok) { console.error('version guard FAILED for ' + dir + ':\n - ' + r.errors.join('\n - ')); process.exit(1); }
  console.log('version guard ok: v' + r.ver + ' · build ' + r.build + ' (' + dir + ')');
}
