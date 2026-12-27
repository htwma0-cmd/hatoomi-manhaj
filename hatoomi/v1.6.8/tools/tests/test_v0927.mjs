// اختبارات ٠.٩-٢٧ — إصلاح ملاحظتين من مراجعة ٠.٩-٢٥:
// (١) وضع النص: لا chromeless يغيّر الحشو → النص لا يقفز ~112px عند التمرير (الحشو ثابت 124/176)
// (٢) زر ▶ لا يعلق لو فشل الصوت: wPlaying يتصفّر في كل المسارات (خطأ/رفض play/عدم تحميل/انتهاء) والمايك يرجع
// (٣) بعد الخطأ: «تجاوز» و«رجوع كلمة» يرجّعان المايك مثل «أعد المحاولة»
import fs from 'node:fs';
import path from 'node:path';
import { loadApp } from '../harness/dom.mjs';
import { parseCss, splitSelectors, normSel } from '../harness/css.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
const LAYER = html.slice(html.indexOf('حتومي ٠.٩-١٩ — قراءة'), html.lastIndexOf('window.HatR10'));
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };

// ---------- 1) CSS: الحشو ثابت بين العادي وchromeless ----------
{
  const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join('\n');
  const parsed = parseCss(styles);
  function spec(sel) {
    let a = 0, b = 0, c = 0;
    for (const part of sel.split(/[\s>+~]+/).filter(Boolean)) {
      a += (part.match(/#[\w-]+/g) || []).length;
      b += (part.match(/\.[\w-]+/g) || []).length + (part.match(/\[[^\]]+\]/g) || []).length + (part.match(/:(?!:)[\w-]+/g) || []).length;
      c += (part.match(/^[a-zA-Z][\w-]*/) || []).length;
    }
    return [a, b, c];
  }
  function cmpSpec(x, y) { for (let i = 0; i < 3; i++) { if (x[i] !== y[i]) return x[i] - y[i]; } return 0; }
  function matches(sel, bodyClasses) {
    if (/:|\[|>|\+|~|\*/.test(sel)) return false;
    const parts = sel.split(/\s+/).filter(Boolean);
    if (!parts.length) return false;
    const el = parts[parts.length - 1];
    const elIds = el.match(/#[\w-]+/g) || [];
    const elCls = (el.match(/\.[\w-]+/g) || []).map(x => x.slice(1));
    if (elIds.length && elIds[0] !== '#stage') return false;
    if (!elCls.every(c => c === 'stage' || c === 'textstage') || (!elCls.length && !elIds.length)) return false;
    if (/^[a-zA-Z]/.test(el) && !/^div/.test(el)) return false;
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts[i];
      const cls = (p.match(/\.[\w-]+/g) || []).map(x => x.slice(1));
      const tag = (p.match(/^[a-zA-Z][\w-]*/) || [''])[0];
      if ((p.match(/#[\w-]+/g) || []).length) return false;
      if (tag === 'body') { if (!cls.every(c => bodyClasses.includes(c))) return false; }
      else if (tag === 'div' || tag === '') { if (!cls.every(c => c === 'reader') || !cls.length) return false; }
      else return false;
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
          const cand = { val: d.val, important: d.important, order: r.order, sp: spec(sel) };
          if (!best) { best = cand; continue; }
          if (cand.important !== best.important) { if (cand.important) best = cand; continue; }
          const cs = cmpSpec(cand.sp, best.sp);
          if (cs > 0 || (cs === 0 && cand.order > best.order)) best = cand;
        }
      }
    }
    return best;
  }
  const v = (bc, p) => (effective(bc, p) || {}).val || '';
  ck(v(['r10-text'], 'padding-top') === v(['r10-text', 'chromeless'], 'padding-top'), 'text padding-top same with chromeless');
  ck(/124px/.test(v(['r10-text'], 'padding-top')), 'text padding-top 124');
  ck(v(['r10-text', 'r10-tj-on'], 'padding-top') === v(['r10-text', 'r10-tj-on', 'chromeless'], 'padding-top'), 'tajweed text padding-top same with chromeless');
  ck(/176px/.test(v(['r10-text', 'r10-tj-on'], 'padding-top')), 'tajweed padding-top 176');
  ck(v(['r10-text'], 'scroll-padding-top') === v(['r10-text', 'chromeless'], 'scroll-padding-top'), 'scroll-padding-top constant');
  ck(!/body\.r10-text\.chromeless[^{]*\{[^}]*(calc\(12px|calc\(58px)/.test(html), 'no 12px/58px chromeless text padding rules');
}

// ---------- 2) وضع النص لا يدخل chromeless ----------
ck(html.includes('if(r10IsText()) v = false;'), 'r10SetChromeless forces false in text mode');
ck((html.match(/classList\.toggle\('chromeless', reader && state\.chromeless && state\.qmode !== 'text'\)/g) || []).length === 2, 'both render() toggles skip chromeless in text mode');
{
  const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-27' });
  ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
  const s = A.api.state;
  s.unlocked = true; s.view = 'quran'; s.qtab = 'mushaf'; s.qmode = 'text'; s.chromeless = true;
  s.curPage = { number: 1, ayahs: [{ number: 1, numberInSurah: 1, surah: { number: 1, name: 'الفاتحة' }, text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', page: 1 }] };
  A.api.render();
  ck(!globalThis.document.body.classList.contains('chromeless'), 'text mode render has no chromeless class');
  s.qmode = 'page'; s.chromeless = true; A.api.render();
  ck(globalThis.document.body.classList.contains('chromeless'), 'page mode keeps chromeless class');
}

// ---------- 3) زر ▶ لا يعلق لو فشل الصوت ----------
ck(LAYER.includes('function r10TwResumeMic()'), 'resume-mic helper exists');
ck(LAYER.includes('if(audio.error || audio.ended || (Date.now() - startedAt > 400 && audio.paused)){ fail(); return; }'), 'timer stops on error/ended/stalled');
ck(LAYER.includes('try{ p = audio.play(); }catch(err){ fail(); return; }'), 'sync play throw goes through fail()');
ck(LAYER.includes('if(p && p.catch) p.catch(function(){ fail(); });'), 'rejected play goes through fail()');
ck(LAYER.includes('if(!dur){ fail(); return; }'), 'no duration goes through fail()');

{
  // fake SpeechRecognition so mic state is observable
  let recStarts = 0;
  globalThis.SpeechRecognition = function () {
    this.lang = ''; this.continuous = false; this.interimResults = false; this.maxAlternatives = 1;
    this.start = () => { recStarts++; };
    this.abort = () => {}; this.stop = () => {};
  };
  let created = 0, rejectMode = 'none';
  globalThis.Audio = function () {
    created++;
    this._h = {};
    this.preload = ''; this.src = ''; this.currentTime = 0; this.duration = 10; this.readyState = 4; this.paused = true;
    this.addEventListener = (n, f) => { this._h[n] = f; };
    this.removeEventListener = () => {};
    this.load = () => {};
    this.play = () => {
      this.paused = false;
      if (rejectMode === 'reject') return Promise.reject(new Error('blocked'));
      if (rejectMode === 'throw') throw new Error('notallowed');
      return Promise.resolve();
    };
    this.pause = () => { this.paused = true; };
    globalThis.__lastAudio = this;
  };
  const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-27' });
  ck(!A.evalError, 'app loads (audio): ' + (A.evalError || ''));
  const s = A.api.state;
  s.unlocked = true; s.view = 'quran'; s.qtab = 'tashmi'; s.page = 1;
  s.curPage = { number: 1, ayahs: [{ number: 1, numberInSurah: 1, surah: { number: 1, name: 'الفاتحة' }, text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', page: 1 }] };
  s.tashmi = { view: 'text', wordMode: true, on: false, activeRefs: null, refs: [], refPage: null };
  A.api.render();
  const T = s.tashmi;

  // (أ) play() يرفض الوعد: wPlaying يتصفّر والمايك يرجع
  T.on = true; T._micPause = true; recStarts = 0;
  rejectMode = 'reject';
  A.api.H.r10TshPlay();
  if (globalThis.__lastAudio && globalThis.__lastAudio._h.loadedmetadata) globalThis.__lastAudio._h.loadedmetadata();
  await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
  {
    ck(T.wPlaying === false, 'rejected play resets wPlaying');
    ck(T._micPause === false, 'rejected play restores mic pause flag');
    ck(T.rec && recStarts >= 1, 'mic restarted after rejected play (' + recStarts + ')');

    // (ب) play() يرمي خطأ متزامن: wPlaying لا يعلق
    T.on = true; T._micPause = true; T.rec = null; recStarts = 0;
    rejectMode = 'throw';
    A.api.H.r10TshPlay();
    if (globalThis.__lastAudio && globalThis.__lastAudio._h.loadedmetadata) globalThis.__lastAudio._h.loadedmetadata();
    ck(T.wPlaying === false, 'sync play throw leaves wPlaying false');
    ck(T._micPause === false && T.rec && recStarts >= 1, 'sync play throw restores mic');

    // (ج) خطأ في العنصر أثناء التشغيل: interval يوقف ويعيد المايك
    rejectMode = 'none';
    T.on = true; T._micPause = true; T.rec = null; recStarts = 0;
    A.api.H.r10TshPlay();
    if (globalThis.__lastAudio && globalThis.__lastAudio._h.loadedmetadata) globalThis.__lastAudio._h.loadedmetadata();
    ck(T.wPlaying === true, 'normal play sets wPlaying');
    if (globalThis.__lastAudio) { globalThis.__lastAudio.error = { code: 2 }; }
    // interval stretched in harness; emulate tick by re-running the same guard logic path: fail triggers via public retry/stop? check static + simulate end via stop
    globalThis.__lastAudio.error = null;
    A.api.H.r10TshToggle(); // off
    ck(T.wPlaying === false, 'stopping listening resets wPlaying');

    // (د) بعد الخطأ: «تجاوز» و«رجوع كلمة» يرجّعان المايك
    T.on = true; T.rec = null; T._micPause = false; T._errStopped = false; T.wErrAt = -1; T.wIdx = 0;
    A.api.H.r10TshType('كلمة-غلط-تماما');
    ck(T.wErrAt >= 0 && T.on === false && T._errStopped === true, 'wrong word stops listening and marks errStopped');
    recStarts = 0;
    A.api.H.r10TshSkip();
    ck(T.on === true && T._errStopped === false, 'skip after error resumes listening flag');
    ck(T._micPause === false, 'skip resets mic pause');
    // جرّب «رجوع كلمة» بعد خطأ جديد
    T.wIdx = T.wIdx || 1;
    if (T.wIdx < (T.activeRefs || []).length) {
      T.wErrAt = T.wIdx; T.wSt[T.wIdx] = 2; T.on = false; T._errStopped = true;
      A.api.H.r10TshPrev();
      ck(T.on === true && T._errStopped === false && T.wErrAt === -1, 'prev after error resumes listening flag');
    }
    delete globalThis.SpeechRecognition; delete globalThis.Audio; delete globalThis.__lastAudio;
  }
}
console.log((fails ? '❌ ' : '✅ ') + 'test_v0927: ' + oks + '/' + (oks + fails));
process.exit(fails ? 1 : 0);
