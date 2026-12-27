// اختبارات ٠.٩-١٨ — التحقق من روابط يوتيوب ونبذ الفيديوهات في منهج التجويد
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
const workerFile = fs.readdirSync(DIR).filter(f => /^worker.*\.m?js$/.test(f)).sort((a, b) => Number((b.match(/v(\d+)/) || [])[1]) - Number((a.match(/v(\d+)/) || [])[1]))[0];
const worker = fs.readFileSync(DIR + '/' + workerFile, 'utf8');
const gzRead = (p) => { const b = fs.readFileSync(p); return JSON.parse(zlib.gunzipSync(b).toString('utf8')); };
const DATA = gzRead(DIR + '/data.json.gz');
const MANHAJ = gzRead(DIR + '/manhaj.json.gz');
const YT = DATA.yt;
let fails = 0, oks = 0;
const ck = (cond, msg) => { if (cond) oks++; else { fails++; console.log('FAIL:', msg); } };

// 1) version strings + worker features + whats-new
ck(html.includes("const APP_VERSION = 'v0.9-18'"), 'APP_VERSION v0.9-18');
ck(html.includes('ما الجديد في ٠.٩-١٨'), 'whats-new row describes 0.9-16 YouTube verification');
ck(sw.includes("SHELL_VER = 'hatoomi-shell-v0.9-18'"), 'SW SHELL_VER v0.9-18');
ck(sw.includes("APP_VER = 'v0.9-18'"), 'SW APP_VER v0.9-18');
ck(worker.includes("APP_VER='v0.9-18'"), 'worker APP_VER v0.9-18');
const fm = worker.match(/features:\[(.*?)\]\}/);
ck(!!fm, 'worker features array found');
if (fm) {
  const arr = fm[1].match(/"[^"]+"/g) || [];
  ck(new Set(arr).size === arr.length, 'worker features unique');
  for (const f of ['v0.9-16-yt-verified-76', 'v0.9-16-yt-desc-all', 'v0.9-16-jaz-tafkhim-fix', 'v0.9-16-shared-links-fixed', 'v0.9-16-manhaj-video-desc']) {
    ck(arr.includes('"' + f + '"'), 'worker has ' + f);
  }
}

// 2) every tajweed YT entry has a description and is marked verified
const tajKeys = Object.keys(YT).filter(k => k.startsWith('tjk:') || k.startsWith('shat:') || k.startsWith('mkh:') || k.startsWith('noon:') || k.startsWith('madd:') || k === 'usul');
ck(tajKeys.length === 48, 'tajweed keys = 48 (got ' + tajKeys.length + ')');
let slots = 0, withDesc = 0, urls = new Set();
for (const k of tajKeys) {
  for (const s of ['p', 'a']) {
    const o = YT[k][s];
    if (!o) continue;
    slots++;
    ck(typeof o.desc === 'string' && o.desc.length >= 20, `${k}:${s} has desc`);
    if (typeof o.desc === 'string' && o.desc.length >= 20) withDesc++;
    ck(o.ok === true, `${k}:${s} marked ok`);
    urls.add(o.u);
  }
}
ck(slots === 96 && withDesc === 96, `all 96 tajweed slots have descriptions (${withDesc}/${slots})`);
ck(urls.size === 81, 'unique verified links = 81 (got ' + urls.size + ')');

// 3) jaz o7 (tafkhim) now points to dedicated باب اللامات lessons, not the tarqiq lesson
ck(YT['tjk:j:jaz-o7'].p.u.includes('ncWGI2ZTbVY'), 'jaz-o7 primary = باب اللامات (مع السفرة)');
ck(YT['tjk:j:jaz-o7'].a.u.includes('oV7b4k0WYEI'), 'jaz-o7 alt = باب اللامات (الشرقاوي)');
ck(!YT['tjk:j:jaz-o7'].p.u.includes('ng_OXB5j3uA'), 'jaz-o7 no longer points to باب التنبيهات (34-40)');

// 4) shared links among the 27 chapters are minimal and no playlist is shared
const shared = new Map();
for (const [grp, pref] of [['tuhfat_al_atfal', 'tjk:t:'], ['jazariyya', 'tjk:j:']]) {
  for (const ch of MANHAJ[grp].chapters) {
    const y = YT[pref + ch.id];
    ck(!!y, 'YT entry exists for ' + pref + ch.id);
    ck(ch.videos && ch.videos.length === 2, ch.id + ' has 2 videos in manhaj');
    ck(ch.videos && ch.videos.every(v => typeof v.desc === 'string' && v.desc.length >= 20), ch.id + ' videos have desc in manhaj');
    for (const v of ch.videos || []) {
      ck(v.url === y.p.u || v.url === y.a.u, ch.id + ' manhaj video synced with YT_LINKS');
      if (!shared.has(v.url)) shared.set(v.url, []);
      shared.get(v.url).push(ch.id);
    }
  }
}
const sharedUrls = [...shared.entries()].filter(([, v]) => v.length > 1);
ck(sharedUrls.length <= 2, 'shared chapter links <= 2 (got ' + sharedUrls.length + ': ' + sharedUrls.map(x => x[0].slice(-11)).join(',') + ')');
ck(!sharedUrls.some(([u]) => u.includes('playlist')), 'no playlist shared between chapters');
for (const [u, v] of sharedUrls) ck(v.every(id => ['aqsam-almadd', 'jaz-o11', 'jaz-o5', 'jaz-o6'].includes(id)), 'shared link only where content genuinely overlaps: ' + v.join(','));

// 5) manhaj meta + every video object has desc
ck(MANHAJ.meta.youtube_verified_at === '2026-12-23', 'manhaj meta youtube_verified_at');
ck(MANHAJ.meta.youtube_verified_links === 81, 'manhaj meta youtube_verified_links = 81');
let vids = 0, withD = 0;
(function walk(o) {
  if (Array.isArray(o)) return o.forEach(walk);
  if (!o || typeof o !== 'object') return;
  if (typeof o.url === 'string' && o.url.includes('youtube.com') && ('title' in o || 'role' in o)) {
    vids++; if (typeof o.desc === 'string' && o.desc.length >= 20) withD++;
  }
  Object.values(o).forEach(walk);
})(MANHAJ);
ck(vids > 0 && vids === withD, `all manhaj video objects have desc (${withD}/${vids})`);

// 6) render: chapter jaz-o7 shows the new verified video + description, and ytWhyLine shows نبذة
{
  const loaded = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-18' });
  ck(!loaded.evalError, 'app boots with v0.9-18 data (' + (loaded.evalError || 'ok') + ')');
  const A = loaded.api;
  if (A) {
    A.state.unlocked = true; A.state.view = 'quran'; A.state.qtab = 'manhaj'; A.state.mstage = 'jaz'; A.state.mjchap = 6; A.state.tjTab = 'matn';
    A.render();
    const out = globalThis.document.querySelector('#app').innerHTML || '';
    ck(out.includes('ncWGI2ZTbVY'), 'jaz-o7 screen shows new video link');
    ck(out.includes('نبذة') || out.includes('الحلقة الرابعة من استكمال شرح الجزرية'), 'jaz-o7 screen shows video description');
    // chapter o5 (tarqiq) still uses 3PQmhRT0Scc
    A.state.mjchap = 4; A.render();
    const out2 = globalThis.document.querySelector('#app').innerHTML || '';
    ck(out2.includes('3PQmhRT0Scc'), 'jaz-o5 still shows lesson 7 (tarqiq)');
    // tuhfa khatima screen shows dedicated video
    A.state.mstage = 'tuhfat'; A.state.mchap = 9; A.render();
    const out3 = globalThis.document.querySelector('#app').innerHTML || '';
    ck(out3.includes('kJBy9IHlxuA'), 'tuhfa khatima shows dedicated خاتمة video');
  }
}

console.log('\nRESULT: ok=' + oks + ' fails=' + fails);
process.exit(fails ? 1 : 0);
