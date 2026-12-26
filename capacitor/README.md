# capacitor/ — تطبيق أندرويد حتومي (Capacitor 7)

- `capacitor.config.json` — appId `app.htwma0.hatoomi` (نفس حزمة TWA والمفتاح القديم فيُثبَّت فوق التطبيق الحالي بلا فقدان بيانات)، appName «حتومي»، webDir `www`، `server.url` = https://hatoomi.htwma0.workers.dev (التطبيق يحمّل الموقع الحي فيتحدّث مع كل نشر).
- `package.json` — Capacitor 7 (`@capacitor/core` · `@capacitor/android` · `@capacitor/cli`).
- `native/MainActivity.java` — إضافات أصلية فوق BridgeActivity: `window.HatNative` — بصمة (androidx.biometric BiometricPrompt)، تسميع (SpeechRecognizer)، Usage Access (usageAccessGranted/openUsageAccessSettings/usageStatsJson)، حفظ التنزيلات (HatNativeSaver).
- `native/hatnative_bridge.js` — جسر الصفحة: يعيد تعريف WebAuthn/SpeechRecognition بالنسخ الأصلية ويضيف `HatNativeBridge.usageAccessGranted/openUsageAccessSettings/usageStats(days)`.
- `tools/patch_android.py` — بعد `npx cap add android`: أيقونات/سبلاش/صلاحيات (INTERNET · RECORD_AUDIO · PACKAGE_USAGE_STATS · VIBRATE · MODIFY_AUDIO_SETTINGS) + توقيع release + androidx.biometric 1.1.0 + رقم الإصدار.
- `.github/workflows/capacitor.yml` — يبني debug + release APK على ubuntu (Node 22 · JDK 21 · Android SDK 35 · Gradle) ويرفعهما artifact وإصدار GitHub.

تشغيل البناء: GitHub ← Actions ← «Build Hatoomi APK (Capacitor)» ← Run workflow (version_name / version_code / release_tag).
التفاصيل الكاملة لواجهة JS في `HATNATIVE-API.md`.
