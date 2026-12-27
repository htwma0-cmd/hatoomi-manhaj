// اختبارات ٠.٩-٢٦ — إصلاح الألمانية الجوهري:
// الحروف الكاملة بالنطق · الصوتيات بسرعات وتكرار · المفردات بتحكم كامل · الأهداف قابلة للتعليم ·
// المراجع لكل درس · المسار البنائي · مصطلحات القواعد · درس ٦٠ دقيقة · خطة ٣ حصص أسبوعياً تتكيّف.
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
const workerFile = fs.readdirSync(DIR).filter(f => /^worker.*\.m?js$/.test(f)).sort((a, b) => Number((b.match(/v(\d+)/) || [])[1]) - Number((a.match(/v(\d+)/) || [])[1]))[0];
const worker = fs.readFileSync(DIR + '/' + workerFile, 'utf8');
const de = JSON.parse(zlib.gunzipSync(fs.readFileSync(DIR + '/de.json.gz')));
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };

// ---------- 1) الإصدار ----------
ck(html.includes("const APP_VERSION = 'v0.9-26'"), 'APP_VERSION v0.9-26');
ck((html.match(/\?v=v0\.9-26/g) || []).length === 10, 'TEX_* v0.9-26 ×10');
ck(!html.includes('v0.9-25') && !html.includes('٠.٩-٢٥'), 'no 0.9-25 left in index');
ck(sw.includes("SHELL_VER = 'hatoomi-shell-v0.9-26'") && sw.includes("APP_VER = 'v0.9-26'"), 'sw v0.9-26');
ck(sw.includes('|tts|'), 'sw caches /api/tts');
ck(workerFile === 'worker.v53.mjs', 'worker v53 highest (' + workerFile + ')');
ck(worker.includes("APP_VER='v0.9-26'") && worker.includes("build:'v0.9-26'") && worker.includes('/releases/download/v0.9-26/'), 'worker v0.9-26');
ck(worker.includes('"v0.9-26-de-overhaul"') && worker.includes('"v0.9-26-de-alphabet"') && worker.includes('"v0.9-26-tts"'), 'worker has v0.9-26 features');
ck(worker.includes('"v0.9-25-text-flow-tashmi-silent-errfloat"') && worker.includes('"v0.9-24-de-plan3-hw-contrast-about"'), 'old features kept');
ck(worker.includes('/.well-known/assetlinks.json') && worker.includes('app.htwma0.hatoomi'), 'worker keeps assetlinks');
ck(worker.includes("path==='/api/tts'") && worker.includes('translate_tts'), 'worker tts route');
{
  const i = html.indexOf('<b>ما الجديد في ٠.٩-٢٦</b>');
  ck(i > 0, 'whats-new label 0.9-26');
  const row = html.slice(i, html.indexOf('</div></div>', i) + 12);
  ck((row.match(/<span/g) || []).length === 1 && (row.match(/<\/span>/g) || []).length === 1, 'whats-new one span pair');
  ck(row.includes('الحروف') && row.includes('٦٠ دقيقة') && row.includes('خطة المستوى'), 'whats-new covers German overhaul');
  ck(!html.includes('ما الجديد في ٠.٩-٢٥'), 'old whats-new label gone');
  ck((html.match(/نسخة ٠\.٩-٢٦/g) || []).length === 8, '8 x نسخة ٠.٩-٢٦');
  ck(html.includes('<b>حتومي ٠.٩-٢٦</b>'), 'about version 0.9-26');
  ck(html.includes("function(){ return '٠.٩-٢٦'; }"), 'about row summary 0.9-26');
}

// ---------- 2) البيانات ----------
ck(de.lessons.length === 33, 'de lessons 33 kept');
ck(Array.isArray(de.alphabet) && de.alphabet.length === 30, 'alphabet 30');
{
  const cs = de.alphabet.map(x => x.c);
  for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') ck(cs.includes(c), 'alphabet letter ' + c);
  for (const c of ['Ä', 'Ö', 'Ü', 'ß']) ck(cs.includes(c), 'alphabet umlaut ' + c);
  ck(de.alphabet.every(x => x.low && x.nameDe && x.nameAr && x.ipa && x.ex && x.exAr && x.say && x.spell), 'alphabet fields complete');
  const a = de.alphabet.find(x => x.c === 'A'), b = de.alphabet.find(x => x.c === 'ß');
  ck(a.spell === 'Anton' && a.ex === 'Apfel' && a.ipa === '/aː/', 'A card data');
  ck(b.nameDe === 'eszett' && b.ex === 'Straße', 'ß card data');
  ck(de.alphabet.filter(x => x.tip).length === 30, 'every letter has a tip');
}
ck(Array.isArray(de.gramTerms) && de.gramTerms.length === 22, 'gramTerms 22');
ck(de.gramTerms.every(t => t.de && t.ar && t.en && t.ex && t.note), 'gramTerms fields');
ck(de.lessons.every(l => l.minutes === 60 && l.coreVocab === 20), 'every lesson 60min + coreVocab 20');
ck(de.lessons.every(l => Array.isArray(l.refs) && l.refs.length >= 8), 'every lesson refs >= 8');
ck(de.lessons.every(l => Array.isArray(l.bib) && l.bib.length >= 5), 'every lesson bib >= 5');
{
  const r = de.lessons[0].refs.map(x => x.t).join(' | ');
  ck(/Netzwerk neu A1 — Kursbuch, Kapitel 1/.test(r) && /Arbeitsbuch/.test(r), 'lesson refs book + workbook');
  ck(/Goethe — Wortliste A1/.test(r) && /Lingolia/.test(r) && /Duden/.test(r) && /DWDS/.test(r) && /Prüfungstraining A1/.test(r), 'lesson refs official sources');
  ck(de.lessons[0].bib.join(' ').includes('Netzwerk neu A1. Kursbuch. Klett. Kapitel 1, ص 8–17.'), 'lesson bib citation');
  ck(de.lessons[0].refs.filter(x => x.u && /^https:\/\//.test(x.u)).length >= 8, 'refs have real https links');
  ck(de.lessons.every(l => l.refs.every(x => !x.u || /^https:\/\//.test(x.u))), 'no non-https ref urls');
}
ck(Array.isArray(de.bibliography) && de.bibliography.length >= 8, 'global bibliography');
ck(de.sources.some(g => /قواميس/.test(g.g)), 'sources has dictionaries group');
{
  const wexp = { A1: 4, A2: 4, B1: 2, B2: 2 };
  for (const lv of Object.keys(wexp)) {
    ck(de.plans[lv] && de.plans[lv].weeks.length === wexp[lv], lv + ' plan weeks ' + wexp[lv]);
    ck(de.plans[lv].pace === 3, lv + ' plan pace 3');
    const ids = de.lessons.filter(l => l.level === lv).map(l => l.id);
    const flat = de.plans[lv].weeks.flatMap(w => w.lessons);
    ck(flat.length === ids.length && new Set(flat).size === ids.length && ids.every(x => flat.includes(x)), lv + ' plan covers every lesson once');
    ck(de.plans[lv].weeks.every(w => w.lessons.length >= 1 && w.lessons.length <= 3), lv + ' weeks 1..3 lessons');
  }
  ck(/٣ حصص أسبوعياً/.test(de.plans.A1.note) && /٤ أسابيع/.test(de.plans.A1.note), 'A1 plan note 3/week 4 weeks');
}
ck(de.meta.version === 6, 'de meta version 6');

// ---------- 3) الشاشات (DOM محاكى) ----------
{
  const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-26' });
  ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
  const api = A.api, s = api.state, DEUI = api.DEUI, H = api.H;
  const htmlNow = () => globalThis.document.querySelector('#app').innerHTML;
  s.unlocked = true; s.view = 'german'; DEUI.view = 'plan'; DEUI.level = 'A1';
  api.render();
  let h = htmlNow();
  ck(h.includes('خطة المستوى — A1') && h.includes('٣ حصص أسبوعياً') && h.includes('٤ أسابيع'), 'home plan summary A1 4 weeks');
  ck(h.includes('المسار البنائي') && h.includes('١ الحروف') && h.includes('٦ التطبيق'), 'home scaffold path');
  ck(!h.includes('١٢ أسبوعاً (٣ أشهر)') && !h.includes('٣٦ حصة'), 'old 12-week plan texts gone');
  ck(h.includes('الحروف') && h.includes('المراجع'), 'top tabs alphabet + sources');

  // ------- الحروف -------
  DEUI.view = 'abc'; api.render(); h = htmlNow();
  ck(h.includes('الحروف الألمانية') && h.includes('٣٠ حرفاً'), 'alphabet page header');
  ck((h.match(/de26-abccard/g) || []).length === 30, 'alphabet grid 30 cards');
  ck(h.includes('Eszett') && h.includes('Anton') && h.includes('Apfel') && h.includes('Übung') && h.includes('Straße'), 'alphabet cards content');
  ck(h.includes('الجدول الكامل') && h.includes('IPA'), 'alphabet full table');
  ck(h.includes('اسمع الحروف كلها') && h.includes('اختبر نفسك على الحروف'), 'alphabet controls');
  H.de26AbcQuizStart(); api.render(); h = htmlNow();
  ck(h.includes('سؤال ١ من ١٠'), 'alphabet quiz started');
  const qz = DEUI.abcQuiz;
  ck(!!qz && qz.qs.length === 10, 'alphabet quiz 10 questions');
  {
    const q = qz.qs[0];
    const pos = q.opts.indexOf(q.a);
    H.de26AbcAns(pos); api.render();
    ck(DEUI.abcQuiz.score === 1, 'alphabet quiz correct answer scores');
    H.de26AbcQuizNext(); api.render();
    ck(DEUI.abcQuiz.i === 1, 'alphabet quiz advances');
    DEUI.abcQuiz = null;
  }

  // ------- الدرس: الأهداف -------
  DEUI.view = 'lesson'; DEUI.lesson = 'a1_1'; DEUI.tab = 'over'; api.render(); h = htmlNow();
  ck(h.includes('أهداف التعلّم (٦)'), 'objectives list 6');
  ck((h.match(/de26-objck/g) || []).length === 6, '6 objective checkboxes');
  ck(h.includes('المسار البنائي: الحروف ← الكلمات ← الجمل ← الحوار ← القواعد ← التطبيق'), 'lesson scaffold path');
  ck(h.includes('الدرس كامل في ٦٠ دقيقة'), '60-min start box');
  ck(h.includes('الزمن: ساعة واحدة (٦٠ دقيقة)'), '60min badge');
  ck(h.includes('مراجع') && h.includes('data-step="over"'), 'refs tab + check step');
  for (let i = 0; i < 6; i++) H.de26Obj('a1_1', i);
  api.render(); h = htmlNow();
  ck((JSON.parse(globalThis.localStorage.getItem('hatoomi.deObj') || '{}')['a1_1'] || []).length === 6, 'objectives persisted');
  ck(h.includes('٦ من ٦') || h.includes('الأهداف') && h.includes('تم ✓'), 'objectives all done');

  // ------- المفردات -------
  DEUI.tab = 'vocab'; api.render(); h = htmlNow();
  ck(h.includes('المفردات الأساسية — ٢٠ كلمة'), 'core vocab heading 20');
  ck((h.match(/de-voc de26-voc/g) || []).length === 62, 'all 62 vocab rows rendered');
  ck(h.includes('بقية مفردات الفصل (٤٢ كلمة'), 'rest vocab collapsible');
  ck(h.includes('عادي ١×') && h.includes('بطيء ٠٫٧٥×') && h.includes('أبطأ ٠٫٥×'), 'speed chips');
  ck(h.includes('تكرار الكلمة ×١') && h.includes('إخفاء الترجمة') && h.includes('اختبر نفسي (بطاقات)'), 'vocab controls');
  ck(h.includes('اسمع الأساسية (٢٠)') && h.includes('اسمع الكل (٦٢)') && h.includes('إيقاف'), 'play all + stop');
  ck((h.match(/data-lang="de"/g) || []).length >= 40, 'per-word play buttons');
  H.de26Pref('rate', 's'); api.render(); h = htmlNow();
  ck(JSON.parse(globalThis.localStorage.getItem('hatoomi.dePrefs') || '{}').rate === 's', 'rate pref saved');
  ck(h.includes('aria-pressed="true" onclick="H.de26Pref(\'rate\',\'s\')"') || (h.match(/de26-chip on[^>]*>بطيء ٠٫٧٥×/g) || []).length === 1, 'slow chip active');
  H.de26Pref('rep', 2); api.render(); h = htmlNow();
  ck(JSON.parse(globalThis.localStorage.getItem('hatoomi.dePrefs') || '{}').rep === 2 && h.includes('تكرار الكلمة ×٢'), 'rep pref ×2');
  H.de26Pref('hide', true); api.render(); h = htmlNow();
  ck(JSON.parse(globalThis.localStorage.getItem('hatoomi.dePrefs') || '{}').hide === true, 'hide pref saved');
  ck(h.includes('اكشف المعنى') && h.includes('👁 إظهار الترجمة'), 'hide translation UI');
  H.de26Reveal('a1_1', 0); api.render(); h = htmlNow();
  ck(h.includes('مرحباً (غير رسمي)'), 'reveal shows translation');
  H.de26Pref('hide', false); H.de26Pref('rate', 'n'); H.de26Pref('rep', 1); api.render();
  // محرّك الصوت لا يرمي عند غياب Audio/speechSynthesis
  let threw = false;
  try { H.de26SayBtn({ getAttribute: (k) => (k === 'data-t' ? 'Hallo' : k === 'data-lang' ? 'de' : null) }); } catch (e) { threw = true; }
  ck(!threw, 'say button safe without audio backends');
  threw = false;
  try { H.de26Seq({ getAttribute: () => JSON.stringify([{ text: 'Hallo', lang: 'de' }]) }); H.de26VocabAll('a1_1', 0); H.de26Stop(); } catch (e) { threw = true; }
  ck(!threw, 'seq/vocabAll/stop safe without audio backends');

  // ------- الحوارات -------
  DEUI.tab = 'dialogues'; api.render(); h = htmlNow();
  ck((h.match(/اسمع الحوار كله/g) || []).length >= 2, 'dialogues play-all per dialogue');
  ck(h.includes('🐢') && h.includes('data-t='), 'dialogue line buttons');

  // ------- القواعد -------
  DEUI.tab = 'grammar'; api.render(); h = htmlNow();
  ck(h.includes('مصطلحات القواعد') && h.includes('Lingolia'), 'grammar terms + source links');
  ck(h.includes('das Substantiv / das Nomen'), 'grammar term content');

  // ------- المراجع -------
  DEUI.tab = 'refs'; api.render(); h = htmlNow();
  ck(h.includes('ببليوغرافيا الفصل') && h.includes('Netzwerk neu A1. Kursbuch. Klett. Kapitel 1'), 'refs bibliography');
  ck(h.includes('الكتاب المدرسي (Kursbuch)') && h.includes('كتاب التمارين (Arbeitsbuch)'), 'refs book groups');
  ck(h.includes('Goethe — Wortliste A1') && h.includes('Prüfungstraining A1') && h.includes('Duden') && h.includes('DWDS') && h.includes('Nicos Weg A1'), 'refs official links');
  ck((h.match(/class="de26-refitem"/g) || []).length >= 8, 'refs link items');
  ck(h.includes('مصادر ومراجع هذا الفصل'), 'lesson sources block kept');

  // ------- خطة الدرس ٦٠ دقيقة -------
  DEUI.tab = 'plan'; api.render(); h = htmlNow();
  for (const m of ['٣ د', '١٢ د', '١٠ د', '٨ د', '١٥ د', '٧ د', '٥ د']) ck(h.includes('الوقت: ' + m), 'plan step time ' + m);
  ck(h.includes('مجموعها ٦٠ دقيقة') && h.includes('ابدأ مؤقّت ٦٠ دقيقة'), 'plan 60min text + timer');
  ck(h.includes('الأسبوع ١ (من ٤ أسابيع)') && h.includes('الحصة ١ من ٣'), 'lesson position in plan');
  H.de26TimerStart(); api.render(); h = htmlNow();
  ck(h.includes('إيقاف المؤقّت') && h.includes('de26TimerTxt'), 'timer running');
  H.de26TimerStop(); api.render();

  // ------- الواجب (أساسي + إثراء) -------
  DEUI.tab = 'hw'; api.render(); h = htmlNow();
  ck(h.includes('الأساسي — داخل الـ٦٠ دقيقة') && h.includes('من ٥ مهام'), 'hw core 5 tasks');
  ck(h.includes('إثراء اختياري — خارج الـ٦٠ دقيقة (٠ من ٤)'), 'hw extra 4 tasks');

  // ------- إنجاز الدرس (منطق) -------
  const store = api.store;
  const prog = store.get('deProg', {}) || {};
  prog.__v3 = 3;
  prog.a1_1 = { done: true, score: 6, total: 6, quiz: { score: 5, total: 5 } };
  store.set('deProg', prog);
  const plan = store.get('dePlan', {}) || {};
  plan.a1_1 = { vocab: true, grammar: true, dialogues: true, pron: true };
  store.set('dePlan', plan);
  for (let i = 0; i < (api.DE.lessons[0].exercises || []).length; i++) DEUI.exAns['a1_1:' + i] = { ok: true };
  const hwAll = store.get('deHw', {}) || {};
  hwAll.a1_1 = { tasks: { read: { done: true }, vocab: { done: true }, dlg: { done: true } } };
  store.set('deHw', hwAll);
  DEUI.tab = 'over'; api.render(); h = htmlNow();
  ck((h.includes('متقن ✓') || h.includes('مكتمل')) && h.includes('الدرس خلص ✓'), 'lesson marked complete when core done');
  ck(h.includes('الدرس التالي'), 'next lesson button');

  // ------- صفحة الخطة التكيّفية -------
  DEUI.view = 'plan12'; DEUI.planLevel = 'A1'; api.render(); h = htmlNow();
  ck(h.includes('الخطة — A1') && h.includes('١٢ درساً ÷ ٣ = <b>٤ أسابيع') || h.includes('٤ أسابيع'), 'plan page weeks 4');
  ck(h.includes('أسبوع ٤') && !h.includes('أسبوع ٥'), 'A1 plan has 4 weeks only');
  ck((h.match(/>حصة [٠-٩]/g) || []).length === 12, 'A1 plan 12 sessions');
  H.de26Pace(2); api.render(); h = htmlNow();
  ck(JSON.parse(globalThis.localStorage.getItem('hatoomi.dePace') || '0') === 2, 'pace 2 saved');
  ck(h.includes('٦ أسابيع') && h.includes('أسبوع ٦') && !h.includes('أسبوع ٧'), 'pace 2 → 6 weeks');
  H.de26Pace(1); api.render(); h = htmlNow();
  ck(h.includes('١٢ أسابيع'), 'pace 1 → 12 weeks');
  H.de26Pace(3);
  DEUI.planLevel = 'B1'; api.render(); h = htmlNow();
  ck(h.includes('٢ أسابيع') && h.includes('أسبوع ٢') && !h.includes('أسبوع ٣'), 'B1 5 lessons → 2 weeks');
  DEUI.planLevel = 'A1';

  // ------- صفحة المصادر -------
  DEUI.view = 'sources'; api.render(); h = htmlNow();
  ck(h.includes('المراجع الأساسية') && h.includes('Netzwerk neu A1. Kursbuch + Arbeitsbuch. Klett.'), 'sources bibliography block');
  ck(h.includes('قواميس ومراجع لغوية'), 'sources dictionaries group');
  DEUI.view = 'plan';
}

// ------- معالجات وواجهة موجودة -------
for (const fn of ['de26SayBtn', 'de26Seq', 'de26Stop', 'de26VocabAll', 'de26Pref', 'de26Reveal', 'de26Obj', 'de26Pace', 'de26OpenTab', 'de26TimerStart', 'de26TimerStop', 'de26AbcQuizStart', 'de26AbcAns', 'de26AbcQuizNext']) {
  ck(html.includes('de26' + fn.replace(/^de26/, '') + ':') || html.includes(fn + ':'), 'handler ' + fn);
}
ck(html.includes("renderGerman = de26RenderGerman;") && html.includes("dePlan12Page = de26PlanWeeksPage;"), 'overrides bound');
ck(!html.includes('function s7DePlanSlots') && !html.includes('s7DeWeekPlanHtml'), 'old week plan removed');
ck(html.includes('/api/tts?lang='), 'app uses /api/tts');

console.log((fails ? '❌ ' : '✅ ') + 'test_v0926: ' + oks + '/' + (oks + fails));
process.exit(fails ? 1 : 0);
