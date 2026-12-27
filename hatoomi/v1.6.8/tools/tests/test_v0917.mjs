// اختبارات ٠.٩-١٨ — إصلاحات مراجعة ٠.٩-١٦ (نبذة تظهر مرة واحدة، وسم «ما الجديد»، البديل بلا مدة، عناوين يوتيوب)
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
const workerFile = fs.readdirSync(DIR).filter(f => /^worker.*\.m?js$/.test(f)).sort((a, b) => Number((b.match(/v(\d+)/) || [])[1]) - Number((a.match(/v(\d+)/) || [])[1]))[0];
const worker = fs.readFileSync(DIR + '/' + workerFile, 'utf8');
const gzRead = (p) => JSON.parse(zlib.gunzipSync(fs.readFileSync(p)).toString('utf8'));
const DATA = gzRead(DIR + '/data.json.gz');
const MANHAJ = gzRead(DIR + '/manhaj.json.gz');
const YT = DATA.yt;
let fails = 0, oks = 0;
const ck = (cond, msg) => { if (cond) oks++; else { fails++; console.log('FAIL:', msg); } };

// 1) version strings + worker features + whats-new
ck(html.includes("const APP_VERSION = 'v0.9-18'"), 'APP_VERSION v0.9-18');
ck(html.includes('ما الجديد في ٠.٩-١٨') && html.includes('مراجعة قسم القرآن'), 'whats-new row describes 0.9-17 fixes');
ck(sw.includes("SHELL_VER = 'hatoomi-shell-v0.9-18'"), 'SW SHELL_VER v0.9-18');
ck(sw.includes("APP_VER = 'v0.9-18'"), 'SW APP_VER v0.9-18');
ck(worker.includes("APP_VER='v0.9-18'"), 'worker APP_VER v0.9-18');
ck(workerFile === 'worker.v45.mjs', 'worker v44 is the highest worker file');
const fm = worker.match(/features:\[(.*?)\]\}/);
ck(!!fm, 'worker features array found');
if (fm) {
  const arr = fm[1].match(/"[^"]+"/g) || [];
  ck(new Set(arr).size === arr.length, 'worker features unique');
  for (const f of ['v0.9-17-matn-desc-once', 'v0.9-17-news-html-fix', 'v0.9-17-alt-duration-fix', 'v0.9-17-yt-titles-synced']) {
    ck(arr.includes('"' + f + '"'), 'worker has ' + f);
  }
}

// 2) whats-new row has balanced span/div tags
{
  const start = html.indexOf('<b>ما الجديد في ٠.٩-١٨</b>');
  ck(start > 0, 'whats-new label found');
  const lineEnd = html.indexOf("' +", start);
  const row = html.slice(html.lastIndexOf('<div class="set-row">', start), lineEnd);
  const cnt = (re) => (row.match(re) || []).length;
  ck(cnt(/<span\b/g) === cnt(/<\/span>/g), 'whats-new row spans balanced (' + cnt(/<span\b/g) + '/' + cnt(/<\/span>/g) + ')');
  ck(cnt(/<div\b/g) === cnt(/<\/div>/g), 'whats-new row divs balanced (' + cnt(/<div\b/g) + '/' + cnt(/<\/div>/g) + ')');
  ck(!row.includes('</span></span>'), 'whats-new row has no double </span>');
}

// 3) no dash durations anywhere in YT data or manhaj chapter videos
let dashYT = 0, dashM = 0;
for (const [k, v] of Object.entries(YT)) {
  for (const s of ['p', 'a']) {
    const o = v[s];
    if (o && typeof o.d === 'string' && ['—', '-', '–'].includes(o.d.trim())) dashYT++;
  }
}
for (const [grp] of [['tuhfat_al_atfal'], ['jazariyya']]) {
  for (const ch of MANHAJ[grp].chapters) for (const v of ch.videos || []) {
    if (v && typeof v.length === 'string' && ['—', '-', '–'].includes(v.length.trim())) dashM++;
  }
}
ck(dashYT === 0, 'no dash duration in data.yt (' + dashYT + ')');
ck(dashM === 0, 'no dash length in manhaj chapter videos (' + dashM + ')');

// 4) titles synced to full YouTube titles + manhaj in sync with YT_LINKS
ck(YT['tjk:t:muqaddima'].p.t === '1 - شرح تحفة الأطفال - مقدمة الكتاب - مفاتح الطلب - عثمان الخميس', 'muqaddima primary title is full YouTube title');
ck(YT['tjk:j:jaz-o5'].p.t === 'شرح الجزرية للدكتور أيمن سويد - الدرس السابع (باب في ذكر بعض التنبيهات)', 'jaz-o5 primary title is full YouTube title');
for (const [grp, pref] of [['tuhfat_al_atfal', 'tjk:t:'], ['jazariyya', 'tjk:j:']]) {
  for (const ch of MANHAJ[grp].chapters) {
    const y = YT[pref + ch.id];
    ck(!!y, 'YT entry exists for ' + pref + ch.id);
    ck(ch.videos && ch.videos.length === 2, ch.id + ' has 2 videos in manhaj');
    if (ch.videos && ch.videos.length === 2) {
      ck(ch.videos[0].title === y.p.t && ch.videos[1].title === y.a.t, ch.id + ' manhaj titles match YT_LINKS');
      ck(ch.videos.every(v => typeof v.desc === 'string' && v.desc.length >= 20), ch.id + ' videos still have desc');
    }
  }
}

// 5) render: matn tab shows desc once (under نبذة:) and no dash-dash in lk-ld
{
  const loaded = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-18' });
  ck(!loaded.evalError, 'app boots with v0.9-18 data (' + (loaded.evalError || 'ok') + ')');
  const A = loaded.api;
  if (A) {
    A.state.unlocked = true; A.state.view = 'quran'; A.state.qtab = 'manhaj'; A.state.mstage = 'jaz'; A.state.mjchap = 2; A.state.tjTab = 'matn';
    A.render();
    const out = globalThis.document.querySelector('#app').innerHTML || '';
    ck(!out.includes('— —'), 'matn tab has no «— —»');
    ck(!out.includes('(—)'), 'matn tab has no «(—)»');
    ck(!out.includes('· —'), 'matn tab lk-ld has no «· —»');
    const y = YT['tjk:j:jaz-o3'];
    const descFrag = y.p.desc.slice(0, 40);
    ck((out.split(descFrag).length - 1) === 1, 'primary desc appears exactly once (' + (out.split(descFrag).length - 1) + ')');
    const altFrag = y.a.desc.slice(0, 40);
    ck((out.split(altFrag).length - 1) === 1, 'alternative desc appears exactly once (' + (out.split(altFrag).length - 1) + ')');
    ck(out.includes('نبذة:') && out.includes('نبذة البديل:'), 'both نبذة labels present');
    // lk-ld should not carry the description text
    const ld = (out.match(/<span class="lk-ld">[^<]*<\/span>/g) || []).join('|');
    ck(!ld.includes(descFrag.slice(10, 30)), 'lk-ld no longer contains the video description');
    ck(out.includes('52:40'), 'duration still shown for primary video');
  }
}

// 6) ytDur helper treats dash durations as empty
ck(html.includes("function ytDur(x){ x = String(x || '').trim(); return (x && x !== '—' && x !== '-' && x !== '–') ? x : ''; }"), 'ytDur helper present');

console.log('\nRESULT: ok=' + oks + ' fails=' + fails);
process.exit(fails ? 1 : 0);
