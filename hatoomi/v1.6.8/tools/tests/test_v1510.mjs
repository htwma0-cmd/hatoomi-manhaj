import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const DIR = process.argv[2] || path.resolve('hatoomi/v1.5.1');
const { loadApp } = await import(pathToFileURL(DIR + '/tools/harness/dom.mjs').href);
const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v1.5.1' });
// v1.5.1 — استعادة مسار english/deskprev · وصف بطاقة التصميم · استبعاد nativeBioPriv/_modAt في الاستيراد والمزامنة · الإصدار
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };
const html = () => globalThis.document.querySelector('#app').innerHTML;
const src = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(DIR, 'sw.js'), 'utf8');
const wk = fs.readFileSync(path.join(DIR, 'worker.v78.mjs'), 'utf8');

ck(!A.evalError, 'eval ok ' + (A.evalError || ''));
const H = A.api.H, s = A.api.state, store = A.api.store;

// (أ) english وdeskprev في VIEWS + مسار الرسم
const mViews = src.match(/var VIEWS = \[([^\]]*)\];/);
ck(!!mViews, 'VIEWS array present');
const views = mViews ? mViews[1] : '';
ck(views.includes("'english'"), 'VIEWS includes english');
ck(views.includes("'deskprev'"), 'VIEWS includes deskprev');
ck(src.includes("if(VIEWS.indexOf(r.v) < 0) return false;"), 'applyRoute uses VIEWS whitelist');
ck(src.includes("else if(state.view === 'english') body = v130EnglishHtml();"), 'english render dispatch');
ck(src.includes("else if(state.view === 'deskprev') body = v130DeskPrevHtml();"), 'deskprev render dispatch');

s.unlocked = true; s.view = 'english'; A.api.render();
let h = html();
ck(h.includes('id="heng"') && h.includes('src="/english-trainer.html"'), 'english view renders');
s.view = 'deskprev'; A.api.render();
h = html();
ck(h.includes('hdesk') && h.includes('desktop-sample-'), 'deskprev view renders');

// (ب) وصف بطاقة التصميم
s.view = 'home'; A.api.render();
h = html();
ck(h.includes("H.go('design')"), 'home keeps design gate');
ck(h.includes('مختبر التصميم') && h.includes('التخطيط والنشر') && h.includes('دروس'), 'home design card mentions lab + layout');
const designCards = src.match(/s7HomeSecCard\('palette', 'التصميم', '[^']*'/g) || [];
ck(designCards.length >= 1 && designCards.every(x => x.includes('مختبر التصميم') && x.includes('التخطيط والنشر')), 'all design cards mention both tabs (' + designCards.length + ')');

// (ج) importAll يستبعد pinhash/bio/nativeBioPriv/_modAt
// ابدأ بقيم قديمة ثابتة حتى نميّز أي كتابة جديدة من الاستيراد
['hatoomi.pinhash', 'hatoomi.bio', 'hatoomi.nativeBioPriv', 'hatoomi._modAt', 'hatoomi.sync', 'hatoomi.tasks'].forEach(function(k){ globalThis.localStorage.setItem(k, 'OLD'); });
store.importAll({
  'hatoomi.pinhash': '{"v":2}',
  'hatoomi.bio': '{"id":"x"}',
  'hatoomi.nativeBioPriv': '{"kty":"EC"}',
  'hatoomi._modAt': '123',
  'hatoomi.sync': '{"code":"HAT-1"}',
  'hatoomi.tasks': '[]',
});
ck(globalThis.localStorage.getItem('hatoomi.nativeBioPriv') === 'OLD', 'importAll blocks nativeBioPriv');
ck(globalThis.localStorage.getItem('hatoomi._modAt') === 'OLD', 'importAll blocks _modAt');
ck(globalThis.localStorage.getItem('hatoomi.pinhash') === 'OLD', 'importAll blocks pinhash');
ck(globalThis.localStorage.getItem('hatoomi.bio') === 'OLD', 'importAll blocks bio');
ck(globalThis.localStorage.getItem('hatoomi.tasks') === '[]', 'importAll still imports normal keys');

// syApply (داخل IIFE — فحص نصّي دقيق + فحص أن الالتقاط يستبعد نفس المفاتيح)
ck(src.includes("if(k.indexOf('hatoomi.') !== 0 || k === 'hatoomi.sync' || k === 'hatoomi.pinhash' || k === 'hatoomi.bio' || k === 'hatoomi.nativeBioPriv' || k === 'hatoomi._modAt') return;"), 'syApply excludes nativeBioPriv + _modAt');
ck(src.includes("k !== 'hatoomi.nativeBioPriv' && k !== 'hatoomi._modAt'){"), 'importAll excludes both explicitly');
ck(src.includes("delete ls['hatoomi.nativeBioPriv']; delete ls['hatoomi._modAt'];"), 'sySnapshot still excludes both');

// (د) الإصدار
ck(src.includes("const APP_VERSION = 'v1.5.1';"), 'APP_VERSION v1.5.1');
ck(h.includes('نسخة ١.٥.١'), 'home footer ١.٥.١');
s.view = 'settings'; s.uiSec = 'about'; A.api.render();
h = html();
ck(h.includes('حتومي ١.٥.١') && h.includes('ما الجديد في ١.٥.١'), 'about shows ١.٥.١ + news');
ck(sw.includes("SHELL_VER = 'hatoomi-shell-v1.5.1'") && sw.includes("APP_VER = 'v1.5.1'"), 'sw.js v1.5.1');
ck(wk.includes("const APP_VER='v1.5.1';") && wk.includes('/releases/download/v1.5.1/') && wk.includes("version:'1.5.1',build:'v1.5.1'"), 'worker v78 v1.5.1');
ck(wk.includes('v1.5.1-restore-english-deskprev') && wk.includes('v1.5.1-import-exclude-priv') && wk.includes('v1.5.1-design-card-desc'), 'worker v78 features');
ck(wk.includes("APP_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.5.1/'"), 'worker APP_BASE v1.5.1');

console.log(oks + ' ok, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
