// اختبارات v1.6.8-r19 — الدفعة المدموجة r15 (أ + ب):
// حالات .btn.icon/.chip في الأذكار · حلقة تركيز [role=button] + سكربت onclick→أزرار في ٨ صفحات ·
// #dzbg ٤٤ وحدود الشل الداكن 4.35 في index · إصلاح تعارض قاعدة علامة الاختيار (الأعلى تبايناً بقيت) ·
// لا تراجع عن الدفعة أ (اللوحة الداكنة 4.35 · أزرار .btn.primary · ‎--hair‎ في العيّنة B)
import fs from 'node:fs';
import path from 'node:path';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const read = f => fs.readFileSync(path.join(DIR, f), 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };

const KBD_SEL = "[onclick]:not(button):not(a):not(input):not(select):not(textarea):not(summary):not([role])";
const FOCUS_RULE = '[role=button]:focus-visible{outline:2px solid var(--accent);outline-offset:2px}';

// ── ١) الأذكار: حالات .btn.icon و.chip ──
const adh = read('adhkar.html');
for (const s of [
  '.btn.icon:hover{background:var(--panel2);border-color:var(--line2)}',
  '.btn.icon:active{transform:scale(.97)}',
  '.btn.icon:focus-visible{outline:2px solid var(--accent);outline-offset:2px}',
  '.chip:hover{background:var(--panel2);border-color:var(--accent)}',
  '.chip:active{transform:scale(.97)}',
  '.chip[aria-pressed=true]:hover{filter:brightness(1.08)}',
  '.chip:focus-visible{outline:2px solid var(--accent);outline-offset:2px}',
]) ck(adh.includes(s), `adhkar: ${s}`);
ck(adh.includes('.btn.main:hover{filter:brightness(.96)}'), 'adhkar: r15-a .btn.main states kept');
ck(adh.includes('r15-b: حالات .btn.icon و.chip'), 'adhkar: r15-b block present');
ck(/class="btn icon|class="icon btn/.test(adh) || adh.includes('.btn.icon'), 'adhkar: .btn.icon style target exists');
ck(adh.includes('aria-pressed'), 'adhkar: aria-pressed chips exist');

// ── ٢) سكربت onclick→أزرار + حلقة التركيز في الصفحات الثمانية ──
const KBD_PAGES = ['index.html', 'design-lab.html', 'design-lab-3d.html', 'design-lab-images.html',
  'design-lab-layout.html', 'design-lab-motion.html', 'design-lab-video.html', 'makharij-3d.html'];
for (const f of KBD_PAGES) {
  const s = read(f);
  ck(s.includes(FOCUS_RULE), `${f}: [role=button]:focus-visible rule`);
  ck(s.includes("var SEL='" + KBD_SEL + "'"), `${f}: onclick selector`);
  ck(s.includes("el.setAttribute('role','button')"), `${f}: sets role=button`);
  ck(s.includes("if(!el.hasAttribute('tabindex')) el.setAttribute('tabindex','0')"), `${f}: sets tabindex 0`);
  ck(s.includes("if(e.key==='Enter'||e.key===' ')"), `${f}: Enter/Space key handler`);
  ck(s.includes("el.addEventListener('keydown'"), `${f}: keydown listener`);
  ck(s.includes("new MutationObserver(fix)"), `${f}: MutationObserver keeps dynamic nodes`);
  ck(s.includes("if(document.readyState!=='loading') fix(); else document.addEventListener('DOMContentLoaded',fix)"), `${f}: readyState guard`);
  ck(s.trimEnd().endsWith('</html>'), `${f}: html closes cleanly`);
  // السكربت الجديد لا يستدعي دوال التطبيق (مستقل)
  const blk = s.slice(s.indexOf(KBD_SEL) - 300);
  ck(!/H\.\w+\(/.test(blk.split('</script>')[0] || ''), `${f}: keyboard shim self-contained`);
}

// ── ٣) index: #dzbg ٤٤ + حدود الشل الداكن 4.35 ──
const idx = read('index.html');
ck(idx.includes('#dzbg{min-inline-size:44px;min-block-size:44px}'), 'index: #dzbg 44px');
ck(/id="dzbg"/.test(idx), 'index: #dzbg element exists');
ck(idx.includes('@media (prefers-color-scheme:dark){\n :root:not([data-theme="light"]){--line:#5f8073;--line2:#5f8073}\n}'), 'index: dark shell --line/--line2 override (prefers)');
ck(idx.includes('html[data-theme="dark"]{--line:#5f8073;--line2:#5f8073}'), 'index: dark shell --line/--line2 override (data-theme)');
for (const s of ['#dockplay:hover,#twMicBtn:hover{filter:brightness(1.12)}', '#dzbase,#dzfg{min-inline-size:44px;min-block-size:44px}',
  'select#dztyperatio{min-block-size:44px}', '.rlib a:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:8px}',
  '.list-item a.btn.sm:focus-visible{outline:2px solid var(--accent);outline-offset:2px}']) {
  ck(idx.includes(s), `index: r15-a kept — ${s.slice(0, 40)}`);
}

// ── ٤) إصلاح تعارض قاعدة علامة الاختيار ──
const sa = read('design-samples-a.html');
ck(sa.includes('.tasks input:checked{background:var(--accent) padding-box;box-shadow:inset 0 0 0 5px var(--on-accent),inset 0 0 0 12px var(--accent)}'), 'samples-a: higher-contrast checked ring order');
ck(!sa.includes('.tasks input:checked{box-shadow:inset 0 0 0 5px var(--accent),inset 0 0 0 12px var(--on-accent)}'), 'samples-a: old lower-contrast late rule removed');
ck(sa.includes('input[type=checkbox]{accent-color:var(--accent)}'), 'samples-a: accent-color rule');

const sb = read('design-samples-b.html');
ck(sb.includes('.tasks input:checked{background:var(--accent) padding-box;box-shadow:inset 0 0 0 2px var(--bg),inset 0 0 0 5px var(--accent)}'), 'samples-b: checked ring uses --bg on --accent');
ck(!sb.includes('inset 0 0 0 2px var(--ink),inset 0 0 0 5px var(--bg)'), 'samples-b: old --ink rule removed');
ck(sb.includes('input[type=checkbox]{accent-color:var(--accent)}'), 'samples-b: accent-color rule');

const sc = read('design-samples-c.html');
ck(sc.includes('.tasks input:checked{background:var(--accent) padding-box;box-shadow:inset 0 0 0 7px var(--lamp),inset 0 0 0 14px var(--accent)}'), 'samples-c: checked ring order fixed');
ck(!sc.includes('inset 0 0 0 7px var(--accent),inset 0 0 0 14px var(--lamp)'), 'samples-c: old ring order removed');

const dsb = read('desktop-sample-b.html');
ck(dsb.includes('.tasklist input:checked{background:var(--accent) padding-box;box-shadow:inset 0 0 0 2px var(--bg),inset 0 0 0 5px var(--accent)}'), 'desktop-sample-b: checked ring uses --bg on --accent');
ck(!dsb.includes('.tasklist input:checked{background:var(--accent) padding-box;box-shadow:inset 0 0 0 2px var(--ink),inset 0 0 0 5px var(--bg)}'), 'desktop-sample-b: old --ink rule removed');
ck(dsb.includes('#q{min-inline-size:44px;min-block-size:44px}'), 'desktop-sample-b: #q 44 kept');

// ── ٥) تباين علامة الاختيار (6.95 نهاري / 7.64 داكن في B) وحساب مستقل ──
const hex = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const lum = rgb => { const a = rgb.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
const cr = (a, b) => { const x = lum(hex(a)), y = lum(hex(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const bLight = cr('#b3121d', '#ffffff'), bDark = cr('#ff8279', '#131418');
ck(Math.abs(bLight - 6.95) < 0.05, `samples-b light check contrast ~6.95 (actual ${bLight.toFixed(2)})`);
ck(Math.abs(bDark - 7.64) < 0.05, `samples-b dark check contrast ~7.64 (actual ${bDark.toFixed(2)})`);
ck(bLight >= 4.5 && bDark >= 4.5, 'samples-b check contrast AA both themes');
const aLight = cr('#17614c', '#f6f8f7'), aDark = cr('#31c79a', '#07130f');
ck(aLight >= 4.5 && aDark >= 4.5, `samples-a check contrast AA (${aLight.toFixed(2)} / ${aDark.toFixed(2)})`);

// ── ٦) حراسة الدفعة أ ضد التراجع (الباتش المدموج كان يرجّع لوحة أقدم) ──
const DARK6 = ['cards-engine.html', 'daily-tasks.html', 'design-samples-a.html', 'design-samples-b.html', 'english-exam.html', 'english-trainer.html', 'german-trainer.html'];
for (const f of DARK6) {
  const s = read(f);
  if (f === 'design-samples-b.html') {
    ck(s.includes('--line:#f1efe8') && s.includes('--accent:#ff8279') && s.includes('--bg:#131418'), `${f}: B dark palette kept`);
  } else {
    ck(s.includes('--line:#5f8073'), `${f}: r15-a dark line #5f8073 kept (4.35)`);
    ck(!s.includes('--line:#264035'), `${f}: merged patch's older --line:#264035 NOT introduced`);
  }
  ck(s.includes('color-scheme:light dark') && s.includes('@media (prefers-color-scheme:dark)'), `${f}: dark theme block kept`);
}
ck(sb.includes('--hair:#6b6f78') && !sb.includes('--hair:#3a3d45'), 'samples-b: hair #6b6f78 kept (>=3:1)');
const cards = read('cards-engine.html');
ck(cards.includes('.btn.primary:hover{filter:brightness(.96)}') && cards.includes('.btn.primary:active{transform:scale(.97)}') && cards.includes('.btn.primary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}'), 'cards-engine: .btn.primary states kept');
for (const f of ['design-lab-3d.html', 'design-lab-layout.html', 'design-lab-motion.html']) {
  const s = read(f);
  ck(s.includes('input[type=checkbox],input[type=radio]{min-inline-size:24px;min-block-size:24px}'), `${f}: r15-a 24px box kept`);
  ck(s.includes('.chk,.chk.full{min-block-size:44px}'), `${f}: r15-a 44px hit area kept`);
}

// ── ٧) الهارنس يختار سكربت التطبيق (وليس آخر كتلة) مع وجود سكربت الكيبورد ──
const { appScriptIndex } = await import('../../tools/harness/util.mjs');
const { extractBlocks } = await import('../../tools/harness/util.mjs');
const blocks = extractBlocks(idx, 'script').filter(b => !/\bsrc\s*=/.test(b.attrs)).map(b => b.body);
const ai = appScriptIndex(blocks);
ck(ai >= 0 && blocks[ai].length > 100000, `harness picks main app script (block ${ai}, ${blocks[ai] ? blocks[ai].length : 0} chars)`);
ck(ai !== blocks.length - 1, 'keyboard shim is a separate later block (app is not last)');
ck(blocks[blocks.length - 1].includes(KBD_SEL), 'last block is the keyboard shim');

console.log(fails ? `❌ test_v1680_r19_r15_merged: ${oks} ok, ${fails} fail` : `✅ test_v1680_r19_r15_merged: ${oks} ok, 0 fail`);
process.exit(fails ? 1 : 0);
