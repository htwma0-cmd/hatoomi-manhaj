# واجهة JS الأصلية في تطبيق حتومي (Capacitor)

التطبيق الأصلي (أندرويد) يحقن كائنين في صفحة الموقع عبر `addJavascriptInterface`:

- `window.HatNativeSaver` (قديم): حفظ التنزيلات (data: / blob:).
- `window.HatNative`: البصمة الأصلية + التعرّف الصوتي الأصلي + Usage Access.

كل شيء يشتغل فقط داخل التطبيق؛ في المتصفح العادي `window.HatNative` غير موجود
وجسر الموقع (`hatnative_bridge.js`) لا يفعل شيئاً (يبقى WebAuthn وWeb Speech كما هما).

## window.HatNative (تنفّذه MainActivity.java)

| الدالة | النوع | الوصف |
|---|---|---|
| `isNative()` | boolean | `true` دائماً داخل التطبيق (بوابة كشف الجسر) |
| `platform()` | string | `"android"` |
| `appVersion()` | string | versionName للتطبيق (مثل `1.6.0`) |
| `biometricAvailable()` | boolean | هل البصمة/الوجه مفعّلة على الجهاز (`BIOMETRIC_SUCCESS`) |
| `biometricStatus()` | int | كود `BiometricManager.canAuthenticate` (0 = جاهز) |
| `biometricPrompt(cbId, title, subtitle, cancel)` | void (غير متزامنة) | يفتح BiometricPrompt النظام؛ النتيجة ترجع عبر `window.HatNativeCallback` بنوع `biometric` |
| `speechAvailable()` | boolean | `SpeechRecognizer.isRecognitionAvailable` |
| `speechStart(cbId, lang)` | void (غير متزامنة) | يبدأ جلسة تعرّف واحدة (يطلب إذن RECORD_AUDIO أول مرة). الأحداث ترجع عبر `window.HatNativeCallback` بنوع `speech` |
| `speechStop()` | void | يوقف الاستماع ويعطي النتيجة الأخيرة إن وجدت |
| `speechAbort()` | void | يلغي الجلسة ويهدم الـRecognizer |
| `usageAccessGranted()` | boolean | هل إذن Usage Access (إحصاءات الاستخدام) ممنوح للتطبيق |
| `openUsageAccessSettings()` | void | يفتح شاشة «استخدام التطبيقات» في إعدادات النظام (مع محاولة فتح شاشة التطبيق نفسه أولاً) |
| `usageStatsJson(days)` | string (JSON) | إحصاءات استخدام التطبيقات لآخر `days` يوم (1–31، اليوم مشمول). يرجع `{granted, generatedAt, days:[{date, from, to, totalMs, apps:[{pkg,name,ms}]}], apps:[{pkg,name,ms}], totalMs}`. إذا الإذن غير ممنوح يرجع `{granted:false, days:[], apps:[]}` |

### الرسائل من Java إلى JS (نقطة استقبال واحدة)

التطبيق ينفّذ `window.evaluateJavascript("window.HatNativeCallback&&window.HatNativeCallback({...})")`:

- بصمة:
  `{ type:"biometric", cb, ok:true|false, reason:"ok|canceled|lockout|lockout_permanent|none_enrolled|unavailable|timeout|error", code }`
- صوت:
  `{ type:"speech", cb, event:"start" }`
  `{ type:"speech", cb, event:"partial", text, alternatives:[...] }`
  `{ type:"speech", cb, event:"result", text, alternatives:[...] }`
  `{ type:"speech", cb, event:"error", error:"not-allowed|network|no-speech|audio-capture|aborted|busy|service-not-allowed|language-not-supported|unknown" }`
  `{ type:"speech", cb, event:"end" }`

## جسر الموقع (hatnative_bridge.js)

يُحقن في نسختين:
1. داخل `index.html` (وسم `<script id="hatnative-bridge">` بعد `<div id="app"></div>`) — للنسخ الحديثة.
2. من التطبيق نفسه عبر `evaluateJavascript` بعد تحميل الصفحة (12 محاولة × 700ms) — احتياطي لأي نسخة قديمة/مخزّنة في الكاش.

ما يفعله الجسر:

- `window.HatNativeBridge = { version, isNative, biometricAvailable(), biometricPrompt(title,subtitle,cancel), speechAvailable(), usageAccessGranted(), openUsageAccessSettings(), usageStats(days) }`
  - `usageStats(days)` يقرأ `HatNative.usageStatsJson(days)` ويفكّه إلى كائن JS؛ وإن لم يكن الإذن ممنوحاً يرجع `{granted:false, days:[], apps:[]}`.
  - نسخة الجسر 1.1+: إذا كانت نسخة أقدم من الجسر محقونة في الصفحة (window.__hatNativeBridge موجود) فالجسر الجديد يضيف واجهة الاستخدام على `window.HatNativeBridge` القائم بدل الانسحاب.
- **البصمة**: يضبط `window.PublicKeyCredential` و`navigator.credentials.create/get` بنسخة تستخدم:
  - `create`: مولّد مفتاح ECDSA P-256 عبر WebCrypto، يخزّن المفتاح الخاص (JWK) في
    `localStorage['hatoomi.nativeBioPriv']`، ثم يطلب BiometricPrompt للتأكيد، ويرجّع
    اعتماداً شكله مثل WebAuthn (`rawId`, `response.getPublicKey()` SPKI, alg -7)
    فيكمل كود الموقع (`H.bioEnable`) كما هو.
  - `get`: يطلب BiometricPrompt؛ عند النجاح يوقّع نفس بنية WebAuthn
    (`authenticatorData` 37 بايت + SHA-256(clientDataJSON)) بالمفتاح الخاص، فيتحقق
    كود الموقع (`H.bioUnlock`) من التوقيع كما هو وي unlock.
  - الإلغاء ← `NotAllowedError` (يتجاهله الموقع بصمت)؛ أي خطأ آخر ← toast «تعذّر الدخول بالبصمة».
- **الصوت**: يعرّف `window.SpeechRecognition = window.webkitSpeechRecognition` كصنف
  `NativeSR` يشبه Web Speech: `lang / continuous / interimResults / maxAlternatives`,
  `start() / stop() / abort()`, وأحداث `onstart / onresult / onerror / onend` بنفس
  شكل `event.results[i][0].transcript` و`isFinal` و`resultIndex`. فيشتغل:
  - التسميع كلمة بكلمة (`twRecBegin`)
  - التسميع صفحة (`startTashmiFor`)
  - الأوامر الصوتية (`vcListenOnce`) و«انطق حرفاً» في مختبر المخارج.

## إذن Usage Access (إحصاءات استخدام التطبيقات)

- `PACKAGE_USAGE_STATS` في AndroidManifest (صلاحية خاصة لا تُطلب بنافذة إذن عادية — تُمنح يدوياً من إعدادات النظام: الإعدادات ← التطبيقات ← الوصول الخاص/الاستخدام ← «استخدام التطبيقات»).
- التطبيق يفتح الشاشة للمستخدم عبر `HatNative.openUsageAccessSettings()` ثم يعيد المستخدم للتطبيق؛ بعدها `usageAccessGranted()` ترجع `true` و`usageStats(days)` ترجع البيانات.
- القراءة عبر `UsageStatsManager.queryUsageStats(INTERVAL_DAILY, from, to)` وتُجمع لكل تطبيق (`totalTimeInForeground`) مع اسم التطبيق (label) — أعلى 30 تطبيقاً في اليوم وأعلى 40 في المدى.
- مثال من صفحة الويب:
  ```js
  if (window.HatNativeBridge && HatNativeBridge.usageAccessGranted()) {
    var s = HatNativeBridge.usageStats(1); // اليوم
    console.log(s.days[0].totalMs, s.apps.slice(0, 5));
  } else if (window.HatNativeBridge) {
    HatNativeBridge.openUsageAccessSettings();
  }
  ```

## إذن المايك وخدمة التعرّف

- `RECORD_AUDIO` في AndroidManifest + يُطلب وقت أول `speechStart`.
- `<queries>` لخدمة `android.speech.RecognitionService` (أندرويد 11+).
- لو الجهاز بلا خدمة تعرّف: `speechAvailable()` false ← الجسر لا يستبدل SpeechRecognition
  ويظهر للمستخدم نفس رسالة «التعرّف الصوتي غير مدعوم» مع بديل الكتابة.

## كيف تُدمج مع نسخة موقع جديدة

```
python3 capacitor/tools/inject_bridge.py <index.html> <capacitor/native/hatnative_bridge.js>
```

السكربت يرفض التكرار إذا كان `<script id="hatnative-bridge">` موجوداً.
