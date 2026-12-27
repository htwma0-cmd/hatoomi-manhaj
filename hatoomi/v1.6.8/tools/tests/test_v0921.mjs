// اختبارات ٠.٩-٢١ — إصلاحات المراجعة الثانية لـ٠.٩-٢٠
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
const workerFile = fs.readdirSync(DIR).filter(f => /^worker.*\.m?js$/.test(f)).sort((a, b) => Number((b.match(/v(\d+)/) || [])[1]) - Number((a.match(/v(\d+)/) || [])[1]))[0];
const worker = fs.readFileSync(DIR + '/' + workerFile, 'utf8');
const manhaj = JSON.parse(zlib.gunzipSync(fs.readFileSync(DIR + '/manhaj.json.gz')));
let fails = 0, oks = 0;
const ck = (cond, msg) => { if (cond) oks++; else { fails++; console.log('FAIL:', msg); } };

// 1) الإصدار والعامل والـsw
ck(html.includes("const APP_VERSION = 'v0.9-21'"), 'APP_VERSION v0.9-21');
ck(sw.includes("SHELL_VER = 'hatoomi-shell-v0.9-21'"), 'SW SHELL_VER v0.9-21');
ck(sw.includes("APP_VER = 'v0.9-21'"), 'SW APP_VER v0.9-21');
ck(worker.includes("APP_VER='v0.9-21'"), 'worker APP_VER v0.9-21');
ck(worker.includes("build:'v0.9-21'"), 'worker build v0.9-21');
ck(workerFile === 'worker.v48.mjs', 'worker v48 is highest worker file (' + workerFile + ')');
const fm = worker.match(/features:\[(.*?)\]\}/);
ck(!!fm, 'worker features array found');
if (fm) {
  const arr = fm[1].match(/"[^"]+"/g) || [];
  ck(new Set(arr).size === arr.length, 'worker features unique');
  for (const f of ['v0.9-20-tafsir-share', 'v0.9-20-progress-zero',
    'v0.9-21-shatibiyya-parens', 'v0.9-21-usul-ayah-fix', 'v0.9-21-mushaf-rasm-phrases', 'v0.9-21-progress-zero-all']) {
    ck(arr.includes('"' + f + '"'), 'worker has ' + f);
  }
}

// 2) ما الجديد ٠.٩-٢١
{
  const start = html.indexOf('<b>ما الجديد في ٠.٩-٢١</b>');
  ck(start > 0, 'whats-new label 0.9-21 found');
  const end = html.indexOf('</div></div>', start);
  const row = html.slice(start, end + 12);
  const opens = (row.match(/<span/g) || []).length;
  const closes = (row.match(/<\/span>/g) || []).length;
  ck(opens === 1 && closes === 1, 'whats-new row has one span pair (' + opens + '/' + closes + ')');
  ck(!row.includes('</span></span>'), 'whats-new row has no double </span>');
}

// 3) الشاطبية: لا أقواس في الأبيات ١١٥٣–١١٥٥ و١١٥٨
{
  const bt = manhaj.shatibiyya.bayt_text;
  ck(bt.length === 1173, 'shatibiyya has 1173 verses');
  ck(bt.every(b => !/[()]/.test((b.a || '') + (b.b || ''))), 'no parentheses left anywhere in shatibiyya');
  ck(bt[1152].a === 'فَمَهْمُوسُهاَ عَشْرٌ حَثَتْ كِسْفَ شَخْصِهِ', 'verse 1153 sadr clean');
  ck(bt[1152].b === 'أَجَدَّتْ كَقُطْبٍ لِلشَّدِيدَةِ مُثِّلَا', 'verse 1153 ajuz clean');
  ck(bt[1153].b === 'وَوَايٌ حُرُوفُ الْمَدِّ وَالرَّخْوِ كَمَّلَا', 'verse 1154 joins wa+wai correctly');
  ck(bt[1154].a === 'وَقِظْ خُصَّ ضَغْطٍ سَبْعُ عُلُوٍ وَمُطْبَقٌ', 'verse 1155 joins wa+qiz correctly');
  ck(bt[1157].a === 'كَمَا اْلأَلِفُ الْهَاوِي وَآوِي لِعِلَّةٍ', 'verse 1158 joins wa+awi correctly');
  ck(bt.every(b => !/  /.test((b.a || '') + (b.b || ''))), 'no double spaces in shatibiyya');
}

// 4) أصول حفص: حقل a في مثالَي ق ٣٥ وص ٦
{
  const s = manhaj.usul_hafs.sections;
  ck(s[11].examples[1].phrase === 'لَهُمْ مَا' && s[11].examples[1].a === 35 && s[11].examples[1].ayah === '35', 'usul qaf example a fixed to 35');
  ck(s[22].examples[0].phrase === 'أَنِ امْشُوا' && s[22].examples[0].a === 6 && s[22].examples[0].ayah === '6', 'usul sad example a fixed to 6');
}

// 5) عبارات التخريج/الأمثلة: محاذاة رسم المصحف
{
  const oldPhrases = ['الْحَيَاةَ الدُّنْيَا', 'آلْآنَ', 'أَرَأَيْتَ', 'عِوَجَا ۜ قَيِّمًا', 'مِنْ أَقْصَى الْمَدِينَةِ',
    'بِسْمِ اللَّهِ مَجْرَاهَا', 'لَهُ مَا فِي السَّمَاوَاتِ', 'فَاسْتَعِذْ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ',
    'وَمِمَّا رَزَقْنَاهُمْ', 'اهْدِنَا الصِّرَاطَ', 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', 'يَا أَيُّهَا الَّذِينَ آمَنُوا',
    'صِرَاطَ الَّذِينَ', 'الظَّالِمِينَ', 'الْعَالَمِينَ', 'الصِّرَاطَ', 'هُمْ فِيهَا خَالِدُونَ', 'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ'];
  const newPhrases = ['ٱلْحَيَوٰةَ ٱلدُّنْيَا', 'ءَآلْـَٰٔنَ', 'أَرَءَيْتَ', 'عِوَجَا ۜ', 'مِّنْ أَقْصَا ٱلْمَدِينَةِ',
    'بِسْمِ ٱللَّهِ مَجْر۪ىٰهَا', 'لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ', 'فَٱسْتَعِذْ بِٱللَّهِ مِنَ ٱلشَّيْطَٰنِ ٱلرَّجِيمِ',
    'وَمِمَّا رَزَقْنَٰهُمْ', 'ٱهْدِنَا ٱلصِّرَٰطَ', 'ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ', 'يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟',
    'صِرَٰطَ ٱلَّذِينَ', 'ٱلظَّٰلِمِينَ', 'ٱلْعَٰلَمِينَ', 'ٱلصِّرَٰطَ', 'هُمْ فِيهَا خَٰلِدُونَ', 'إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ'];
  const phrases = [];
  (function walk(o) {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === 'object') {
      if (typeof o.phrase === 'string') phrases.push(o.phrase);
      Object.values(o).forEach(walk);
    }
  })(manhaj);
  for (const p of oldPhrases) ck(!phrases.includes(p), 'old imla phrase gone: ' + p);
  for (const p of ['ٱلْحَيَوٰةَ ٱلدُّنْيَا', 'ءَآلْـَٰٔنَ', 'أَرَءَيْتَ', 'عِوَجَا ۜ', 'مِّنْ أَقْصَا ٱلْمَدِينَةِ', 'بِسْمِ ٱللَّهِ مَجْر۪ىٰهَا', 'لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ']) {
    ck(phrases.includes(p), 'mushaf rasm phrase present: ' + p);
  }
  // «من يوم» أُحيل إلى الجمعة ٩
  let found = null;
  (function walk(o) {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === 'object') {
      if (o.phrase === 'مِن يَوْمِ') found = o;
      Object.values(o).forEach(walk);
    }
  })(manhaj);
  ck(!!found && found.s === 62 && String(found.ayah) === '9' && found.p === 554, 'من يوم example points to 62:9 page 554');
}

// 6) أشرطة التقدم: لا حد أدنى ٢٪ — ٠ عند الصفر
{
  ck((html.match(/Math\.max\(2,/g) || []).length === 1, 'only SRS interval keeps Math.max(2,)');
  ck(html.includes('Math.max(2, Math.round((s.ivl || 1)'), 'the remaining Math.max(2,) is the SRS interval');
  ck(!html.includes('Math.max(2, pct)') && !html.includes('Math.max(2,pct)'), 'no 2% floor on pct bars');
  ck(!html.includes('Math.max(2, st.pct)'), 'no 2% floor on st.pct bars');
  ck(!html.includes('const pct = Math.max(2, Math.round(done/total*100))'), 'de progress pct has no floor');
  ck(!html.includes('const pct = Math.max(2, Math.round(done.length / total * 100))'), 'usul progress pct has no floor');
  ck(!html.includes('Math.max(2, Math.round(doneCount / Math.max(1,totalDays) * 100))'), 'plan progress has no floor');
  ck(!html.includes('Math.max(2, Math.round(done.length / Math.max(1, totalDays) * 100))'), 'plan2 progress has no floor');
  ck(html.includes("const pct = Math.max(0, Math.round(done/total*100));"), 'de progress pct starts at 0');
  ck(html.includes("h += '<div class=\"progress tjL-prog\"><span style=\"width:' + Math.max(0, st.pct) + '%\"></span></div>';"), 'tajweed lesson progress starts at 0');
}

// 7) تشغيل التطبيق
{
  const loaded = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-21' });
  ck(!loaded.evalError, 'app boots (' + (loaded.evalError || 'ok') + ')');
}

console.log('\nRESULT: ok=' + oks + ' fails=' + fails);
process.exit(fails ? 1 : 0);
