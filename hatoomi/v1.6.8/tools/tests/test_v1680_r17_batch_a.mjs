// اختبارات v1.6.8-r17 — الدفعة أ (r15-a): ثيم داكن ٧ صفحات · حقول اختيار ٢٤×٢٤ بحوض ٤٤ ·
// حقل بحث عيّنة B ٤٤ · حالات أزرار (ابدأ/مجموعة جديدة/تشغيل المصحف/التسميع) · حلقة تركيز ٩٠ رابط/زر ▶ · حدود الحقول الداكنة 4.35
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const read = f => fs.readFileSync(path.join(DIR, f), 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };

const DARK7 = ['cards-engine.html', 'daily-tasks.html', 'design-samples-a.html', 'design-samples-b.html', 'english-exam.html', 'english-trainer.html', 'german-trainer.html'];
const PALETTE = ['--bg:#07130f', '--panel:#10201a', '--panel2:#182e26', '--line:#5f8073', '--text:#e9f1ec', '--muted:#9bb3a9',
  '--accent:#31c79a', '--accent2:#6fe0bd', '--on-accent:#04140e', '--gold:#d9b665', '--ok:#7fdca6', '--bad:#ff9d8a'];

// ── ١) الثيم الداكن في ٧ صفحات ─────────────────────────────
for (const f of DARK7) {
  const s = read(f);
  const isB = f === 'design-samples-b.html';
  ck(s.includes('color-scheme:light dark'), `${f}: color-scheme light dark`);
  ck(s.includes('@media (prefers-color-scheme:dark)'), `${f}: prefers-color-scheme dark block`);
  ck(/html\[data-theme="dark"\]\{/.test(s), `${f}: explicit data-theme=dark block`);
  ck(/:root:not\(\[data-theme="light"\]\)\{/.test(s), `${f}: light theme opt-out honored`);
  if (isB) {
    ck(s.includes('--bg:#131418') && s.includes('--ink:#f1efe8') && s.includes('--accent:#ff8279'), `${f}: B palette`);
  } else {
    for (const p of PALETTE) ck(s.includes(p), `${f}: palette ${p}`);
  }
  ck(s.trimEnd().endsWith('</html>'), `${f}: html still closes cleanly`);
}

// ── ٢) حقول الاختيار ٢٤×٢٤ وحوض الضغط ٤٤ (بلا تكبير المربع) ──
for (const f of ['design-lab-3d.html', 'design-lab-layout.html', 'design-lab-motion.html']) {
  const s = read(f);
  ck(s.includes('input[type=checkbox],input[type=radio]{min-inline-size:24px;min-block-size:24px}'), `${f}: checkbox/radio box stays 24`);
  ck(s.includes('.chk,.chk.full{min-block-size:44px}'), `${f}: .chk hit area 44`);
  ck(!/\.chk input\{[^}]*width:44px/.test(s), `${f}: checkbox visual box is not enlarged to 44`);
  ck(/\.chk input\{width:22px;height:22px/.test(s), `${f}: existing base rule kept (min 24 overrides)`);
}

// ── ٣) حقل بحث عيّنة B ٤٤ ───────────────────────────────────
const dsb = read('desktop-sample-b.html');
ck(dsb.includes('#q{min-inline-size:44px;min-block-size:44px}'), 'desktop-sample-b: #q 44');
ck(/id="q"/.test(dsb), 'desktop-sample-b: #q element exists');

// ── ٤) حالات الأزرار: ابدأ · مجموعة جديدة · تشغيل · التسميع ──
const adh = read('adhkar.html');
ck(adh.includes('.btn.main:hover{filter:brightness(.96)}') && adh.includes('.btn.main:active{transform:scale(.97)}') && adh.includes('.btn.main:focus-visible{outline:2px solid var(--accent);outline-offset:2px}'), 'adhkar: .btn.main hover/active/focus-visible');
ck(/class="btn main"[^>]*>ابدأ</.test(adh), 'adhkar: ابدأ button uses .btn.main');
const cards = read('cards-engine.html');
ck(cards.includes('.btn.primary:hover{filter:brightness(.96)}') && cards.includes('.btn.primary:active{transform:scale(.97)}') && cards.includes('.btn.primary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}'), 'cards-engine: .btn.primary hover/active/focus-visible');
ck(/class="btn primary wide" data-act="deckNew"[^>]*>مجموعة جديدة</.test(cards), 'cards-engine: مجموعة جديدة button uses .btn.primary');
const idx = read('index.html');
for (const sel of ['#dockplay:hover', '#dockplay:active', '#dockplay:focus-visible', '#twMicBtn:hover', '#twMicBtn:active', '#twMicBtn:focus-visible']) {
  ck(idx.includes(sel), `index: ${sel}`);
}
ck(/id="dockplay"/.test(idx), 'index: #dockplay exists');
ck(/id="twMicBtn"/.test(idx), 'index: #twMicBtn exists');

// ── ٥) حلقة التركيز لمكتبة البحث العلمي وأزرار ▶ ────────────
ck(idx.includes('.rlib a:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:8px}'), 'index: .rlib a focus ring');
ck(idx.includes('.list-item a.btn.sm:focus-visible{outline:2px solid var(--accent);outline-offset:2px}'), 'index: .list-item a.btn.sm (▶) focus ring');
ck(idx.includes("h += '<a href=\"'+it.u+'\" target=\"_blank\" rel=\"noopener\"><b>'"), 'index: library renders .rlib a links');
ck(idx.includes("▶</a></div>"), 'index: ▶ buttons render as .list-item a.btn.sm');
const data = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(DIR, 'data.json.gz'))).toString('utf8'));
const libLinks = (data.r.lib || []).reduce((a, g) => a + (g.items || []).length, 0);
ck(libLinks === 45, `research library links = ${libLinks}`);
const manhaj = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(DIR, 'manhaj.json.gz'))).toString('utf8'));
let vids = 0; const walk = o => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { for (const [k, v] of Object.entries(o)) { if (k === 'videos' && Array.isArray(v)) vids += v.length; walk(v); } } };
walk(manhaj);
ck(vids > 0, `manhaj raw video links = ${vids}`);

// ── ٦) حدود الحقول الداكنة ≥ 4.35 على الخلفية ───────────────
const hex = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const lum = rgb => { const a = rgb.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
const cr = (a, b) => { const x = lum(hex(a)), y = lum(hex(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const borderOnBg = cr('#5f8073', '#07130f');
ck(Math.abs(borderOnBg - 4.35) < 0.05, `dark field border on bg = ${borderOnBg.toFixed(2)} (~4.35)`);
ck(borderOnBg >= 3, 'dark field border on bg >= 3:1 non-text');
ck(cr('#5f8073', '#10201a') >= 3, 'dark field border on panel >= 3:1');
for (const [n, fg, bg] of [
  ['dark text on bg', '#e9f1ec', '#07130f'], ['dark text on panel', '#e9f1ec', '#10201a'],
  ['dark muted on bg', '#9bb3a9', '#07130f'], ['dark muted on panel', '#9bb3a9', '#10201a'],
  ['dark accent on bg', '#31c79a', '#07130f'], ['dark on-accent on accent', '#04140e', '#31c79a'],
  ['B dark ink on bg', '#f1efe8', '#131418'], ['B dark muted on bg', '#a9adb6', '#131418'],
  ['B dark hair on bg', '#6b6f78', '#131418'], ['B dark accent on bg', '#ff8279', '#131418'],
]) ck(cr(fg, bg) >= (n.includes('hair') ? 3 : 4.5), `contrast ${n}: ${cr(fg, bg).toFixed(2)}`);

// ── ٧) أزرار إضافية في index ────────────────────────────────
for (const sel of ['#dzbase,#dzfg{min-inline-size:44px;min-block-size:44px}', 'select#dztyperatio{min-block-size:44px}']) ck(idx.includes(sel), `index: ${sel}`);
ck(/id="dzbase"/.test(idx) && /id="dzfg"/.test(idx) && /id="dztyperatio"/.test(idx), 'index: dz base/fg/typeratio exist');

// ── ٨) لا حذف لأي سطر من r16 (الوسوم والوحدات الأساسية باقية) ──
for (const f of ['english-exam.html', 'english-trainer.html', 'german-trainer.html']) {
  const s = read(f);
  ck(s.includes('function paintVoiceNote()'), `${f}: r16 voice bar kept`);
  ck(s.includes('#voice-note{position:fixed;inset-inline:0;'), `${f}: r16 fixed voice bar css kept`);
  ck(s.includes('rel="preload"'), `${f}: r16 preloads kept`);
}

console.log(fails ? `❌ test_v1680_r17_batch_a: ${oks} ok, ${fails} fail` : `✅ test_v1680_r17_batch_a: ${oks} ok, 0 fail`);
process.exit(fails ? 1 : 0);
