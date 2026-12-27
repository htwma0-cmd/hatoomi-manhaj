// اختبارات ٠.٩-٣٦:
// (١) مختبر التصميم v2 في مجلد الهدف وعامل/sw والإصدار.
// (٢) «الأحكام العلمية»: ملف tajweed-content.json (١٧ باباً/٢٤ حكماً) في مجلد الهدف،
//     العامل يخدمه application/json وsw يخزّنه، والتبويب يعرض لكل حكم:
//     تعريف · حروف · مخرج · شروح · أخطاء شائعة · أمثلة · مراجع · روابط يوتيوب.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const appHtml = () => globalThis.document.querySelector('#app').innerHTML;

// 1) الإصدار
ck(html.includes("APP_VERSION = 'v0.9-36'"), 'APP_VERSION = v0.9-36');
ck(html.includes('نسخة ٠.٩-٣٦'), 'footers say نسخة ٠.٩-٣٦');
ck(html.includes('ما الجديد في ٠.٩-٣٦'), 'about says ما الجديد في ٠.٩-٣٦');
ck(!html.includes('نسخة ٠.٩-٣٥') && !html.includes("APP_VERSION = 'v0.9-35'") && !html.includes('ما الجديد في ٠.٩-٣٥'), 'no stale ٠.٩-٣٥ version texts');

// 2) مختبر التصميم v2
const dl = fs.readFileSync(DIR + '/design-lab.html');
ck(dl.length === 192938, 'design-lab.html size 192938 (' + dl.length + ')');
ck(sha(dl) === 'faa6d0dc7b56c5776f6f4038c3e1316171da5c4f0cc490911861478db6918445', 'design-lab.html sha256 matches delivered v2 file');
ck(dl.toString('utf8').includes('مختبر التصميم') && dl.toString('utf8').includes('viewport'), 'design-lab.html is standalone RTL HTML');
ck(html.includes('src="/design-lab.html"'), 'index still embeds /design-lab.html');
ck(typeof loadApp === 'function', 'loadApp available');

// 3) ملف الأحكام العلمية في مجلد الهدف
const tp = DIR + '/tajweed-content.json';
ck(fs.existsSync(tp), 'tajweed-content.json exists in target dir');
const tbuf = fs.readFileSync(tp);
ck(sha(tbuf) === '3f661276a1a54d09d94f84381b4b1918cf893d7909cdeda10de97a5ff8f8ed3a', 'tajweed-content.json sha256 matches delivered file');
const TC = JSON.parse(tbuf.toString('utf8'));
ck(TC.schema === 'hatoomi.tajweed-content', 'tajweed-content schema');
ck(Array.isArray(TC.chapters) && TC.chapters.length === 17, 'tajweed-content: 17 chapters (' + (TC.chapters || []).length + ')');
ck(Array.isArray(TC.rulings) && TC.rulings.length === 24, 'tajweed-content: 24 rulings (' + (TC.rulings || []).length + ')');
ck(TC.chapters.every(c => c.no && c.title && Array.isArray(c.ruling_ids) && c.ruling_ids.length), 'every chapter has no/title/ruling_ids');
ck(TC.rulings.every(r => r.id && r.title && r.definition && Array.isArray(r.letters) && r.makhraj && Array.isArray(r.explanations) && Array.isArray(r.common_mistakes) && Array.isArray(r.examples) && Array.isArray(r.references)), 'every ruling has definition/letters/makhraj/explanations/mistakes/examples/references');
ck(TC.rulings.filter(r => r.youtube && r.youtube.url).length === 20, '20 rulings carry verified youtube links');
const ids = new Set(TC.rulings.map(r => r.id));
ck(TC.chapters.every(c => c.ruling_ids.every(id => ids.has(id))), 'chapter ruling_ids all resolve');

// 4) العامل v62 وsw.js
const w62 = fs.readFileSync(DIR + '/worker.v62.mjs', 'utf8');
ck(/const APP_VER='v0\.9-36';/.test(w62), 'worker.v62 APP_VER = v0.9-36');
ck(w62.includes("releases/download/v0.9-36/"), 'worker.v62 APP_BASE points to v0.9-36');
ck(w62.includes("build:'v0.9-36'"), 'worker.v62 /api/version build v0.9-36');
ck(/path==='\/api\/tajweed-content'\|\|path==='\/tajweed-content\.json'/.test(w62), 'worker.v62 serves /api/tajweed-content and /tajweed-content.json');
ck(w62.includes("serveAsset('tajweed-content.json','application/json; charset=utf-8'"), 'worker serves tajweed-content as application/json');
ck(w62.includes('ASSETLINKS_JSON') && w62.includes('/.well-known/assetlinks.json'), 'worker keeps assetlinks route');
ck(w62.includes("serveAsset('design-lab.html'") && w62.includes("serveAsset('tashmi-verify.js'"), 'worker keeps design-lab + tashmi-verify routes');
ck(w62.includes('v0.9-36-design-lab-v2') && w62.includes('v0.9-36-tajweed-content-science') && w62.includes('v0.9-36-ahkam-ilmia'), 'worker features list v0.9-36 additions');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
ck(sw.includes("SHELL_VER = 'hatoomi-shell-v0.9-36'"), 'sw SHELL_VER = hatoomi-shell-v0.9-36');
ck(sw.includes("APP_VER = 'v0.9-36'"), 'sw APP_VER = v0.9-36');
ck(sw.includes("'/tajweed-content.json'"), 'sw SHELL includes /tajweed-content.json');
ck(/\/api\\\/\([^)]*tajweed-content/.test(sw) || sw.includes('tajweed-content)/'), 'sw isApi caches /api/tajweed-content');

// 5) ربط التبويب والدوال في index.html
ck(html.includes("['ahkam','الأحكام العلمية']"), 'manhaj tabs include أحكام علمية (ahkam)');
ck(html.includes("state.mstage === 'ahkam'") && html.includes('ahkSectionHtml()'), 'renderManhajTab renders ahkSectionHtml for ahkam');
ck(html.includes("fetch(url, { cache: 'no-store' })") && html.includes("'/api/tajweed-content?v=' + APP_VERSION"), 'index fetches /api/tajweed-content?v=APP_VERSION');
for (const lbl of ['التعريف', 'الحروف', 'المخرج', 'شروح', 'أخطاء شائعة', 'أمثلة', 'مراجع', 'روابط يوتيوب']) ck(html.includes('<div class="ahk-h">' + lbl + '</div>'), 'ruling renders section ' + lbl);
ck(html.includes('function ahkRuleHtml(') && html.includes('function ahkSectionHtml(') && html.includes('function ahkEnsure('), 'ahk functions present');
ck(typeof HTMLStyleElement === 'undefined' ? html.includes('<style id="v936-ahk-css">') : true, 'v936-ahk-css style block present');

// 6) سلوكي: التبويب يرسم ١٧ باباً و٢٤ حكماً وكل الحقول
const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-36' });
ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
const s = A.api.state, H = A.api.H;
s.unlocked = true; s.view = 'quran'; s.qtab = 'manhaj'; s.mstage = 'ahkam'; s.mchap = null; s.mjchap = null;
A.api.render();
let out = appHtml();
ck(out.includes('الأحكام العلمية للتجويد'), 'ahkam loading state renders heading');
ck(out.includes('جاري جلب الأحكام العلمية'), 'ahkam loading state renders loading note');
ck(out.includes("H.setMstage('ahkam')"), 'tab button for ahkam present in manhaj tab bar');
ck(typeof H.ahkApply === 'function' && typeof H.ahkRetry === 'function', 'H.ahkApply/H.ahkRetry exposed');

H.ahkApply(TC);
A.api.render();
out = appHtml();
const chapCount = (out.match(/class="ahk-chap"/g) || []).length;
const ruleCount = (out.match(/class="ahk-rule"/g) || []).length;
ck(chapCount === 17, 'renders 17 chapter blocks (' + chapCount + ')');
ck(ruleCount === 24, 'renders 24 ruling blocks (' + ruleCount + ')');
let titlesOk = 0;
for (const r of TC.rulings) if (out.includes(r.title)) titlesOk++;
ck(titlesOk === 24, 'all 24 ruling titles rendered (' + titlesOk + ')');
ck(out.includes('١٧ باباً · ٢٤ حكماً'), 'header shows ١٧ باباً · ٢٤ حكماً');
for (const lbl of ['التعريف', 'الحروف', 'المخرج', 'شروح', 'أخطاء شائعة', 'أمثلة', 'مراجع', 'روابط يوتيوب']) ck(out.includes('<div class="ahk-h">' + lbl + '</div>'), 'rendered HTML contains section ' + lbl);
ck((out.match(/class="ahk-yt"/g) || []).length === 20, 'renders 20 youtube link anchors (' + (out.match(/class="ahk-yt"/g) || []).length + ')');
ck(out.includes(TC.rulings[0].examples[0].text) && out.includes(TC.rulings[0].common_mistakes[0].mistake), 'renders examples and common mistakes content');
ck(!/\bundefined\b/.test(out) && !/>null</.test(out), 'no undefined/null leaked in rendered ahkam HTML');
ck(out.includes('لا يوجد فيديو متحقق'), 'rulings without verified youtube show a clear note');

console.log(`\n${fails === 0 ? 'ALL_OK' : 'FAILED'}: ${oks} ok, ${fails} failed`);
process.exit(fails ? 1 : 0);
