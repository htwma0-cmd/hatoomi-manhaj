// اختبارات ١.٦.٥ — رجوع الكلمات المتحركة في التسميع + زر إخفاء/إظهار الصفحة + كل الأزرار فوق وتشتغل بلمسة
import fs from 'node:fs';
import path from 'node:path';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
const worker = fs.readFileSync(DIR + '/worker.v84.mjs', 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };

// 1) الإصدار
ck(html.includes("const APP_VERSION = 'v1.6.5'"), 'APP_VERSION = v1.6.5');
ck(html.includes('نسخة ١.٦.٥'), 'footers say نسخة ١.٦.٥');
ck(html.includes('ما الجديد في ١.٦.٥'), 'about says ما الجديد في ١.٦.٥');
ck(sw.includes("const APP_VER = 'v1.6.5';") && sw.includes("hatoomi-shell-v1.6.5"), 'sw is v1.6.5');
ck(worker.includes('releases/download/v1.6.5/') && worker.includes("build:'v1.6.5'"), 'worker v84 uses v1.6.5');
ck(worker.includes('v1.6.5-tashmi-live-words'), 'worker features list v1.6.5-tashmi-live-words');

// 2) شريط الكلمات رجع ظاهر (مش مخفي بصريًا) والرصيف والأزرار فوق
ck(!html.includes('tsh-hidstrip'), 'hidden-strip class removed from CSS+JS');
ck(html.includes('.tsh-dock .tw-strip{max-height:24dvh;overflow-y:auto'), 'word strip styled as visible scrollable panel');
ck(html.includes('.tsh-dock{flex:0 0 auto;z-index:70'), 'dock sits above the page');
ck(html.includes('.tsh-toggle{min-height:44px;min-width:44px'), 'hide/show toggle is a 44px touch target');
ck(html.includes('.tsh-dock .r10-twfloat{position:relative;left:auto;right:auto;bottom:auto'), 'float bar lives inside the dock (no overlap)');
ck(html.includes("'<div class=\"tw-strip r10-twstrip tsh-strip\" id=\"twStrip\">'") && !html.includes('id="twStrip" aria-hidden'), 'word strip rendered visible (no aria-hidden)');

const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v1.6.5' });
ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
const api = A.api, s = api.state, H = api.H;
s.unlocked = true;

const PAGE = { number: 1, ayahs: [
  { number: 1, numberInSurah: 1, surah: { number: 1, name: 'الفاتحة' }, text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', page: 1 },
  { number: 2, numberInSurah: 2, surah: { number: 1, name: 'الفاتحة' }, text: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', page: 1 },
] };
s.view = 'quran'; s.qtab = 'tashmi'; s.qmode = 'page'; s.page = 1; s.curPage = PAGE; s.tashmi = null;
api.render();
const appEl = document.querySelector('#app');
const th = appEl.innerHTML;
ck(th.includes('class="tsh-dock" id="tshDock"'), 'tashmi renders a dock under the page');
ck(th.includes('id="twStrip"') && th.includes('class="tw-w cur" data-i="0"'), 'word strip is in the DOM with the current word marked');
ck(th.includes('id="twHideBtn"') && th.includes('>إخفاء الصفحة</button>'), 'hide-page button is visible on the main screen (not buried in options)');
ck(th.includes('id="twMicBtn"') && th.includes('ابدأ التسميع'), 'start button visible');
ck(th.includes('onclick="H.r10TshPlay()"') && th.includes('onclick="H.r10TshPrev()"') && th.includes('onclick="H.r10TshSkip()"') && th.includes('onclick="H.r10TshReset()"'), 'play/prev/skip/reset buttons present');
ck(th.includes('id="twHear"') && th.includes('id="twCount"'), 'HUD counter and heard line present');

// 3) سلوك المحرّك: استماع → الكلمات تتقدّم وتتلون، والإيقاف يوقف، وإخفاء/إظهار الصفحة يشتغل
let made = [];
globalThis.window.SpeechRecognition = function(){
  this.lang = ''; this.continuous = false; this.interimResults = false; this.maxAlternatives = 1;
  this._started = false; this._aborted = false;
  this.start = () => { this._started = true; };
  this.abort = () => { this._aborted = true; };
  this.stop = () => { this._aborted = true; };
  made.push(this);
};
H.r10TshToggle();
let T = s.tashmi;
ck(T && T.on === true, 'toggle starts listening');
ck(made.length === 1 && made[0]._started, 'speech recognizer started');
const rec = made[0];
rec.onresult({ results: [
  { isFinal: true, 0: { transcript: 'بسم الله' } },
] });
ck(T.wIdx === 2, 'engine advances word by word (wIdx=2, got ' + T.wIdx + ')');
ck(T.wSt[0] === 1 && T.wSt[1] === 1, 'recited words are marked correct');
api.render();
const th2 = appEl.innerHTML;
ck(th2.includes('class="tw-w ok" data-i="0"') && th2.includes('class="tw-w ok" data-i="1"') && th2.includes('class="tw-w cur" data-i="2"'), 'rendered strip shows ok/ok/current at the next word');
ck(th2.includes('>٢<') || th2.includes('الكلمة ٣ من ٨'), 'counter shows the moved position');
H.r10TshToggle();
ck(s.tashmi.on === false && rec._aborted === true, 'toggle stops listening and aborts recognition');

// إخفاء/إظهار الصفحة
H.r10TshHide();
ck(s.tashmi.hideAyah === true, 'hide toggles hideAyah on');
const th3 = appEl.innerHTML;
ck(th3.includes('tsh-cutcover'), 'hidden page shows the cover');
ck(th3.includes('>إظهار الصفحة</button>') && th3.includes('aria-pressed="true"'), 'button flips to show-page');
ck(/class="tw-w[^"]*\bhid\b[^"]*" data-i="2"/.test(th3), 'unrecited words are hidden in the strip while page is covered');
ck(th3.includes('class="tw-w ok" data-i="0"'), 'already-recited words stay revealed');
H.r10TshHide();
ck(s.tashmi.hideAyah === false, 'show toggles hideAyah off');
const th4 = appEl.innerHTML;
ck(!th4.includes('tsh-cutcover') && th4.includes('>إخفاء الصفحة</button>'), 'page visible again with hide button');

console.log(fails ? `❌ test_v1650: ${oks} ok, ${fails} fail` : `✅ test_v1650: ${oks} ok, 0 fail`);
process.exit(fails ? 1 : 0);
