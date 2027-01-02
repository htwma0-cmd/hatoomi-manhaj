# نموذج مفردات الإنجليزية (English Lexical Units)

## المفتاح
`language + lemma + sense_id + lexical_type` — المستوى **ليس** جزءًا من المفتاح، فيمنع تكرار الوحدة بين مستويين.

## الحقول
`id · language · level · headword · display · lemma · sense_id · lexical_type (single_word | multiword_expression) · pos · meaning_ar · example_en · example_ar · ipa? · sources[] · audio_status (human | tts | pending) · audio {file, accent, source, license, page} · note_ar?`

## الملفات
- `src/vocab/english-vocab-a1.json` — الوحدات المكتملة لمستوى A1.
- `src/vocab/english-vocab-a1-queue.json` — المداخل المتبقية للتأليف (بالترتيب).
- `tools/vocab/validate.py` — المدقق: مفتاح مكرر، وحدة في مستويين، حقل ناقص، مصدر ناقص، مثال بلا تعليم.

## المصادر
- **CEFR-J Wordlist Ver1.6** (cefr-j.org) — تحديد المستوى وPOS. مسموح للاستخدام البحثي والتعليمي والتجاري مع النسبة؛ يُحفظ نص الترخيص وتاريخ التنزيل، ويُطلب توضيح كتابي قبل نسخ القائمة كاملة في منتج تجاري.
- **NGSL 1.2 / NAWL 1.0** — للترتيب حسب الشيوع (لم تُستخدم بعد).
- Oxford 3000/5000 وCambridge EVP: **تحقق فقط، لا تُنشر بياناتهم**.

## قاعدة الاختيار لـA1
308 وحدة جديدة من CEFR-J A1 بتوازن أقسام الكلام: 139 اسمًا · 62 فعلًا · 46 صفة · 25 ظرفًا · 36 من بقية الأقسام. علامة «core» في CEFR-J تغطي الأسماء فقط، فلم تُستخدم كمرجّح.
