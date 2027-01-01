// v1.3.0: نسخة ١.٣.٠ — يضيف الإنجليزية A1–C1 والألمانية B1/B2 وعيّنات سطح المكتب والتصميم إلى الـshell (شبكة أولاً ثم الـshell)
// v1.6.8-r20: محرك أصوات الواجهة /studio/sound.js أُضيف إلى SHELL كأصل اختياري (فشله لا يُفشل التثبيت).
// v1.6.8-r22: نظام التصميم الجديد /ds.css و /ds.js أُضيفا إلى SHELL كأصلين اختياريين (Promise.allSettled) — بلا تغيير SHELL_VER.
// v1.6.8-hds preview: أصول HDS (studio/hds/* · studio/store/* · studio/bridge/* · studio/tests/fixtures.js · studio/hds-selftest.html) أُضيفت إلى SHELL كأصول اختيارية (OPTIONAL_SHELL · Promise.allSettled) — Flag مقفول افتراضياً وبلا تغيير SHELL_VER.
// مفتاح الكاش SHELL_VER كما هو (hatoomi-shell-v1.6.8) لأن بوابة الفحص الدائمة تشترط تطابقه مع APP_VER؛
// التحديث يصل لأن بايتات sw.js تتغيّر فيُثبَّت العامل الجديد، والأصل الجديد وحده يُجلب (المخزَّن يُتخطّى)،
// وصفحة daily-tasks (شبكة أولاً) تُحدَّث في الكاش عند أول فتحة أونلاين.
// r58: one design for every page; the vector lab joined the offline shell. r59, r60: the course page and the design lessons. r61: settings and Quran fixes. r72: the Quran as a world of its own. r71: Arabic dates and a waiting message. r70: back returns to where you came from. r67: the first page of each world. r68: the design, research and tajweed courses. r66: the professional design labs. r65: the recitation page. r64: the makharij front view and skin. r63: the MADAR home and navigation. r62: one 3D makharij model, recitation following r69: game levels for each English lesson.
// r77: splash المدارات + منظومة الحركة + خيارات المصحف الموحّدة (نفس SHELL_VER — تغيّر بايتات العامل يُثبّته من جديد)
const SHELL_VER = 'hatoomi-shell-v1.6.9';
// v1.6.8-r13: fonts live under a cache name built from the content fingerprint of fonts.css + all woff2 files,
// so a changed font is a new cache instead of being served stale from a fixed shell key.
const FONTS_VER = 'hatoomi-fonts-12920cb001f13024';
const APP_VER = 'v1.6.9';
const SHELL = ['/', '/manifest.webmanifest', '/icons/icon-192.png?v=1.6.9.154', '/icons/icon-512.png?v=1.6.9.154', '/icons/apple-touch-icon.png?v=1.6.9.154', '/favicon.ico?v=1.6.9.154', '/design-lab.html', '/design-lab-layout.html', '/german-trainer.html', '/cards-engine.html', '/daily-tasks.html', '/tajweed-audit.html', '/fonts.css', '/assets/fonts/plex-ar-400.woff2', '/assets/fonts/plex-ar-500.woff2', '/assets/fonts/plex-ar-600.woff2', '/assets/fonts/plex-ar-700.woff2', '/assets/fonts/plex-lat-400.woff2', '/assets/fonts/plex-lat-500.woff2', '/assets/fonts/plex-lat-600.woff2', '/assets/fonts/plex-lat-700.woff2', '/assets/fonts/amiri-quran-ar-400.woff2', '/assets/fonts/amiri-ar-400.woff2', '/assets/fonts/amiri-ar-700.woff2', '/assets/fonts/amiri-lat-400.woff2', '/assets/fonts/noto-naskh-ar-400.woff2', '/assets/fonts/noto-naskh-ar-600.woff2', '/assets/fonts/noto-naskh-ar-700.woff2', '/assets/fonts/scheherazade-ar-400.woff2', '/assets/fonts/scheherazade-ar-700.woff2', '/tokens.css',  '/components.js', '/desktop.css', '/adhkar.html', '/adhkar.json', '/makharij-3d.r66.html', '/tashmi-verify.js', '/tajweed-content.json', '/reciter-path.json', '/secretary.html', '/secretary-logic.js', '/secretary-sw.js', '/sync-client.js', '/english-trainer.html', '/english-games.html', '/german-b1b2.html', '/english-data-a1.json', '/english-data-a2.json', '/english-data-b1.json', '/english-data-b2.json', '/english-data-c1.json', '/english-data-ex.json', '/german-b1-words.json', '/german-b1-grammar.json', '/german-b1-practice.json', '/german-b2-words.json', '/german-b2-grammar.json', '/german-b2-practice.json', '/english-exam.html', '/english-exam-awl.json', '/english-exam-ielts.json', '/english-exam-toefl.json', '/english-practice.json', '/german-games.html', '/german-games.json', '/german-lessons-a1.json', '/german-lessons-a2.json', '/german-lessons-b1.json', '/german-lessons-b2.json', '/german-lessons-med.json', '/german-a1a2-words.json', '/german-extra.json', '/design-lab-video.html', '/design-lab-motion.html', '/design-lab-3d.html', '/design-lab-images.html', '/design-lab-vector.html', '/course.html', '/course-design.json', '/course-design.js', '/course-research.json', '/course-research.js', '/course-tajweed.json', '/course-tajweed.js', '/studio/sound.js', '/ds.css', '/ds.js', '/studio/hds/sha256.js', '/studio/hds/canonical.js', '/studio/hds/limits.js', '/studio/hds/core.js', '/studio/hds/errors.js', '/studio/hds/converters/design.js', '/studio/hds/converters/image.js', '/studio/hds/converters/common.js', '/studio/hds/converters/index.js', '/studio/hds/lab-bridge.js', '/studio/store/store.js', '/studio/store/history.js', '/studio/store/adapters.js', '/studio/store/schema.js', '/studio/bridge/dualwrite.js', '/studio/bridge/lab-bridge-impl.js', '/studio/tests/fixtures.js'];
const FRAME_PAGES = { '/course.html': 'المنهج', '/secretary.html': 'السكرتير', '/cards-engine.html': 'البطاقات', '/daily-tasks.html': 'مهامي اليومية', '/tajweed-audit.html': 'مدقّق أحكام التجويد', '/design-lab-layout.html': 'التخطيط والنشر', '/english-trainer.html': 'كورس الإنجليزية', '/english-games.html': 'ألعاب الإنجليزية', '/german-b1b2.html': 'الألمانية B1/B2', '/desktop-sample-a.html': 'تخطيط سطح المكتب A', '/desktop-sample-b.html': 'تخطيط سطح المكتب B', '/desktop-sample-c.html': 'تخطيط سطح المكتب C', '/design-samples-a.html': 'عيّنة تصميم A', '/design-samples-b.html': 'عيّنة تصميم B', '/design-samples-c.html': 'عيّنة تصميم C', '/sync-demo.html': 'تجربة المزامنة', '/adhkar.html': 'الأذكار', '/adhkar.json': 'الأذكار', '/english-exam.html': 'امتحانات الإنجليزية', '/german-games.html': 'ألعاب الألمانية', '/design-lab-video.html': 'الفيديو', '/design-lab-motion.html': 'الموشن', '/design-lab-3d.html': 'ثلاثي الأبعاد', '/design-lab-images.html': 'محرر الصور', '/design-lab-vector.html': 'المتجهات', '/makharij-3d.r66.html': 'المخارج 3D' };
const PAGES = 'hatoomi-pages-v1';
const API = 'hatoomi-api-v1';

// v1.6.8-r16: lighter install — a small parallel pool instead of one asset after another, and assets already
// present in this version's cache are not downloaded again (the pages themselves stay network-first).
const INSTALL_POOL = 6;
// v1.6.8-r20: optional shell entries — their failure is recorded but never fails the install.
const OPTIONAL_SHELL = ['/course.html', '/course-design.json', '/course-design.js', '/course-research.json', '/course-research.js', '/course-tajweed.json', '/course-tajweed.js', '/studio/sound.js', '/ds.css', '/ds.js', '/studio/hds/sha256.js', '/studio/hds/canonical.js', '/studio/hds/limits.js', '/studio/hds/core.js', '/studio/hds/errors.js', '/studio/hds/converters/design.js', '/studio/hds/converters/image.js', '/studio/hds/converters/common.js', '/studio/hds/converters/index.js', '/studio/hds/lab-bridge.js', '/studio/store/store.js', '/studio/store/history.js', '/studio/store/adapters.js', '/studio/store/schema.js', '/studio/bridge/dualwrite.js', '/studio/bridge/lab-bridge-impl.js', '/studio/tests/fixtures.js', '/studio/hds-selftest.html'];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL_VER);
    const fc = await caches.open(FONTS_VER);
    const isFont = u => u === '/fonts.css' || u.indexOf('/assets/fonts/') === 0;
    const missed = [];
    let next = 0;
    const worker = async () => {
      while (next < SHELL.length) {
        const u = SHELL[next++];
        if (OPTIONAL_SHELL.indexOf(u) >= 0) continue;
        // the start page is always taken anew, so a slow network never brings the old release back
        try { if (u !== '/' && await (isFont(u) ? fc : c).match(u)) continue; } catch (err) {}
        let ok = false;
        for (let attempt = 0; attempt < 2 && !ok; attempt++) {
          try {
            const r = await fetch(new Request(u, { cache: 'reload' }));
            if (r && r.ok) { await (isFont(u) ? fc : c).put(u, r.clone()); ok = true; }
          } catch (err) {}
        }
        if (!ok) missed.push(u);
      }
    };
    await Promise.all(Array.from({ length: INSTALL_POOL }, worker));
    // v1.6.8-r20: optional entries are best effort — Promise.allSettled swallows a 404/network failure
    // (e.g. while the worker has no /studio/ route yet) so the shell install still completes.
    try {
      await Promise.allSettled(OPTIONAL_SHELL.map(async (u) => {
        try { if (await c.match(u)) return true; } catch (err) {}
        const r = await fetch(new Request(u, { cache: 'reload' }));
        if (r && r.ok) { await c.put(u, r.clone()); return true; }
        return false;
      }));
    } catch (err) {}
    if (missed.length) {
      try { await caches.delete(SHELL_VER); await caches.delete(FONTS_VER); } catch (err) {}
      throw new Error('hatoomi shell install incomplete: ' + missed.join(','));
    }
    try { await self.skipWaiting(); } catch (err) {}
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => {
        if (k.indexOf('hatoomi-shell-') === 0 && k !== SHELL_VER) return caches.delete(k);
        if (k.indexOf('hatoomi-fonts-') === 0 && k !== FONTS_VER) return caches.delete(k);
      }));
      // v0.9-14: نظّف مفاتيح de/data/mk3d القديمة من كاش الـAPI حتى لا تتراكم نسخة لكل إصدار
      const api = await caches.open(API);
      const reqs = await api.keys();
      await Promise.all(reqs.map(r => {
        try {
          const u = new URL(r.url);
          const v = u.searchParams.get('v');
          if (/^\/api\/(de|data|mk3d\/)/.test(u.pathname) && (u.searchParams.has('retry') || (v && v !== APP_VER))) return api.delete(r);
        } catch (e) {}
        return null;
      }));
      // v0.9-15: نظّف مفاتيح retry القديمة من كاش صفحات المصحف كذلك (لا يُخزَّن أي رابط فيه retry بعد الآن)
      const pages = await caches.open(PAGES);
      const preqs = await pages.keys();
      await Promise.all(preqs.map(r => {
        try {
          if (new URL(r.url).searchParams.has('retry')) return pages.delete(r);
        } catch (e) {}
        return null;
      }));
    } catch (err) {}
    try { await self.clients.claim(); } catch (err) {}
  })());
});

function isPageImg(url) {
  if (url.pathname.indexOf('/api/quran/pageimg/') === 0) return true;
  if (/(^|\.)jsdelivr\.net$/.test(url.hostname) && /\/p\d+\.png$/.test(url.pathname)) return true;
  if (url.hostname === 'raw.githubusercontent.com' && /\/p\d+\.png$/.test(url.pathname)) return true;
  return false;
}
function isApi(url) {
  return url.origin === self.location.origin && /^\/api\/(quran\/(page|words|tafsir|chapters|timings|surah|resources|ayah|ayahpage)|manhaj|pubmed\/(search|abstract)|version|offline|de|data|tts|mk3d|tajweed-content)/.test(url.pathname);
}
function isAudio(url) {
  return url.pathname.indexOf('/api/quran/audio/') === 0 || url.hostname === 'download.quranicaudio.com' || /\.mp3($|\?)/.test(url.pathname);
}
function fetchT(req, ms) {
  return new Promise((resolve, reject) => {
    const ctl = new AbortController();
    const timer = setTimeout(() => { try { ctl.abort(); } catch (e) {} reject(new Error('timeout')); }, ms || 15000);
    fetch(req, { signal: ctl.signal }).then(res => { clearTimeout(timer); resolve(res); }, err => { clearTimeout(timer); reject(err); });
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  /* 1.6.9.262: المستند نفسه شبكة أولاً والكاش بديل — أي فتحة أونلاين تشوف البناء الحالي فورًا،
     والأوفلاين لسه شغال من الكاش. كان المستند بييجي من الكاش فجهاز ممكن يفضل على بناء قديم. */
  const __isDoc = req.mode === 'navigate' || (url.origin === self.location.origin && (url.pathname === '/' || url.pathname === '/index.html'));
  if (__isDoc) {
    e.respondWith((async () => {
      try {
        const r = await fetchT(req, 8000);
        if (r && r.ok) {
          try { const c = await caches.open(SHELL_VER); c.put('/', r.clone()).catch(() => {}); } catch (err) {}
          return r;
        }
      } catch (err) {}
      try { const c = await caches.open(SHELL_VER); const hit = await c.match('/'); if (hit) return hit; } catch (err) {}
      return new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>حتومي</title><body style="background:#07130f;color:#eaf2ed;font-family:system-ui,Tahoma,sans-serif;text-align:center;padding:50px 22px"><div style="font-size:22px;font-weight:700;color:#e2b866;margin-bottom:10px">حتومي</div><div style="line-height:1.9">مفيش اتصال دلوقتي، والنسخة المحفوظة مش موجودة. افتح التطبيق لما النت يرجع.</div></body></html>', { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } });
    })());
    return;
  }

  // v0.9-32: مختبر التصميم صفحة مستقلة داخل iframe — شبكة أولاً ثم كاش الـshell (ولا تروح لمعالج التنقل)
  // v1.6.3: يشمل مختبر الصور (design-lab-images.html) معه
  if (url.origin === self.location.origin && (url.pathname === '/design-lab.html' || url.pathname === '/design-lab-images.html')) {
    const pth = url.pathname;
    e.respondWith((async () => {
      let hit = null;
      try { const c0 = await caches.open(SHELL_VER); hit = await c0.match(pth); } catch (err) {}
      try {
        const res = await fetchT(req, 8000);
        if (res && res.ok) {
          try { const c1 = await caches.open(SHELL_VER); c1.put(pth, res.clone()).catch(() => {}); } catch (err) {}
          return res;
        }
      } catch (err) {}
      if (hit) return hit;
      return new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>مختبر التصميم</title><body style="background:#13161B;color:#ECEDEA;font-family:system-ui,Tahoma,sans-serif;text-align:center;padding:50px 22px"><div style="font-size:20px;font-weight:700;color:#ECEDEA;margin-bottom:10px">مختبر التصميم</div><div style="line-height:1.9">ما وصل مختبر التصميم. اتصل بالإنترنت وحاول مرة تانية.</div></body></html>', { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } });
    })());
    return;
  }

  /* 1.6.9.225: صفحات تُفتح داخل إطار في التطبيق — شبكة أولاً ثم كاش، وما تروحش لمعالج التنقل
     (كان أي HTML غير المسجّل هنا بيرجع التطبيق نفسه جوه الإطار) */
  const FRAME_PAGE_RE = /^\/(design-lab-[a-z0-9]+\.html|english-(vocab|trainer|games|exam)\.html|german-(games|b1b2)\.html|lab-library\.html|cards-engine\.html|daily-tasks\.html|adhkar\.html)$/;
  if (url.origin === self.location.origin && FRAME_PAGE_RE.test(url.pathname)) {
    const pth = url.pathname;
    e.respondWith((async () => {
      let hit = null;
      try { const c0 = await caches.open(SHELL_VER); hit = await c0.match(pth); } catch (err) {}
      try {
        const res = await fetchT(req, 8000);
        if (res && res.ok) {
          try { const c1 = await caches.open(SHELL_VER); c1.put(pth, res.clone()).catch(() => {}); } catch (err) {}
          return res;
        }
      } catch (err) {}
      if (hit) return hit;
      return new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>حتومي</title><body style="background:#13161B;color:#ECEDEA;font-family:system-ui,Tahoma,sans-serif;text-align:center;padding:50px 22px"><div style="font-size:20px;font-weight:700;margin-bottom:10px">الصفحة ما وصلتش</div><div style="line-height:1.9">اتصل بالإنترنت وحاول مرة تانية.</div></body></html>', { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } });
    })());
    return;
  }

  // v0.9-33: مدرّب الألماني صفحة مستقلة داخل iframe — شبكة أولاً ثم كاش الـshell (ولا تروح لمعالج التنقل)
  if (url.origin === self.location.origin && url.pathname === '/german-trainer.html') {
    e.respondWith((async () => {
      let hit = null;
      try { const c0 = await caches.open(SHELL_VER); hit = await c0.match('/german-trainer.html'); } catch (err) {}
      try {
        const res = await fetchT(req, 8000);
        if (res && res.ok) {
          try { const c1 = await caches.open(SHELL_VER); c1.put('/german-trainer.html', res.clone()).catch(() => {}); } catch (err) {}
          return res;
        }
      } catch (err) {}
      if (hit) return hit;
      return new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>مدرّب الألماني</title><body style="background:#13161B;color:#ECEDEA;font-family:system-ui,Tahoma,sans-serif;text-align:center;padding:50px 22px"><div style="font-size:20px;font-weight:700;color:#ECEDEA;margin-bottom:10px">مدرّب الألماني</div><div style="line-height:1.9">ما وصل مدرّب الألماني. اتصل بالإنترنت وحاول مرة تانية.</div></body></html>', { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } });
    })());
    return;
  }


  // v1.2.0: وحدة المزامنة وملف منطق السكرتير (ES/كلاسيك) — شبكة أولاً ثم كاش الـshell
  if (url.origin === self.location.origin && (url.pathname === '/sync-client.js' || url.pathname === '/secretary-logic.js')) {
    const pth = url.pathname;
    e.respondWith((async () => {
      let hit = null;
      try { const c0 = await caches.open(SHELL_VER); hit = await c0.match(pth); } catch (err) {}
      try {
        const res = await fetchT(req, 8000);
        if (res && res.ok) {
          try { const c1 = await caches.open(SHELL_VER); c1.put(pth, res.clone()).catch(() => {}); } catch (err) {}
          return res;
        }
      } catch (err) {}
      if (hit) return hit;
      return new Response('/* offline */', { status: 503, headers: { 'content-type': 'text/javascript; charset=utf-8' } });
    })());
    return;
  }

  // v0.9-34: ثلاث شاشات مستقلة داخل iframe (البطاقات · مهامي اليومية · تدقيق التجويد) — شبكة أولاً ثم كاش الـshell
  // v1.6.8-r16: JSON files listed in FRAME_PAGES (the German level data) fall through to the JSON handler below,
  // which is cache-first with a background refresh instead of network-first.
  if (url.origin === self.location.origin && FRAME_PAGES[url.pathname] && !/\.json$/.test(url.pathname)) {
    const pth = url.pathname;
    const pageTitle = FRAME_PAGES[pth];
    e.respondWith((async () => {
      let hit = null;
      try { const c0 = await caches.open(SHELL_VER); hit = await c0.match(pth); } catch (err) {}
      try {
        const res = await fetchT(req, 8000);
        if (res && res.ok) {
          try { const c1 = await caches.open(SHELL_VER); c1.put(pth, res.clone()).catch(() => {}); } catch (err) {}
          return res;
        }
      } catch (err) {}
      if (hit) return hit;
      return new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + pageTitle + '</title><body style="background:#13161B;color:#ECEDEA;font-family:system-ui,Tahoma,sans-serif;text-align:center;padding:50px 22px"><div style="font-size:20px;font-weight:700;color:#ECEDEA;margin-bottom:10px">' + pageTitle + '</div><div style="line-height:1.9">ما وصل ' + pageTitle + '. اتصل بالإنترنت وحاول مرة تانية.</div></body></html>', { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } });
    })());
    return;
  }

  // Desktop layout assets: network first, then the copy in the shell cache
  // v1.6.8 (P1): desktop.js صار مُدمجًا في index.html (العامل الحي يخزّنه بمفتاح ثابت) — لم يعد يُطلب ولا يُخزَّن هنا
  // v1.6.8-r22: /ds.css و /ds.js (نظام التصميم v2+v3+v4 للصفحات المستقلة) — شبكة أولاً ثم كاش الـshell
  if (url.origin === self.location.origin && (['/tokens.css',  '/components.js', '/desktop.css', '/ds.css', '/ds.js'].includes(url.pathname) || /^\/course-[a-z]+\.(json|js)$/.test(url.pathname))) { // the courses too: their lessons and figures
    e.respondWith((async () => {
      const c = await caches.open(SHELL_VER);
      try { const r = await fetchT(req, 8000); if (r && r.ok) { c.put(url.pathname, r.clone()).catch(() => {}); return r; } } catch (err) {}
      return (await c.match(url.pathname)) || Response.error();
    })());
    return;
  }

  // v1.6.8-r20: محرك أصوات الواجهة /studio/sound.js — كاش الـshell أولاً (يشتغل أوفلاين) ثم الشبكة
  if (url.origin === self.location.origin && url.pathname === '/studio/sound.js') {
    e.respondWith((async () => {
      let hit = null;
      try { const c0 = await caches.open(SHELL_VER); hit = await c0.match('/studio/sound.js'); } catch (err) {}
      if (hit) return hit;
      try {
        const res = await fetchT(req, 8000);
        if (res && res.ok) {
          try { const c1 = await caches.open(SHELL_VER); c1.put('/studio/sound.js', res.clone()).catch(() => {}); } catch (err) {}
          return res;
        }
      } catch (err) {}
      return new Response('/* hatoomi sound engine unavailable offline */', { status: 503, headers: { 'content-type': 'text/javascript; charset=utf-8' } });
    })());
    return;
  }

  // v0.9-35: وحدة تدقيق التسميع (ES module) — شبكة أولاً ثم كاش الـshell
  if (url.origin === self.location.origin && url.pathname === '/tashmi-verify.js') {
    e.respondWith((async () => {
      let hit = null;
      try { const c0 = await caches.open(SHELL_VER); hit = await c0.match('/tashmi-verify.js'); } catch (err) {}
      try {
        const res = await fetchT(req, 8000);
        if (res && res.ok) {
          try { const c1 = await caches.open(SHELL_VER); c1.put('/tashmi-verify.js', res.clone()).catch(() => {}); } catch (err) {}
          return res;
        }
      } catch (err) {}
      if (hit) return hit;
      return new Response('export function verify(){ return null; }', { status: 503, headers: { 'content-type': 'text/javascript; charset=utf-8' } });
    })());
    return;
  }


  // v0.9-38: محتوى الأحكام العلمية (١٧ باباً · ٢٤ حكماً) — شبكة أولاً ثم نسخة الـshell (يشتغل أوفلاين)
  if (url.origin === self.location.origin && (url.pathname === '/api/tajweed-content' || url.pathname === '/tajweed-content.json')) {
    e.respondWith((async () => {
      let hit = null;
      try { const c0 = await caches.open(SHELL_VER); hit = await c0.match('/tajweed-content.json'); } catch (err) {}
      try {
        const res = await fetchT(req, 9000);
        if (res && res.ok) {
          try { const c1 = await caches.open(SHELL_VER); c1.put('/tajweed-content.json', res.clone()).catch(() => {}); } catch (err) {}
          return res;
        }
      } catch (err) {}
      if (hit) return hit;
      return new Response(JSON.stringify({ code: 503, status: 'OFFLINE', message: 'لا يوجد اتصال' }), { status: 503, headers: { 'content-type': 'application/json; charset=utf-8' } });
    })());
    return;
  }

  // v1.1.0: مسار القارئ (٦ مراحل · ٤٨ درساً) — شبكة أولاً ثم نسخة الـshell (يشتغل أوفلاين)
  if (url.origin === self.location.origin && (url.pathname === '/api/reciter-path' || url.pathname === '/reciter-path.json')) {
    e.respondWith((async () => {
      let hit = null;
      try { const c0 = await caches.open(SHELL_VER); hit = await c0.match('/reciter-path.json'); } catch (err) {}
      try {
        const res = await fetchT(req, 9000);
        if (res && res.ok) {
          try { const c1 = await caches.open(SHELL_VER); c1.put('/reciter-path.json', res.clone()).catch(() => {}); } catch (err) {}
          return res;
        }
      } catch (err) {}
      if (hit) return hit;
      return new Response(JSON.stringify({ code: 503, status: 'OFFLINE', message: 'لا يوجد اتصال' }), { status: 503, headers: { 'content-type': 'application/json; charset=utf-8' } });
    })());
    return;
  }

  // v1.3.0: بيانات الإنجليزية والألمانية B1/B2 (JSON) — v1.6.8-r16: كاش أولاً ثم تحديث في الخلفية (stale-while-revalidate)
  // so a repeat visit paints from the cached JSON at once; a changed file is picked up on the next visit.
  if (url.origin === self.location.origin && /^\/(english-data-(a1|a2|b1|b2|c1|ex)|german-b[12]-(words|grammar|practice)|english-exam-(ielts|toefl|awl)|english-practice|german-games|german-a1a2-words|german-lessons-(a1|a2|b1|b2|med)|german-extra|adhkar)\.json$/.test(url.pathname)) {
    const pth = url.pathname;
    e.respondWith((async () => {
      let hit = null;
      try { const c0 = await caches.open(SHELL_VER); hit = await c0.match(pth); } catch (err) {}
      const fresh = (async () => {
        const res = await fetchT(req, 9000);
        if (res && res.ok) { try { const c1 = await caches.open(SHELL_VER); c1.put(pth, res.clone()).catch(() => {}); } catch (err) {} }
        return res;
      })();
      if (hit && !url.searchParams.has('__fresh')) return hit; // instant from cache; the network copy lands in the background
      try { const res = await fresh; if (res && res.ok) return res; } catch (err) {}
      return new Response(JSON.stringify({ code: 503, status: 'OFFLINE', message: 'لا يوجد اتصال' }), { status: 503, headers: { 'content-type': 'application/json; charset=utf-8' } });
    })());
    return;
  }

  if (req.mode === 'navigate') {
    // v1.6.9.103: كاش فوراً + تحديث في الخلفية (stale-while-revalidate) — أول رسم لا ينتظر تنزيل المستند
    // والتحديث في الخلفية يبلّغ الصفحات المفتوحة إن تغيّر المستند فعلاً (شريط «تحديث جديد جاهز»)
    const OFFLINE_HTML = '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>حتومي</title><body style="background:#13161B;color:#ECEDEA;font-family:system-ui,Tahoma,sans-serif;text-align:center;padding:50px 22px"><div style="font-size:22px;font-weight:700;color:#ECEDEA;margin-bottom:10px">حتومي</div><div style="line-height:1.9">ما وصل الاتصال. افتح حتومي وأنت متصل مرة عشان يتخزن التطبيق للأوفلاين.</div><button onclick="location.reload()" style="margin-top:18px;padding:12px 24px;border-radius:14px;border:0;background:#2ec495;color:#04150e;font-size:15px;font-weight:700;font-family:inherit">إعادة المحاولة</button></body></html>';
    const shellP = caches.open(SHELL_VER);
    let answered = false, resolveAns;
    const ansP = new Promise(r => { resolveAns = r; });
    const answer = (r) => { if (answered) return; answered = true; resolveAns(r); };
    e.respondWith(ansP);
    e.waitUntil((async () => {
      try {
        let shell = null;
        try { shell = await shellP; } catch (err) {}
        let hit = null, beforeTag = '', hitClone = null;
        try { hit = shell ? await shell.match('/') : null; } catch (err) {}
        if (hit) { try { beforeTag = hit.headers.get('etag') || ''; if (!beforeTag) hitClone = hit.clone(); } catch (err) {} }
        const refresh = (async () => {
          try {
            /* 1.6.9.111: المستند يُطلب بشرط ETag — ردّ 304 معناه «ما اتغيّرش»،
               فلا نُنزّل المستند كامل (١٫٩ ميجا) ولا نكتب الكاش ولا نُنبّه بتحديث وهمي. */
            let docReq = req;
            if (beforeTag) {
              try {
                docReq = new Request(req.url, { method: 'GET', cache: 'no-store', credentials: 'same-origin', redirect: 'follow',
                  headers: { 'if-none-match': beforeTag, 'accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' } });
              } catch (err) { docReq = req; }
            }
            const res = await fetchT(docReq, 15000);
            if (res && res.status === 304) return null;
            if (res && res.ok) {
              const afterTag = res.headers.get('etag') || '';
              /* 1.6.9.105: صفحة خطأ بلا ETag (أو ردّ ناقص) لا تمسح المستند المخزّن ولا تُعتمد */
              if (beforeTag && !afterTag) return null;
              try { if (shell) await shell.put('/', res.clone()); } catch (err) {}
              try {
                if (hit) {
                  let changed = false;
                  if (beforeTag && afterTag) changed = beforeTag !== afterTag;
                  else if (hitClone) changed = (await hitClone.text()) !== (await res.clone().text());
                  if (changed) {
                    const cls = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
                    cls.forEach(c => { try { c.postMessage({ type: 'HATOOMI_DOC_UPDATED', tag: afterTag || '' }); } catch (err) {} });
                  }
                }
              } catch (err) {}
              return res;
            }
          } catch (err) {}
          return null;
        })();
        if (hit) { answer(hit); await refresh; return; }
        const res = await refresh;
        if (res) { answer(res); return; }
        answer(new Response(OFFLINE_HTML, { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } }));
      } catch (err) {
        try { answer(new Response(OFFLINE_HTML, { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } })); } catch (e2) {}
      }
    })());
    return;
  }

  if (isPageImg(url)) {
    e.respondWith((async () => {
      const noCache = url.searchParams.has('retry');
      const c = await caches.open(PAGES);
      const hit = noCache ? null : await c.match(req);
      if (hit) return hit;
      try {
        const res = await fetchT(req, 15000);
        if (!noCache && res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()).catch(() => {});
        return res;
      } catch (err) {
        return hit || Response.error();
      }
    })());
    return;
  }

  if (url.origin === self.location.origin && url.pathname.indexOf('/api/matn/audio/') === 0) {
    e.respondWith((async () => {
      try {
        const c = await caches.open('hatoomi-audio-v1');
        const hit = await c.match(url.pathname);
        if (hit) return hit;
      } catch (err) {}
      try { return await fetch(req); } catch (err) { return Response.error(); }
    })());
    return;
  }
  if (url.origin === self.location.origin && url.pathname.indexOf('/api/quran/audio/') === 0) {
    e.respondWith((async () => {
      let hit = null;
      try { const c = await caches.open('hatoomi-qaudio-v1'); hit = await c.match(req.url); } catch (err) {}
      if (hit) return hit;
      return fetch(req);
    })());
    return;
  }
  if (isAudio(url)) return;

  if (isApi(url)) {
    e.respondWith((async () => {
      const noCache = url.searchParams.has('retry');
      const c = await caches.open(API);
      try {
        const res = await fetchT(req, 15000);
        if (!noCache && res && res.ok) c.put(req, res.clone()).catch(() => {});
        return res;
      } catch (err) {
        const hit = noCache ? null : await c.match(req);
        if (hit) return hit;
        return new Response(JSON.stringify({ code: 503, status: 'OFFLINE', message: 'لا يوجد اتصال' }), { status: 503, headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*' } });
      }
    })());
    return;
  }

  // v1.6.8: الخطوط المحلية (/fonts.css و/assets/fonts/*.woff2) — كاش الـshell أولاً (تشتغل أوفلاين)، ثم الشبكة. لا Google Fonts.
  if (url.origin === self.location.origin && (url.pathname === '/fonts.css' || url.pathname.indexOf('/assets/fonts/') === 0)) {
    e.respondWith((async () => {
      const c = await caches.open(FONTS_VER);
      const hit = await c.match(url.pathname).catch(() => null);
      if (hit && !url.searchParams.has('__fresh')) return hit;
      try {
        const r = await fetchT(req, 8000);
        if (r && r.ok) { c.put(url.pathname, r.clone()).catch(() => {}); return r; }
      } catch (err) {}
      return Response.error();
    })());
    return;
  }
});

self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type === 'SKIP_WAITING') self.skipWaiting();
  if (d.type === 'CLEAR_PAGES') caches.delete(PAGES);
});

// German: the lessons and practice page, the games page and their data, kept for offline use like the other framed pages
for (const p of ['/german.html', '/german-games.html', '/german-games.json', '/german-extra.json', '/german-a1a2-words.json', '/german-lessons-a1.json', '/german-lessons-a2.json', '/german-lessons-b1.json', '/german-lessons-b2.json', '/german-lessons-med.json', '/german-b1-words.json', '/german-b1-grammar.json', '/german-b1-practice.json', '/german-b2-words.json', '/german-b2-grammar.json', '/german-b2-practice.json']) {
  if (!SHELL.includes(p)) SHELL.push(p);
  FRAME_PAGES[p] = 'الألمانية';
}
