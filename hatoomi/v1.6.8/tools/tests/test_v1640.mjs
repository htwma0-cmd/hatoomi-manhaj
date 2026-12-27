// اختبارات ١.٦.٤ — زر «قرأتها / ✓ مقروءة» في المصحف انتقل إلى الحافة اليمنى
import fs from 'node:fs';
import path from 'node:path';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
const worker = fs.readFileSync(DIR + '/worker.v83.mjs', 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };

// 1) الإصدار
ck(html.includes("const APP_VERSION = 'v1.6.4'"), 'APP_VERSION = v1.6.4');
ck(html.includes('نسخة ١.٦.٤'), 'footers say نسخة ١.٦.٤');
ck(html.includes('ما الجديد في ١.٦.٤'), 'about says ما الجديد في ١.٦.٤');
ck(sw.includes("const APP_VER = 'v1.6.4';") && sw.includes("hatoomi-shell-v1.6.4"), 'sw is v1.6.4');
ck(worker.includes("releases/download/v1.6.4/") && worker.includes("build:'v1.6.4'"), 'worker v83 uses v1.6.4');
ck(worker.includes('v1.6.4-qread-right'), 'worker features list v1.6.4-qread-right');

// 2) زر «قرأتها» على اليمين
ck(html.includes('.qread{position:fixed;right:0;bottom:calc(74px + var(--safe))'), '.qread fixed to the right edge');
ck(!html.includes('.qread{position:fixed;left:0'), '.qread no longer pinned left');
ck(html.includes('border-right:0;border-radius:12px 0 0 12px'), '.qread rounded on its left corners (flat right edge)');
ck(html.includes('padding:6px 8px 6px 10px'), '.qread padding mirrored');
ck(html.includes('padding:3px 7px 3px 9px'), '.qread short-screen padding mirrored');
ck(!/html\.desk-on[^{]*\.qread\{[^}]*left:var\(--desk-side\)/.test(html), 'no desk-mode left offset for .qread');
ck(html.includes('.qread.on{background:var(--accent)'), '.qread.on style kept');
ck(html.includes('b.id = \'qReadBtn\''), 'qReadBtn still painted by qReadBtnPaint');

// 3) التطبيق يقلع
const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v1.6.4' });
ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
console.log(fails ? `FAILED ${fails} / ok ${oks}` : `PASS ${oks}/${oks}`);
process.exit(fails ? 1 : 0);
