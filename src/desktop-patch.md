# تركيب تخطيط الكمبيوتر على v1.5.1

الرقعة: `src/patches/optional-v1.5.1-desktop.patch` (‏`index.html` و`sw.js`). بتحل محل `optional-v1.3.3-desktop.patch`.

## الترتيب مهم

1. **الأول**: السيرفر يقدّم 5 ملفات من `src/` على العناوين دي: `/tokens.css` و`/components.css` و`/components.js` و`/desktop.css` و`/desktop.js`. افتح كل عنوان واتأكد إنه بيرجع 200.
2. **بعدها**: في فولدر فيه `index.html` و`sw.js` بتوع v1.5.1: `git apply --check` وبعدها `git apply`.
3. ارفع `APP_VERSION` في `index.html` و`SHELL_VER` و`APP_VER` في `sw.js` زي أي إصدار.

لو الخطوة 2 نزلت قبل 1، التحديث **مش هيتثبّت** عند المستخدم: من v1.5.0 الـ`sw.js` بيرفض التثبيت لو أي ملف في `SHELL` ناقص.

## الرقعة بتغيّر إيه

| الملف | المكان | التغيير |
|---|---|---|
| `index.html` | قبل `<style id="ds-tokens">` | ربط `tokens.css` و`components.css` |
| `index.html` | قبل `</head>` | ربط `desktop.css` و`desktop.js` و`components.js` |
| `index.html` | سطر «تخطيط سطح المكتب» في الإعدادات | وصف A وB وC |
| `index.html` | `uiKey` | الزرار المختار في التخطيط يتلوّن على طول |
| `sw.js` | `SHELL` | إضافة الملفات الخمسة |
| `sw.js` | قبل جزء `/tashmi-verify.js` | شبكة أولًا ثم النسخة المحفوظة |

## البصمات (SHA-256)

| الملف | قبل (v1.5.1) | بعد |
|---|---|---|
| `index.html` | `3025C608741C8711AAF1602C9B6F99488F53B6ED68577091BD095FA7332B3D6D` | `CC8EC13C228FE5E13C27A2A5F9862544D4516ACBC228F86EA9068B9F4C228937` |
| `sw.js` | `26358033FCA094D9A132FCF46D1073848E7632E6C0021AA572F53EBA7799FCF8` | `3CB4B8C765385B9E88604E92378347AB71DC12815F1A4ADB444B4730325FF6D7` |

## ما اتجربش

بيانات السيرفر الحقيقية، والعمل من غير إنترنت بـ`sw.js` بتاع 1.5.1، وSafari وFirefox. التجربة كلها على Edge.
