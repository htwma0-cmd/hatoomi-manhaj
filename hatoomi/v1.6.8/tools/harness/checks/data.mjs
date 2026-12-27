// فحوص البيانات والروابط والids المشار إليها: المنهج، بيانات التطبيق، يوتيوب، العامل/الإصدار، PWA، مفاتيح التخزين، ids.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
export function arabicVersion(v) {
  return String(v).replace(/^v/, '').replace(/[0-9]/g, d => AR_DIGITS[Number(d)]);
}

function isYtUrl(u) {
  return /^https:\/\/(www\.)?youtube\.com\/(watch\?v=[A-Za-z0-9_-]{11}|playlist\?list=[A-Za-z0-9_-]+)/.test(u) || /^https:\/\/youtu\.be\/[A-Za-z0-9_-]{11}/.test(u);
}

export function manhajCheck(ctx) {
  const failures = [];
  let checked = 0;
  const gz = path.join(ctx.target.dir, 'manhaj.json.gz');
  if (!fs.existsSync(gz)) {
    return { id: 'manhaj-data', title: 'بيانات المنهج manhaj.json.gz', numbers: { checked: 0, failed: 1 }, failures: [{ key: 'missing', detail: 'manhaj.json.gz غير موجود في مجلد الهدف' }] };
  }
  let m;
  try {
    m = JSON.parse(zlib.gunzipSync(fs.readFileSync(gz)).toString('utf8'));
  } catch (e) {
    return { id: 'manhaj-data', title: 'بيانات المنهج manhaj.json.gz', numbers: { checked: 0, failed: 1 }, failures: [{ key: 'parse', detail: 'تعذّر فك/قراءة manhaj.json.gz: ' + e.message }] };
  }
  const need = ['meta', 'sources', 'stages', 'tuhfat_al_atfal', 'jazariyya', 'shatibiyya', 'study_plan', 'references', 'usul_hafs'];
  for (const k of need) { checked++; if (!(k in m)) failures.push({ key: 'key:' + k, detail: `مفتاح ${k} مفقود` }); }
  const urls = new Set();
  const collectUrls = (obj, where) => {
    if (!obj) return;
    if (typeof obj === 'string') return;
    if (Array.isArray(obj)) { obj.forEach((x, i) => collectUrls(x, where)); return; }
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === 'string' && /^https?:\/\//.test(v)) {
        checked++;
        urls.add(v);
        if (!/^https:\/\//.test(v)) failures.push({ key: 'http:' + v.slice(0, 60), detail: `رابط غير https في ${where}: ${v.slice(0, 80)}` });
      } else if (v && typeof v === 'object') collectUrls(v, where);
    }
  };
  collectUrls(m.sources, 'sources');
  // فصول التجويد + الاختبارات
  const chaptersOf = (stage, name) => {
    const st = m[stage];
    if (!st || !Array.isArray(st.chapters)) { failures.push({ key: 'chapters:' + stage, detail: `${stage}.chapters ليس مصفوفة` }); return; }
    for (const ch of st.chapters) {
      const chId = ch.id || (ch.order !== undefined ? `order${ch.order}` : '');
      checked += 4;
      if (!chId || !ch.title) failures.push({ key: `${stage}:${chId || '?'}`, detail: 'فصل بلا id/order أو title' });
      if (!ch.explanation && !ch.summary && !ch.sharh) failures.push({ key: `${stage}:${chId}`, detail: 'فصل بلا شرح/ملخص' });
      if (ch.quiz) {
        for (const [qi, q] of (Array.isArray(ch.quiz) ? ch.quiz : []).entries()) {
          checked++;
          if (q.type === 'mcq') {
            if (!Array.isArray(q.options) || q.options.length < 2) failures.push({ key: `${chId}:q${qi}`, detail: 'سؤال اختيار بلا خيارات كافية' });
            else if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length)) failures.push({ key: `${chId}:q${qi}`, detail: `answer=${q.answer} خارج نطاق الخيارات (${q.options.length})` });
          } else if (!q.q) failures.push({ key: `${chId}:q${qi}`, detail: 'سؤال بلا نص' });
        }
      }
      if (ch.videos) {
        for (const v of (Array.isArray(ch.videos) ? ch.videos : [])) {
          if (v && typeof v.u === 'string') { checked++; if (!isYtUrl(v.u)) failures.push({ key: `${chId}:video`, detail: `رابط فيديو غير يوتيوب: ${v.u.slice(0, 70)}` }); }
        }
      }
    }
  };
  chaptersOf('tuhfat_al_atfal', 'tuhfat');
  chaptersOf('jazariyya', 'jazariyya');
  checked++;
  if (!m.tuhfat_al_atfal || !Array.isArray(m.tuhfat_al_atfal.chapters) || m.tuhfat_al_atfal.chapters.length === 0) failures.push({ key: 'tuhfa-empty', detail: 'فصول التحفة فارغة' });
  checked++;
  if (!m.jazariyya || !Array.isArray(m.jazariyya.chapters) || m.jazariyya.chapters.length === 0) failures.push({ key: 'jaz-empty', detail: 'فصول الجزرية فارغة' });
  if (m.references) collectUrls(m.references, 'references');
  return {
    id: 'manhaj-data',
    title: 'بيانات المنهج manhaj.json.gz (بنية + اختبارات + روابط)',
    numbers: { checked, urls: urls.size, tuhfatChapters: m.tuhfat_al_atfal && m.tuhfat_al_atfal.chapters ? m.tuhfat_al_atfal.chapters.length : 0, jazChapters: m.jazariyya && m.jazariyya.chapters ? m.jazariyya.chapters.length : 0, failed: failures.length },
    failures,
  };
}

export function appDataCheck(ctx) {
  const A = ctx.api || {};
  const failures = [];
  let checked = 0;
  const ck = (cond, key, msg) => { checked++; if (!cond) failures.push({ key, detail: msg }); };

  // القرآن
  ck(Array.isArray(A.SURAHS) && A.SURAHS.length === 114, 'surahs', `عدد السور ${A.SURAHS ? A.SURAHS.length : '?'} بدل 114`);
  ck(new Set(A.SURAHS || []).size === 114, 'surahs-dup', 'أسماء سور مكررة');
  const sum = Array.isArray(A.AYAH_COUNTS) ? A.AYAH_COUNTS.reduce((a, b) => a + b, 0) : -1;
  ck(A.AYAH_COUNTS && A.AYAH_COUNTS.length === 114, 'ayah-count-len', `AYAH_COUNTS طوله ${A.AYAH_COUNTS ? A.AYAH_COUNTS.length : '?'} بدل 114`);
  ck(sum === 6236, 'ayah-sum', `مجموع الآيات ${sum} بدل 6236`);
  ck(A.AYAH_COUNTS && A.AYAH_COUNTS.every(n => n > 0), 'ayah-pos', 'عدد آيات غير موجب');
  ck(Array.isArray(A.RECITERS) && A.RECITERS.length >= 14 && new Set(A.RECITERS.map(r => r[0])).size === A.RECITERS.length, 'reciters', 'قائمة القراء ناقصة أو فيها تكرار');
  ck(Array.isArray(A.TAFSIRS) && A.TAFSIRS.length >= 9 && new Set(A.TAFSIRS.map(t => t[0])).size === A.TAFSIRS.length, 'tafsirs', 'قائمة التفاسير ناقصة أو فيها تكرار');

  // الدروس
  const design = A.DESIGN_LESSONS || [];
  ck(design.length >= 8, 'design-len', `دروس التصميم ${design.length} < 8`);
  ck(!A.DECK_LESSONS && !A.NUTRI_LESSONS, 'removed-sections', 'دروس العروض/التغذية ما زالت محمّلة');
  for (const [arr, label] of [[design, 'design']]) {
    for (const l of arr) {
      ck(!!l.id && !!l.title, `${label}:id`, `${label} درس بلا id/title`);
      if (l.quiz) ck(Array.isArray(l.quiz) && l.quiz.length > 0, `${l.id}:quiz`, `درس ${l.id} اختباره فارغ`);
    }
  }
  const deL = A.DE && A.DE.lessons;
  ck(Array.isArray(deL) && deL.length >= 24, 'de-lessons', `دروس الألمانية ${deL ? deL.length : '?'} < 24`);
  if (Array.isArray(deL)) {
    const ids = new Set();
    for (const l of deL) {
      ck(!!l.id && !ids.has(l.id), `de:${l.id}`, `درس ألماني id مكرر/مفقود: ${l.id}`);
      ids.add(l.id);
      ck(Array.isArray(l.vocab) && l.vocab.length > 0, `${l.id}:vocab`, `درس ${l.id} بلا مفردات`);
    }
  }
  return {
    id: 'app-data',
    title: 'بيانات التطبيق (سور/آيات/قراء/تفاسير/دروس)',
    numbers: { checked, failed: failures.length },
    failures,
  };
}

export function ytLinksCheck(ctx) {
  const A = ctx.api || {};
  const YT = A.YT_LINKS || {};
  const failures = [];
  let checked = 0;
  const keys = Object.keys(YT);
  let urls = 0;
  const vids = new Map();
  for (const k of keys) {
    checked++;
    const y = YT[k] || {};
    const slots = ['p', 'a'].filter(s => y[s] && y[s].u);
    if (!slots.length) { failures.push({ key: k, detail: 'مفتاح بلا رابط فيديو' }); continue; }
    for (const s of slots) {
      urls++;
      const u = y[s].u;
      if (!isYtUrl(u)) failures.push({ key: `${k}:${s}`, detail: `رابط غير صالح: ${String(u).slice(0, 70)}` });
      const vm = u.match(/[?&]v=([A-Za-z0-9_-]{11})/);
      if (vm) {
        const id = vm[1];
        if (!vids.has(id)) vids.set(id, []);
        vids.get(id).push(k + ':' + s);
      }
    }
  }
  // إشارات الدروس إلى روابط
  for (const l of (A.DE && A.DE.lessons) || []) { checked++; if (!YT['dek:' + l.id]) failures.push({ key: 'dek:' + l.id, detail: `درس الألمانية ${l.id} بلا رابط يوتيوب dek:${l.id}` }); }
  for (const l of A.DESIGN_LESSONS || []) { checked++; if (!YT[l.id]) failures.push({ key: l.id, detail: `درس التصميم ${l.id} بلا رابط يوتيوب` }); }
  for (const l of A.DECK_LESSONS || []) { checked++; if (!YT[l.id]) failures.push({ key: l.id, detail: `درس العروض ${l.id} بلا رابط يوتيوب` }); }
  for (const l of A.NUTRI_LESSONS || []) { checked++; if (!YT[l.id]) failures.push({ key: l.id, detail: `درس التغذية ${l.id} بلا رابط يوتيوب` }); }
  return {
    id: 'yt-links',
    title: 'روابط الدروس (يوتيوب) تربط كل الدروس بروابط صالحة',
    numbers: { checked, keys: keys.length, urls, uniqueVideos: vids.size, failed: failures.length },
    failures,
  };
}

export function workerVersionCheck(ctx) {
  const failures = [];
  let checked = 0;
  const dir = ctx.target.dir;
  const ver = ctx.target.version; // v0.8-20
  // مسارات API المستخدمة في التطبيق
  const appRoutes = new Set();
  for (const m of ctx.script.matchAll(/['"`](\/api\/[A-Za-z0-9_/-]+)/g)) appRoutes.add(m[1]);
  const workerFile = ctx.workerFile;
  if (!workerFile) {
    failures.push({ key: 'worker', detail: 'لا يوجد ملف worker*.mjs في مجلد الهدف' });
  } else {
    const w = fs.readFileSync(workerFile, 'utf8');
    for (const r of appRoutes) {
      checked++;
      const re = new RegExp('path\\.(?:startsWith|indexOf)\\(\\s*[\'"]' + r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\'"]|[\'"]' + r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\'"]');
      if (!re.test(w)) failures.push({ key: 'route:' + r, detail: `المسار ${r} مستخدم في التطبيق وغير موجود في ${path.basename(workerFile)}` });
    }
    const mVer = w.match(/APP_VER\s*=\s*['"]([^'"]+)['"]/);
    checked++;
    if (!mVer || mVer[1] !== ver) failures.push({ key: 'worker-app-ver', detail: `APP_VER في العامل = ${mVer ? mVer[1] : '؟'} والمطلوب ${ver}` });
    const mBase = w.match(/APP_BASE\s*=\s*['"]([^'"]+)['"]/);
    checked++;
    if (!mBase || !mBase[1].includes('/' + ver + '/')) failures.push({ key: 'worker-app-base', detail: `APP_BASE لا يشير إلى إصدار ${ver}: ${mBase ? mBase[1] : '؟'}` });
  }
  // sw.js
  const swPath = path.join(dir, 'sw.js');
  if (!fs.existsSync(swPath)) failures.push({ key: 'sw', detail: 'sw.js غير موجود' });
  else {
    const sw = fs.readFileSync(swPath, 'utf8');
    const mv = sw.match(/SHELL_VER\s*=\s*['"]([^'"]+)['"]/);
    checked++;
    if (!mv || mv[1] !== 'hatoomi-shell-' + ver) failures.push({ key: 'sw-ver', detail: `SHELL_VER = ${mv ? mv[1] : '؟'} بدل hatoomi-shell-${ver}` });
    const sm = sw.match(/SHELL\s*=\s*\[([^\]]*)\]/);
    if (sm) {
      for (const u of [...sm[1].matchAll(/['"]([^'"]+)['"]/g)].map(x => x[1])) {
        checked++;
        const rel = u === '/' ? 'index.html' : u.replace(/^\//, '');
        if (!fs.existsSync(path.join(dir, rel)) && !fs.existsSync(path.join(dir, path.basename(rel)))) failures.push({ key: 'sw-shell:' + u, detail: `SHELL يشير إلى ${u} وغير موجود في ${dir}` });
      }
    }
  }
  // نص الإصدار داخل الصفحة (مثل «٠.٨-٢٠»)
  const ar = arabicVersion(ver);
  checked++;
  if (!ctx.html.includes(ar) && !ctx.html.includes(ver)) failures.push({ key: 'page-version', detail: `نص الإصدار ${ar} (${ver}) غير موجود في index.html` });
  return {
    id: 'worker-version',
    title: 'تطابق العامل وsw.js ونص الإصدار مع مجلد الهدف + تغطية مسارات API',
    numbers: { checked, appRoutes: appRoutes.size, failed: failures.length },
    failures,
  };
}

export function pwaAssetsCheck(ctx) {
  const failures = [];
  let checked = 0;
  const dir = ctx.target.dir;
  const manifestPath = path.join(dir, 'manifest.webmanifest');
  if (!fs.existsSync(manifestPath)) failures.push({ key: 'manifest', detail: 'manifest.webmanifest غير موجود' });
  else {
    try {
      const man = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      checked++;
      for (const k of ['name', 'short_name', 'start_url', 'display', 'icons']) if (!man[k]) failures.push({ key: 'manifest:' + k, detail: `manifest بلا ${k}` });
      for (const ic of man.icons || []) {
        checked++;
        const rel = String(ic.src || '').replace(/^\//, '');
        if (!fs.existsSync(path.join(dir, rel)) && !fs.existsSync(path.join(dir, path.basename(rel)))) failures.push({ key: 'icon:' + ic.src, detail: `أيقونة ${ic.src} غير موجودة في المجلد` });
      }
    } catch (e) { failures.push({ key: 'manifest-json', detail: 'manifest JSON غير صالح: ' + e.message }); }
  }
  // مراجع محلية في index.html
  for (const m of ctx.html.matchAll(/(?:href|src)=["'](\/[^"'#?]+)["']/g)) {
    const u = m[1];
    if (u.startsWith('/api/')) continue;
    checked++;
    const rel = u.replace(/^\//, '');
    if (!fs.existsSync(path.join(dir, rel)) && !fs.existsSync(path.join(dir, path.basename(rel)))) failures.push({ key: 'html-ref:' + u, detail: `مرجع محلي ${u} غير موجود في المجلد` });
  }
  return {
    id: 'pwa-assets',
    title: 'ملفات PWA (manifest + أيقونات + مراجع محلية)',
    numbers: { checked, failed: failures.length },
    failures,
  };
}

export function storageKeysCheck(ctx) {
  const failures = [];
  let checked = 0;
  const raw = new Set();
  for (const m of ctx.script.matchAll(/localStorage\.(?:getItem|setItem|removeItem)\(\s*['"]([^'"]+)['"]/g)) raw.add(m[1]);
  for (const k of raw) {
    if (k === 'hatoomi.') continue; // بادئة تُبنى بالجمع
    checked++;
    if (!k.startsWith('hatoomi.')) failures.push({ key: k, detail: `مفتاح localStorage بلا بادئة hatoomi.: «${k}»` });
  }
  const storeKeys = new Set();
  for (const m of ctx.script.matchAll(/\bstore\.(?:get|set|del|remove)\(\s*['"]([^'"]+)['"]/g)) storeKeys.add(m[1]);
  for (const k of storeKeys) { checked++; if (!/^[A-Za-z0-9_.-]+$/.test(k)) failures.push({ key: 'store:' + k, detail: `مفتاح store غير صالح: ${k}` }); }
  return {
    id: 'storage-keys',
    title: 'مفاتيح التخزين (localStorage) موحّدة وببادئة hatoomi.',
    numbers: { checked, rawKeys: raw.size, storeKeys: storeKeys.size, failed: failures.length },
    failures,
  };
}

export function idsReferencedCheck(ctx) {
  const failures = [];
  let checked = 0;
  const have = new Set();
  const addIds = (h) => { for (const m of (h || '').matchAll(/\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/g)) have.add(m[1] || m[2]); };
  addIds(ctx.bodyMarkup);
  for (const s of ctx.screens || []) addIds(s.html);
  // ids تُبنى داخل نصوص JS أيضاً (مثل شريط mk3d)
  for (const m of ctx.script.matchAll(/\bid\s*=\s*(?:"([A-Za-z][\w-]*)"|'([A-Za-z][\w-]*)')/g)) have.add(m[1] || m[2]);
  const refs = new Set();
  for (const m of ctx.script.matchAll(/(?:\$\(\s*|document\.querySelector\(\s*)['"]#([A-Za-z][\w-]*)['"]\s*[\s,)]/g)) refs.add(m[1]);
  for (const m of ctx.script.matchAll(/document\.getElementById\(\s*['"]([A-Za-z][\w-]*)['"]\s*\)/g)) refs.add(m[1]);
  const reserved = new Set(['span', 'img', 'div', 'button', 'input']);
  for (const id of refs) {
    if (reserved.has(id)) continue;
    checked++;
    if (!have.has(id)) failures.push({ key: id, detail: `الكود يشير إلى #${id} ولا يوجد عنصر بهذا id في أي شاشة أو قالب` });
  }
  return {
    id: 'ids-referenced',
    title: 'كل ids المشار إليها في الكود موجودة',
    numbers: { checked, refs: refs.size, knownIds: have.size, failed: failures.length },
    failures,
  };
}
