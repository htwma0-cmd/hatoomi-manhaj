# C1 — المسارات الناقصة في الـworker

الملفات الأربعة مرفوعة كأصول في إصدار `v1.6.9`، لكن `worker.v100.mjs` (النسخة الحيّة) ما زال يوجّه الألماني لـ`a1|a2|b1|b2|med` فقط، فطلبات C1 ترجع 404.

## المطلوب: ٣ تعديلات في جدول المسارات

1) بدل السطر:
```js
if(/^\/german-lessons-(a1|a2|b1|b2|med)\.json$/.test(path))return serveAsset(path.slice(1),'application/json; charset=utf-8',86400);
```
يوضع:
```js
if(/^\/german-lessons-(a1|a2|b1|b2|c1|med)\.json$/.test(path))return serveAsset(path.slice(1),'application/json; charset=utf-8',86400);
if(/^\/german-c1-(words|grammar|practice)\.json$/.test(path))return serveAsset(path.slice(1),'application/json; charset=utf-8',86400);
```

2) في مسار `/api/german-lessons/` يتغيّر `(a1|a2|b1|b2|med)` إلى `(a1|a2|b1|b2|c1|med)`.

3) اختياري لكن مفيد: إضافة `/api/german-c1/(words|grammar|practice)` بنفس نمط `/api/german-b1b2/`.

## الكاش

`german.html` مخزّن في `caches.default` بمفتاح `https://hatoomi.internal/v1.6.9/cr2/german.html`، فالنسخة القديمة تفضل تخدم على المسار العادي. النسخة الجديدة تظهر فورًا بـ`?v=<أي رمز>`. الحل: bump للـBUILD في الـworker (يمسح المفتاح عمليًا عبر إعادة النشر) أو purge للكاش.

## ملفات C1 المرفوعة

| الملف | الحجم | المحتوى |
| --- | --- | --- |
| `german-c1-words.json` | ١٨٧٬٦٢٣ | ١٢ مجموعة / ١٬٠٠٠ كلمة |
| `german-c1-grammar.json` | ٢٥٬٨١٥ | ٨ وحدات / ٨٠ سؤالًا |
| `german-c1-practice.json` | ٢١٬٩٧٤ | ٨ نصوص قراءة + ١٦ تمرين + ٨ مهام كتابة + امتحان مصغّر |
| `german-lessons-c1.json` | ١٤٬٦٣٩ | ٨ دروس |
| `german.html` | ٢٠٨٬٦٧٣ | ١.٦.٩.١٤٢ + ربط C1 (المستوى والمبدّل والمسارات) |
| `german.html.r142bak` | ٢٠٨٬٦٧٣ | نسخة احتياطية للرجوع الفوري |
