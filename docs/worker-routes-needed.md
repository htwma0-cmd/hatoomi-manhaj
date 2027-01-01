# مسارات الـworker المطلوبة (قسم اللغات)

كل الملفات مرفوعة كأصول في إصدار `v1.6.9`. المطلوب إضافة الأسطر دي في جدول المسارات في `worker.v100.mjs` (إضافات فقط، لا تعدّل مسارًا موجودًا):

```js
/* قسم اللغات — C1 ألماني */
if(/^\/german-lessons-(a1|a2|b1|b2|c1|med)\.json$/.test(path))return serveAsset(path.slice(1),'application/json; charset=utf-8',86400);
if(/^\/german-c1-(words|grammar|practice)\.json$/.test(path))return serveAsset(path.slice(1),'application/json; charset=utf-8',86400);
/* قسم اللغات — بنك مفردات الإنجليزية */
if(path==='/english-vocab.html')return serveAsset('english-vocab.html','text/html; charset=utf-8',3600);
if(path==='/english-vocab-a1.json')return serveAsset('english-vocab-a1.json','application/json; charset=utf-8',86400);
```

وتعديلان على مسارين موجودين:
1) `if(/^\/german-lessons-(a1|a2|b1|b2|med)\.json$/.test(path))` ← زوّد `c1` في المجموعة.
2) `if(path.indexOf('/api/german-lessons/')===0 … /^(a1|a2|b1|b2|med)$/` ← زوّد `c1`.

## الكاش
`german.html` و`english-trainer.html` مخزّنان في `caches.default` بمفتاح ثابت. أي تعديل فيهما لا يظهر على المسار العادي إلا بعد purge أو bump للـBUILD. الصفحة الجديدة `english-vocab.html` ليس لها مدخل كاش قديم، فتظهر فورًا بعد إضافة المسار.

## ما هو منشور الآن
| الأصل | الحجم | المحتوى |
| --- | --- | --- |
| `english-vocab.html` | ٢٧٥٬٧٧٢ | صفحة بنك A1 (٥٠٠ وحدة مدمجة، بحث وتصفية وصوت) |
| `english-vocab-a1.json` | ٣٢٧٬٣٧٩ | بنك A1 كامل (٥٠٠ وحدة، ٤٥٦ بشري / ٤٤ آلي) |
| `german-c1-*.json` · `german-lessons-c1.json` · `german.html` | — | C1 الألماني (١٢ درسًا) |
| صوت `audio/de/c1-*` و`audio/en/a1-vocab/*` | ١٣٫٥ ميجا | ٨١١ ملفًا بشريًا على `main` عبر jsDelivr |

## تحديث: صفحة واحدة بمبدّل مستوى

`english-vocab.html` بقت صفحة واحدة بمبدّل (A1 · A2 · B1 · B2 · C1) وتحفظ المستوى المختار في `localStorage`، وبتقرأ بيانات كل مستوى من ملفه:

```js
if(path==='/english-vocab.html')return serveAsset('english-vocab.html','text/html; charset=utf-8',3600);
if(/^\/english-vocab-(a1|a2|b1|b2|c1)\.json$/.test(path))return serveAsset(path.slice(1),'application/json; charset=utf-8',86400);
```

الصفحتان المنفصلتان `english-vocab-a2.html` لم تعودا مطلوبتين (تُترك كأثر أو تُحذف من الأصول).
