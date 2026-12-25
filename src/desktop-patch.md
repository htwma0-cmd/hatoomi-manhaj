# باتش تخطيط الكمبيوتر

أرقام السطور على نسخة `src/` في فرع `main` يوم 2026-12-26 (بعد الالتزام e23cb12). ابدأ من تحت لفوق حتى لا تتغير الأرقام. لو تغيّر الملف، ابحث عن النص المكتوب بين القوسين.

## index.html (3 إضافات)

**1. قبل السطر 11329** (`v9SetRow('تقليل الحركة'`): خيار التخطيط في الإعدادات، ويظهر على الشاشة العريضة فقط.

```js
(window.HDesk && matchMedia('(min-width:1024px)').matches ? v9SetRow('تخطيط الكمبيوتر', 'شكل القائمة والصفحات على الشاشة العريضة', v9Seg([['b','تحريري'],['a','هادئ'],['c','بطاقات']], HDesk.theme(), 'H.uiKey(\'desk\',\'__V__\')')) : '') +
```

**2. قبل السطر 2073** (`</head>`):

```html
<link rel="stylesheet" href="/desktop.css"><script src="/desktop.js"></script><script src="/components.js" defer></script>
```

**3. قبل السطر 18** (`<style id="ds-tokens">`):

```html
<link rel="stylesheet" href="/tokens.css"><link rel="stylesheet" href="/components.css">
```

## sw.js (إضافتان، للعمل بدون إنترنت)

**1. بعد السطر 154** (نهاية جزء `/tashmi-verify.js`):

```js
  if (url.origin === self.location.origin && ['/tokens.css', '/components.css', '/components.js', '/desktop.css', '/desktop.js'].includes(url.pathname)) {
    e.respondWith((async () => {
      const c = await caches.open(SHELL_VER);
      try { const r = await fetchT(req, 8000); if (r && r.ok) { c.put(url.pathname, r.clone()).catch(() => {}); return r; } } catch (err) {}
      return (await c.match(url.pathname)) || Response.error();
    })());
    return;
  }
```

**2. في السطر 4**، بعد `'/tashmi-verify.js',`:

```js
'/tokens.css', '/components.css', '/components.js', '/desktop.css', '/desktop.js',
```

## السيرفر

لازم يقدّم الملفات الخمسة من نفس العناوين: `/tokens.css`، `/components.css`، `/components.js`، `/desktop.css`، `/desktop.js`.

## ما الذي جُرّب

باتش `index.html` جُرّب على نسخة من التطبيق في Edge. باتش `sw.js` فُحصت كتابته فقط (`node --check`) ولم يُجرَّب بدون إنترنت.
