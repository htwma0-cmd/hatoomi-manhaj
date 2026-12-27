// اختبارات ٠.٩-٢٥ — ملاحظات جهاز المستخدم:
// (١) وضع النص: أول آية تظهر كاملة (block لا flex-center) + السحب باللمس شغّال (touch-action pan-y)
// (٢) التسميع: لا تشغيل تلاوة أثناء الاستماع للميكروفون (زر السماع يوقف المايك لحظتها ثم يرجّعه)
// (٣) بطاقة الخطأ عائمة ملازمة للكلمة (fixed + تتحدد من موضع الكلمة) بأزرار إعادة/تجاوز/رجوع
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { loadApp } from '../harness/dom.mjs';
import { parseCss, splitSelectors, normSel, parseDecls } from '../harness/css.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
const workerFile = fs.readdirSync(DIR).filter(f => /^worker.*\.m?js$/.test(f)).sort((a, b) => Number((b.match(/v(\d+)/) || [])[1]) - Number((a.match(/v(\d+)/) || [])[1]))[0];
const worker = fs.readFileSync(DIR + '/' + workerFile, 'utf8');
const de = JSON.parse(zlib.gunzipSync(fs.readFileSync(DIR + '/de.json.gz')));
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };

// ---------- 1) الإصدار ----------
ck(html.includes("const APP_VERSION = 'v0.9-25'"), 'APP_VERSION v0.9-25');
ck((html.match(/\?v=v0\.9-25/g) || []).length === 10, 'TEX_* v0.9-25 ×10');
ck(!html.includes('v0.9-24') && !html.includes('٠.٩-٢٤'), 'no 0.9-24 left in index');
ck(sw.includes("SHELL_VER = 'hatoomi-shell-v0.9-25'") && sw.includes("APP_VER = 'v0.9-25'"), 'sw v0.9-25');
ck(workerFile === 'worker.v52.mjs', 'worker v52 highest (' + workerFile + ')');
ck(worker.includes("APP_VER='v0.9-25'") && worker.includes("build:'v0.9-25'") && worker.includes('/releases/download/v0.9-25/'), 'worker v0.9-25');
ck(worker.includes('"v0.9-25-text-flow-tashmi-silent-errfloat"'), 'worker has v0.9-25 feature');
ck(worker.includes('"v0.9-24-de-plan3-hw-contrast-about"') && worker.includes('"v0.9-23-texttop-home-nav-tj-de"'), 'old features kept');
ck(worker.includes('/.well-known/assetlinks.json') && worker.includes('app.htwma0.hatoomi'), 'worker keeps assetlinks');
{
  const i = html.indexOf('<b>ما الجديد في ٠.٩-٢٥</b>');
  ck(i > 0, 'whats-new label 0.9-25');
  const row = html.slice(i, html.indexOf('</div></div>', i) + 12);
  ck((row.match(/<span/g) || []).length === 1 && (row.match(/<\/span>/g) || []).length === 1, 'whats-new one span pair');
  ck(row.includes('وضع النص') && row.includes('التسميع') && row.includes('بطاقة الخطأ'), 'whats-new text covers 3 fixes');
  ck(!html.includes('ما الجديد في ٠.٩-٢٤'), 'old whats-new label gone');
  ck((html.match(/نسخة ٠\.٩-٢٥/g) || []).length === 8, '8 x نسخة ٠.٩-٢٥');
  ck(html.includes('<b>حتومي ٠.٩-٢٥</b>'), 'about version 0.9-25');
  ck(html.includes("function(){ return '٠.٩-٢٥'; }"), 'about row summary 0.9-25');
}

// ---------- 2) توافق بيانات لم تتغير ----------
ck(de.lessons.length === 33, 'de data kept (33 lessons)');

// ---------- 3) cascade حقيقي لوضع النص (CSS) ----------
{
  const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join('\n');
  const parsed = parseCss(styles);
  function spec(sel) {
    let a = 0, b = 0, c = 0;
    sel = sel.replace(/:not\(([^)]*)\)/g, (m, x) => { const s = spec(x); a += s[0]; b += s[1]; c += s[2]; return ''; });
    for (const part of sel.split(/[\s>+~]+/).filter(Boolean)) {
      a += (part.match(/#[\w-]+/g) || []).length;
      b += (part.match(/\.[\w-]+/g) || []).length + (part.match(/\[[^\]]+\]/g) || []).length + (part.match(/:(?!:)[\w-]+/g) || []).length;
      c += (part.match(/^[a-zA-Z][\w-]*/) || []).length;
    }
    return [a, b, c];
  }
  function cmpSpec(x, y) { for (let i = 0; i < 3; i++) { if (x[i] !== y[i]) return x[i] - y[i]; } return 0; }
  // هل المحدد ممكن يطابق body>div.reader>div#stage.stage.textstage مع كلاسات body المعطاة؟
  function matches(sel, bodyClasses) {
    if (/:|\[|>|\+|~/.test(sel)) return false;
    if (/\*/.test(sel)) return false;
    const parts = sel.split(/\s+/).filter(Boolean);
    if (!parts.length) return false;
    const el = parts[parts.length - 1];
    const elIds = (el.match(/#[\w-]+/g) || []);
    const elCls = (el.match(/\.[\w-]+/g) || []).map(x => x.slice(1));
    if (elIds.length && elIds[0] !== '#stage') return false;
    if (!elCls.every(c => c === 'stage' || c === 'textstage')) return false;
    if (!elCls.length && !elIds.length) return false;
    if (/^[a-zA-Z]/.test(el) && !/^div/.test(el)) return false;
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts[i];
      const cls = (p.match(/\.[\w-]+/g) || []).map(x => x.slice(1));
      const tag = (p.match(/^[a-zA-Z][\w-]*/) || [''])[0];
      const ids = (p.match(/#[\w-]+/g) || []);
      if (ids.length) return false;
      if (tag === 'body') {
        if (!cls.every(c => bodyClasses.includes(c))) return false;
      } else if (tag === 'div' || tag === '') {
        if (!cls.every(c => c === 'reader')) return false;
        if (!cls.length) return false;
      } else return false;
    }
    return true;
  }
  function effective(bodyClasses, prop) {
    let best = null;
    for (const r of parsed.rules) {
      if (r.media) continue;
      for (const raw of splitSelectors(r.sel)) {
        const sel = normSel(raw);
        if (!matches(sel, bodyClasses)) continue;
        for (const d0 of r.decls) {
          let d = d0;
          if (d0.prop === 'padding' && prop === 'padding-top') {
            const parts = d0.val.replace(/\s*\([^)]*\)/g, m => m.replace(/ /g, '_')).split(/\s+/);
            d = { prop: 'padding-top', val: (parts[0] || '').replace(/_/g, ' '), important: d0.important };
          }
          if (d.prop !== prop) continue;
          const cand = { val: d.val, important: d.important, order: r.order, sp: spec(sel), sel };
          if (!best) { best = cand; continue; }
          if (cand.important !== best.important) { if (cand.important) best = cand; continue; }
          const cs = cmpSpec(cand.sp, best.sp);
          if (cs > 0 || (cs === 0 && cand.order > best.order)) best = cand;
        }
      }
    }
    return best;
  }
  for (const bodyClasses of [['r10-text'], ['r10-text', 'r10-tj-on'], ['r10-text', 'r10-tj-on', 'chromeless']]) {
    const tag = bodyClasses.join('.');
    ck((effective(bodyClasses, 'display') || {}).val === 'block', 'text stage display:block [' + tag + '] got ' + JSON.stringify(effective(bodyClasses, 'display')));
    ck((effective(bodyClasses, 'align-items') || {}).val === 'flex-start', 'text stage align-items:flex-start [' + tag + ']');
    ck((effective(bodyClasses, 'justify-content') || {}).val === 'flex-start', 'text stage justify-content:flex-start [' + tag + ']');
    ck((effective(bodyClasses, 'touch-action') || {}).val === 'pan-y', 'text stage touch-action:pan-y [' + tag + ']');
    ck((effective(bodyClasses, 'overflow-y') || {}).val === 'auto', 'text stage overflow-y:auto [' + tag + ']');
  }
  const pad1 = (effective(['r10-text'], 'padding-top') || {}).val || '';
  const pad2 = (effective(['r10-text', 'r10-tj-on'], 'padding-top') || {}).val || '';
  const pad3 = (effective(['r10-text', 'r10-tj-on', 'chromeless'], 'padding-top') || {}).val || '';
  ck(/124px/.test(pad1) && /safe-area-inset-top/.test(pad1), 'padding-top 124 + safe (plain) got ' + pad1);
  ck(/176px/.test(pad2), 'padding-top 176 + safe (tajweed) got ' + pad2);
  ck(/58px/.test(pad3), 'padding-top 58 + safe (chromeless + tajweed) got ' + pad3);
  // القاعدة الجديدة نفسها
  ck(html.includes('body.r10-text #stage.stage.textstage{display:block !important;align-items:flex-start !important;justify-content:flex-start !important;touch-action:pan-y !important'), 'text stage flow rule exists');
}

// ---------- 4) التسميع الصامت أثناء الاستماع ----------
{
  const r10Start = html.indexOf('حتومي ٠.٩-١٩ — قراءة');
  ck(r10Start > 0, 'r10 layer present');
  const r10 = html.slice(r10Start, html.lastIndexOf('window.HatR10'));
  ck(r10.includes('if(T.on && !T._micPause) return;'), 'twPlayWord guards listening mode');
  ck(!r10.includes('if(T.wIdx !== oldIdx && T.on && !T.hideAyah)'), 'no auto audio on advancing words while listening');
  ck(!r10.includes('if(!T.hideAyah) twPlayWord();'), 'no auto audio on skip/retry/prev');
  ck(!r10.includes('if(!T.hideAyah && !T.wPlaying) twPlayWord();'), 'no auto audio on listen start');
  ck(r10.includes('T._micPause = true;') && r10.includes('twStopRec();') && r10.includes('twRecBegin();'), 'manual listen pauses mic and resumes it');
  ck(r10.includes("|| T._micPause) return;"), 'rec.onresult ignores paused mic');
  ck(r10.includes('T.on && !T._micPause && T.wordMode'), 'rec.onend does not restart while paused');
  ck(html.includes('tsh-listenhint') && html.includes('أثناء الاستماع للميكروفون لا') && html.includes('ويوقف المايك لحظتها'), 'listen hint shown on tashmi tab');
}

// ---------- 5) بطاقة الخطأ العائمة ----------
{
  ck(html.includes('.tw-errbox.tw-errfloat{position:fixed;'), 'errfloat CSS fixed');
  ck(html.includes('.tw-errfloat') && html.includes(".tw-errfloat'") || html.includes("add('tw-errfloat')"), 'errfloat class added in JS');
  ck(html.includes("box.classList.add('tw-errfloat')") && html.includes("box.setAttribute('role','alert')"), 'error card gets float class + role alert');
  ck(html.includes('function r10PosErrFloat()'), 'position helper exists');
  ck(html.includes("document.querySelector('#twStrip .tw-w[data-i=\"' + T.wErrAt + '\"]')"), 'card anchors to the wrong word');
  ck(html.includes('getBoundingClientRect') && html.includes('limitBottom'), 'card clamps inside viewport above floating bar');
  ck(html.includes("window.addEventListener('scroll', function(){ try{ r10PosErrFloat(); }") , 'reposition on scroll');
  ck(html.includes("document.querySelector('body > #twErrBox')"), 'stale error card removed on render');
  ck(html.includes("document.querySelector('#twStrip .tw-w.cur') || (T.wErrAt >= 0 ? document.querySelector('#twStrip .tw-w.wrong') : null)"), 'twPaint scrolls to wrong word');
}

// ---------- 6) سلوك DOM محاكى ----------
{
  let created = 0, plays = 0;
  globalThis.Audio = function () {
    created++;
    this._h = {};
    this.preload = ''; this.src = ''; this.currentTime = 0; this.duration = 10; this.readyState = 4; this.paused = true;
    this.addEventListener = (n, f) => { this._h[n] = f; };
    this.removeEventListener = () => {};
    this.load = () => {};
    this.play = () => { plays++; this.paused = false; return Promise.resolve(); };
    globalThis.__lastAudio = this;
    this.pause = () => { this.paused = true; };
  };
  const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-25' });
  ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
  const s = A.api.state;
  s.unlocked = true; s.view = 'quran'; s.qtab = 'tashmi'; s.page = 1;
  s.curPage = { number: 1, ayahs: [
    { number: 1, numberInSurah: 1, surah: { number: 1, name: 'الفاتحة' }, text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', page: 1 },
    { number: 2, numberInSurah: 2, surah: { number: 1, name: 'الفاتحة' }, text: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', page: 1 },
  ] };
  s.tashmi = { view: 'text', wordMode: true, on: false, activeRefs: null, refs: [], refPage: null };
  A.api.render();
  let h = globalThis.document.querySelector('#app').innerHTML;
  ck(h.includes('tsh-listenhint') && h.includes('أسمعك') === false, 'tashmi tab renders with listen hint');
  ck(h.includes('تسميع') || h.includes('سمّع كلمة بكلمة'), 'tashmi word tab rendered');
  const T = s.tashmi;
  ck(Array.isArray(T.activeRefs) && T.activeRefs.length > 0, 'active refs built (' + (T.activeRefs ? T.activeRefs.length : 0) + ')');

  // (أ) أثناء الاستماع: كلمة صحيحة تتقدّم بدون أي صوت تلاوة
  T.on = true; created = 0; plays = 0;
  const first = T.activeRefs[0];
  A.api.H.r10TshType(first.raw);
  ck(T.wIdx === 1, 'correct word advances while listening (' + T.wIdx + ')');
  ck(T.wSt[0] === 1, 'word marked ok');
  ck(created === 0 && plays === 0, 'NO recitation audio while listening (created=' + created + ', plays=' + plays + ')');

  // (ب) أثناء الاستماع: كلمة غلط توقف وتفتح بطاقة الخطأ بدون صوت
  created = 0; plays = 0;
  A.api.H.r10TshType('كلمة-غلط-تماما');
  ck(T.wErrAt === 1 && T.wSt[1] === 2, 'wrong word flags error at index 1');
  ck(T.on === false, 'listening stops on error');
  ck(created === 0 && plays === 0, 'NO recitation audio on error');

  // (ج) زر «اسمع الكلمة» أثناء الاستماع: يوقف المايك لحظتها ويشغّل الكلمة وحدها
  T.wErrAt = -1; T.wSt[1] = 0; T.on = true; T._micPause = false;
  created = 0; plays = 0;
  A.api.H.r10TshPlay();
  if (globalThis.__lastAudio && globalThis.__lastAudio._h && globalThis.__lastAudio._h.loadedmetadata) globalThis.__lastAudio._h.loadedmetadata();
  ck(created >= 1, 'manual listen creates audio');
  ck(T._micPause === true, 'manual listen pauses mic (micPause=true)');
  ck(T.wPlaying === true || plays >= 1, 'manual listen plays word (playing=' + T.wPlaying + ', plays=' + plays + ')');

  // (د) بعد الخطأ: wIdx ما تقدّمش، وزر إعادة المحاولة يرجع الحالة ويلغي الخطأ
  T.on = true; T._micPause = false;
  A.api.H.r10TshType('غلط-تاني');
  ck(T.wErrAt === 1, 'second wrong word flags error at 1 again');
  A.api.H.r10TshRetry();
  ck(T.wErrAt === -1 && T.wSt[1] === 0 && T.on === true, 'retry clears error and resumes listening');
  ck(T._micPause === false, 'retry resets mic pause');

  // (هـ) تجاوز الكلمة يقدّم للكلمة التالية بدون تشغيل صوت
  created = 0; plays = 0;
  A.api.H.r10TshSkip();
  ck(T.wIdx === 2, 'skip advances word');
  ck(created === 0 && plays === 0, 'NO audio on skip while listening');
  delete globalThis.Audio; delete globalThis.__lastAudio;
}

console.log((fails ? '❌ ' : '✅ ') + 'test_v0925: ' + oks + '/' + (oks + fails));
process.exit(fails ? 1 : 0);
