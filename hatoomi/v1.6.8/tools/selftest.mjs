#!/usr/bin/env node
// اختبار الحزمة نفسها: يحقن أخطاء مقصودة (نسخة مؤقتة من الهدف) ويتأكد أن كل خطأ يُكتشف في الفحص المعني.
// الاستخدام: npm run selftest
import fs from 'node:fs';
import zlib from 'node:zlib';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runHarness } from './harness/index.mjs';
import { resolveTarget, HARNESS_DIR } from './harness/util.mjs';

const ti = process.argv.indexOf('--target');
const target = resolveTarget(ti >= 0 ? process.argv[ti + 1] : undefined);

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hatoomi-selftest-'));
function copyTarget(dst) {
  fs.rmSync(dst, { recursive: true, force: true });
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(target.dir)) {
    const src = path.join(target.dir, f);
    if (fs.statSync(src).isFile()) fs.copyFileSync(src, path.join(dst, f));
  }
}
copyTarget(tmpDir);

const baseHtml = fs.readFileSync(target.indexFile, 'utf8');
const workerName = fs.readdirSync(target.dir).filter(f => /^worker\.v\d+\.m?js$/.test(f)).sort((a, b) => Number((b.match(/v(\d+)/) || [])[1] || 0) - Number((a.match(/v(\d+)/) || [])[1] || 0))[0] || fs.readdirSync(target.dir).find(f => /^worker.*\.m?js$/.test(f));
const workerBase = workerName ? fs.readFileSync(path.join(target.dir, workerName), 'utf8') : null;
const manhajBase = fs.existsSync(path.join(target.dir, 'manhaj.json.gz')) ? fs.readFileSync(path.join(target.dir, 'manhaj.json.gz')) : null;
const manifestBase = fs.existsSync(path.join(target.dir, 'manifest.webmanifest')) ? fs.readFileSync(path.join(target.dir, 'manifest.webmanifest')) : null;
const dataBase = fs.existsSync(path.join(target.dir, 'data.json.gz')) ? fs.readFileSync(path.join(target.dir, 'data.json.gz')) : null;

function injectAfterHead(html, css) {
  return html.replace('</head>', `<style>${css}</style>\n</head>`);
}
function beforeBoot(html, code) {
  const anchor = 'try{ render(); }catch(e){ if(window.__hatoomiBootError)';
  if (!html.includes(anchor)) throw new Error('boot anchor not found');
  return html.replace(anchor, code + '\n' + anchor);
}

const mutations = [
  {
    id: 'js-syntax', check: 'js-syntax', desc: 'خطأ صياغة في السكربت',
    html: h => beforeBoot(h, 'function zzBroken( {'),
  },
  {
    id: 'inline-handler', check: 'inline-handlers', desc: 'معالج inline يشير إلى H.zzNoSuchHandler',
    html: h => h.replace('<div id="app"></div>', '<button onclick="H.zzNoSuchHandler()">x</button>\n<div id="app"></div>'),
  },
  {
    id: 'duplicate-fn', check: 'duplicate-names', desc: 'دالة ytEntry() معرّفة مرتين',
    html: h => beforeBoot(h, 'function ytEntry(k){ return null; }'),
  },
  {
    id: 'unused-fn', check: 'unused-functions', desc: 'دالة zzUnusedHelper غير مستخدمة',
    html: h => beforeBoot(h, 'function zzUnusedHelper(){ return 1; }'),
  },
  {
    id: 'dead-class', check: 'dead-css-classes', desc: 'كلاس CSS ميت .zz-dead-class',
    html: h => injectAfterHead(h, '.zz-dead-class{color:red}'),
  },
  {
    id: 'css-conflict', check: 'css-conflicts', desc: 'تعارض .spin{width} بقيمة مختلفة',
    html: h => injectAfterHead(h, '.spin{width:99px}'),
  },
  {
    id: 'contrast', check: 'contrast', desc: 'لون --muted شفاف تقريباً فوق الخلفية (تباين ≈1)',
    html: h => h.replace(/--muted\s*:[^;}]+/g, '--muted:rgba(8,18,15,.01)'),
  },
  {
    id: 'min-font', check: 'min-font', desc: 'خط 9px أصغر من 12px',
    html: h => injectAfterHead(h, '.zz-mini{font-size:9px}'),
  },
  {
    id: 'touch-target', check: 'touch-targets', desc: 'زر بارتفاع/عرض 20px أقل من 44px',
    html: h => injectAfterHead(h, 'button.zz-touch{height:20px;min-height:20px;width:20px}'),
  },
  {
    id: 'duplicate-id', check: 'duplicate-ids', desc: 'id="app" مكرر',
    html: h => h.replace('<div id="app"></div>', '<span id="app"></span><div id="app"></div>'),
  },
  {
    id: 'broken-img', check: 'links-images', desc: 'صورة src="undefined"',
    html: h => h.replace('<div id="app"></div>', '<img src="undefined" alt="x">\n<div id="app"></div>'),
  },
  {
    id: 'screen-crash', check: 'screens', desc: 'render() يرمي خطأ فتكون الشاشات فارغة',
    html: h => beforeBoot(h, "render = function(){ throw new Error('selftest-screen'); };"),
  },
  {
    id: 'manhaj-corrupt', check: 'manhaj-data', desc: 'manhaj.json.gz تالف',
    html: h => h,
    files: () => { fs.writeFileSync(path.join(tmpDir, 'manhaj.json.gz'), 'not-a-gzip'); },
  },
  {
    id: 'worker-version', check: 'worker-version', desc: 'APP_VER في العامل لا يطابق الإصدار',
    html: h => h,
    files: () => { fs.writeFileSync(path.join(tmpDir, workerName), workerBase.replace(/APP_VER\s*=\s*'[^']+'/, "APP_VER='v9.9-9'")); },
  },
  {
    id: 'yt-missing', check: 'yt-links', desc: 'مفتاح رابط درس ألماني مفقود (من data.json.gz)',
    html: h => h,
    files: () => {
      const d = JSON.parse(zlib.gunzipSync(dataBase).toString('utf8'));
      if (d.yt && d.yt['dek:a1_1']) { d.yt['dek:zz_bad'] = d.yt['dek:a1_1']; delete d.yt['dek:a1_1']; }
      fs.writeFileSync(path.join(tmpDir, 'data.json.gz'), zlib.gzipSync(Buffer.from(JSON.stringify(d), 'utf8')));
    },
  },
  {
    id: 'ids-referenced', check: 'ids-referenced', desc: 'الكود يشير إلى #zzMissingId غير الموجود',
    html: h => beforeBoot(h, "var zzEl = document.getElementById('zzMissingId');"),
  },
  {
    id: 'storage-key', check: 'storage-keys', desc: 'مفتاح localStorage بلا بادئة hatoomi.',
    html: h => beforeBoot(h, "localStorage.getItem('zzbadkey');"),
  },
  {
    id: 'pwa-manifest', check: 'pwa-assets', desc: 'manifest.webmanifest ليس JSON صالحاً',
    html: h => h,
    files: () => { fs.writeFileSync(path.join(tmpDir, 'manifest.webmanifest'), '{bad json'); },
  },
  {
    id: 'ayah-count', check: 'app-data', desc: 'مجموع الآيات ناقص (6 بدل 7 للفاتحة)',
    html: h => h.replace(/AYAH_COUNTS = \[7,/, 'AYAH_COUNTS = [6,'),
  },
];

// المرجع: فشل الهدف نفسه بلا بيسلاين
const baseRun = runHarness({ target: tmpDir, noWrite: true, strict: true });
const baseKeys = new Map();
for (const c of baseRun.report.checks) baseKeys.set(c.id, new Set(c.failures.map(f => f.key + '|' + f.detail)));

function restore() {
  fs.writeFileSync(path.join(tmpDir, 'index.html'), baseHtml);
  if (workerName && workerBase) fs.writeFileSync(path.join(tmpDir, workerName), workerBase);
  if (manhajBase) fs.writeFileSync(path.join(tmpDir, 'manhaj.json.gz'), manhajBase);
  if (manifestBase) fs.writeFileSync(path.join(tmpDir, 'manifest.webmanifest'), manifestBase);
  if (dataBase) fs.writeFileSync(path.join(tmpDir, 'data.json.gz'), dataBase);
}

let passed = 0, failed = 0;
console.log(`\n══ اختبار ذاتي للحزمة (حقن ${mutations.length} خطأ مقصود في نسخة مؤقتة من ${target.version}) ══`);
for (const m of mutations) {
  restore();
  try {
    const mutated = m.html(baseHtml);
    if (mutated === baseHtml && !m.files) throw new Error('mutation did not change index.html');
    fs.writeFileSync(path.join(tmpDir, 'index.html'), mutated);
    if (m.files) m.files();
    const run = runHarness({ target: tmpDir, noWrite: true, strict: true });
    const c = run.report.checks.find(x => x.id === m.check);
    const before = baseKeys.get(m.check) || new Set();
    const fresh = c ? c.failures.filter(f => !before.has(f.key + '|' + f.detail)) : [];
    if (fresh.length > 0) {
      passed++;
      console.log(`  ✅ ${m.id.padEnd(16)} → اكتُشف في ${m.check}: ${fresh[0].detail.slice(0, 90)}`);
    } else {
      failed++;
      console.log(`  ❌ ${m.id.padEnd(16)} → لم يُكتشف في ${m.check} (${m.desc})`);
    }
  } catch (e) {
    failed++;
    console.log(`  ❌ ${m.id.padEnd(16)} → فشل الاختبار نفسه: ${e.message}`);
  }
}
restore();

// اختبار البوابة فعلياً: هدف مكسور يجب أن يغلق البوابة بكود 1
const gateScript = path.join(HARNESS_DIR, 'tools', 'gate.mjs');
fs.writeFileSync(path.join(tmpDir, 'index.html'), beforeBoot(baseHtml, 'function zzBroken( {'));
let r1 = spawnSync(process.execPath, [gateScript, '--quiet', '--target', tmpDir], { encoding: 'utf8' });
if (r1.status === 1) { passed++; console.log('  ✅ البوابة أغلقت النشر على هدف به خطأ صياغة (exit=1)'); }
else { failed++; console.log('  ❌ البوابة لم تغلق النشر على هدف مكسور (exit=' + r1.status + ')'); }

// البوابة على الهدف الحقيقي يجب أن تفتح وتكتب gate.json مطابقاً
const r2 = spawnSync(process.execPath, [gateScript, '--quiet'], { encoding: 'utf8' });
if (r2.status === 0) { passed++; console.log('  ✅ البوابة فتحت النشر على الهدف الحقيقي (exit=0)'); }
else { failed++; console.log('  ❌ البوابة أغلقت الهدف الحقيقي بلا سبب (exit=' + r2.status + ')\n' + (r2.stdout || '') + (r2.stderr || '')); }

try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (e) {}

console.log(`\nالنتيجة: ${passed}/${passed + failed} اختبار حقن ناجح`);
process.exit(failed === 0 ? 0 : 1);
