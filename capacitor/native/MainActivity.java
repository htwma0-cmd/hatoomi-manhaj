package app.htwma0.hatoomi;

import android.Manifest;
import android.app.AppOpsManager;
import android.app.DownloadManager;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.provider.Settings;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.util.Base64;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.URLUtil;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.BridgeActivity;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.Comparator;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

public class MainActivity extends BridgeActivity {

    private static final int REQ_AUDIO = 7401;

    /* ---- حالة التعرّف الصوتي الأصلي ---- */
    private SpeechRecognizer sr = null;
    private String srCb = null;
    private String pendingSpeechCb = null;
    private String pendingSpeechLang = "ar-SA";
    private final Handler mainH = new Handler(Looper.getMainLooper());

    /* ---- جسر JS يُحقن في الصفحة (احتياطي للنسخ المخزّنة/القديمة) ---- */
    private String bridgeJs = null;
    private int injectTries = 0;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WebView web = (bridge != null) ? bridge.getWebView() : null;
        if (web == null) return;

        /* v1.6.9.79: أول تشغيل بعد تحديث — مسح كاش الـWebView مرة واحدة (من غير لمس localStorage اللي فيه الرمز السري) */
        try {
            android.content.SharedPreferences sp = getSharedPreferences("hatoomi_shell", MODE_PRIVATE);
            int seen = sp.getInt("seen_version", 0);
            int now = getPackageManager().getPackageInfo(getPackageName(), 0).versionCode;
            if (seen != now) {
                try { web.clearCache(true); } catch (Throwable ignored) {}
                try { web.clearHistory(); } catch (Throwable ignored) {}
                try { web.clearFormData(); } catch (Throwable ignored) {}
                try { deleteTree(new java.io.File(getApplicationInfo().dataDir + "/app_webview/Default/Cache")); } catch (Throwable ignored) {}
                sp.edit().putInt("seen_version", now).apply();
            }
        } catch (Throwable ignored) {}

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        /* 1.6.2 — بدون زووم في WebView: إغلاق supportZoom/builtInZoom + احترام meta viewport + textZoom 100 */
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(false);
        s.setTextZoom(100);
        web.setBackgroundColor(0xFF07130F);

        try {
            CookieManager cm = CookieManager.getInstance();
            cm.setAcceptCookie(true);
            cm.setAcceptThirdPartyCookies(web, true);
        } catch (Exception ignored) {}

        web.addJavascriptInterface(new NativeSaver(), "HatNativeSaver");
        web.addJavascriptInterface(new HatNative(), "HatNative");
        web.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimetype, long contentLength) {
                try {
                    if (url.startsWith("data:")) { saveDataUrl(url, mimetype); return; }
                    if (url.startsWith("blob:")) { saveBlobUrl(url, mimetype); return; }
                    String name = URLUtil.guessFileName(url, contentDisposition, mimetype);
                    DownloadManager.Request req = new DownloadManager.Request(Uri.parse(url));
                    req.addRequestHeader("User-Agent", userAgent);
                    if (mimetype != null && mimetype.length() > 0) req.setMimeType(mimetype);
                    req.setTitle(name);
                    req.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                    req.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, name);
                    DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
                    dm.enqueue(req);
                    toast("بدأ تنزيل: " + name);
                } catch (Exception e) {
                    toast("ما قدرنا ننزّل الملف");
                }
            }
        });

        scheduleBridgeInject();
    }

    @Override
    public void onResume() {
        super.onResume();
        scheduleBridgeInject();
    }

    private void scheduleBridgeInject() {
        injectTries = 0;
        mainH.postDelayed(new Runnable() {
            @Override
            public void run() {
                WebView w = (bridge != null) ? bridge.getWebView() : null;
                if (w == null) return;
                if (injectTries++ < 12) mainH.postDelayed(this, 700);
                injectBridge(w);
            }
        }, 600);
    }

    private void injectBridge(WebView w) {
        try {
            if (bridgeJs == null) bridgeJs = loadAsset("hatnative_bridge.js");
            if (bridgeJs == null || bridgeJs.length() == 0) return;
            w.evaluateJavascript(bridgeJs, null);
        } catch (Exception ignored) {}
    }

    private String loadAsset(String name) {
        try {
            InputStream is = getAssets().open(name);
            BufferedReader br = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = br.readLine()) != null) sb.append(line).append('\n');
            br.close();
            return sb.toString();
        } catch (Exception e) {
            return null;
        }
    }

    @Override
    public void onBackPressed() {
        WebView web = (bridge != null) ? bridge.getWebView() : null;
        if (web != null && web.canGoBack()) {
            web.goBack();
            return;
        }
        super.onBackPressed();
    }

    private void toast(final String msg) {
        try { Toast.makeText(this, msg, Toast.LENGTH_LONG).show(); } catch (Exception ignored) {}
    }

    /* ================= إرسال رسائل إلى JS ================= */
    private void emitJson(JSONObject o) {
        final WebView w = (bridge != null) ? bridge.getWebView() : null;
        if (w == null || o == null) return;
        String s = o.toString().replace("\u2028", "\\u2028").replace("\u2029", "\\u2029");
        final String js = "window.HatNativeCallback&&window.HatNativeCallback(" + s + ");";
        w.post(new Runnable() {
            @Override public void run() {
                try { w.evaluateJavascript(js, null); } catch (Exception ignored) {}
            }
        });
    }

    private void emitBiometric(String cb, boolean ok, String reason, int code) {
        try {
            JSONObject o = new JSONObject();
            o.put("type", "biometric");
            o.put("cb", cb == null ? "" : cb);
            o.put("ok", ok);
            o.put("reason", reason == null ? "" : reason);
            o.put("code", code);
            emitJson(o);
        } catch (Exception ignored) {}
    }

    private void emitSpeech(String cb, String event, String text, String error, ArrayList<String> alternatives) {
        try {
            JSONObject o = new JSONObject();
            o.put("type", "speech");
            o.put("cb", cb == null ? "" : cb);
            o.put("event", event);
            if (text != null) o.put("text", text);
            if (error != null) o.put("error", error);
            if (alternatives != null) {
                JSONArray a = new JSONArray();
                for (String x : alternatives) { if (x != null) a.put(x); }
                o.put("alternatives", a);
            }
            emitJson(o);
        } catch (Exception ignored) {}
    }

    /* ================= واجهة JS: window.HatNative ================= */
    public class HatNative {

        @JavascriptInterface
        public boolean isNative() { return true; }

        @JavascriptInterface
        public String platform() { return "android"; }

        @JavascriptInterface
        public String appVersion() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            } catch (Exception e) { return ""; }
        }

        @JavascriptInterface
        public boolean biometricAvailable() {
            return biometricStatus() == BiometricManager.BIOMETRIC_SUCCESS;
        }

        @JavascriptInterface
        public int biometricStatus() {
            try {
                int allowed = BiometricManager.Authenticators.BIOMETRIC_STRONG
                        | BiometricManager.Authenticators.BIOMETRIC_WEAK;
                return BiometricManager.from(MainActivity.this).canAuthenticate(allowed);
            } catch (Exception e) {
                return BiometricManager.BIOMETRIC_ERROR_UNSUPPORTED;
            }
        }

        @JavascriptInterface
        public void biometricPrompt(final String cb, final String title, final String subtitle, final String cancel) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    showBiometricPrompt(cb, title, subtitle, cancel);
                }
            });
        }

        @JavascriptInterface
        public boolean speechAvailable() {
            try { return SpeechRecognizer.isRecognitionAvailable(MainActivity.this); }
            catch (Exception e) { return false; }
        }

        @JavascriptInterface
        public void speechStart(final String cb, final String lang) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    startNativeSpeech(cb, lang);
                }
            });
        }

        @JavascriptInterface
        public void speechStop() {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    try { if (sr != null) sr.stopListening(); } catch (Exception ignored) {}
                }
            });
        }

        @JavascriptInterface
        public void speechAbort() {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    destroySpeech();
                }
            });
        }

        /* ---- Usage Access: إذن «استخدام التطبيقات» وقراءة إحصاءات الاستخدام ---- */

        @JavascriptInterface
        public boolean usageAccessGranted() {
            return checkUsageAccess();
        }

        @JavascriptInterface
        public void openUsageAccessSettings() {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    openUsageSettingsScreen();
                }
            });
        }

        @JavascriptInterface
        public String usageStatsJson(int days) {
            return buildUsageStatsJson(days);
        }
    }

    /* ================= Usage Access (إحصاءات استخدام التطبيقات) ================= */
    private boolean checkUsageAccess() {
        try {
            AppOpsManager aom = (AppOpsManager) getSystemService(Context.APP_OPS_SERVICE);
            if (aom == null) return false;
            int mode;
            if (Build.VERSION.SDK_INT >= 29) {
                mode = aom.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS,
                        android.os.Process.myUid(), getPackageName());
            } else {
                mode = aom.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS,
                        android.os.Process.myUid(), getPackageName());
            }
            if (mode == AppOpsManager.MODE_DEFAULT) {
                return checkCallingOrSelfPermission("android.permission.PACKAGE_USAGE_STATS")
                        == PackageManager.PERMISSION_GRANTED;
            }
            return mode == AppOpsManager.MODE_ALLOWED;
        } catch (Exception e) {
            return false;
        }
    }

    private void openUsageSettingsScreen() {
        try {
            Intent direct = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
            direct.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            direct.setData(Uri.parse("package:" + getPackageName()));
            try {
                startActivity(direct);
                return;
            } catch (Exception e1) {
                Intent general = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
                general.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(general);
            }
        } catch (Exception e) {
            toast("ما قدرنا نفتح إعدادات استخدام التطبيقات");
        }
    }

    private String appLabel(PackageManager pm, String pkg, Map<String, String> cache) {
        if (cache.containsKey(pkg)) return cache.get(pkg);
        String label = pkg;
        try {
            ApplicationInfo ai = pm.getApplicationInfo(pkg, 0);
            CharSequence cs = pm.getApplicationLabel(ai);
            if (cs != null && cs.length() > 0) label = cs.toString();
        } catch (Exception ignored) {}
        cache.put(pkg, label);
        return label;
    }

    private String buildUsageStatsJson(int days) {
        try {
            JSONObject root = new JSONObject();
            root.put("generatedAt", System.currentTimeMillis());
            if (!checkUsageAccess()) {
                root.put("granted", false);
                root.put("days", new JSONArray());
                root.put("apps", new JSONArray());
                return root.toString();
            }
            root.put("granted", true);

            int n = Math.max(1, Math.min(31, days));
            UsageStatsManager usm = (UsageStatsManager) getSystemService(Context.USAGE_STATS_SERVICE);
            PackageManager pm = getPackageManager();
            Map<String, String> labels = new HashMap<String, String>();
            Map<String, Long> aggMs = new HashMap<String, Long>();
            long now = System.currentTimeMillis();
            SimpleDateFormat fmt = new SimpleDateFormat("yyyy-MM-dd", Locale.US);

            JSONArray daysArr = new JSONArray();
            Calendar cal = Calendar.getInstance();
            cal.set(Calendar.HOUR_OF_DAY, 0);
            cal.set(Calendar.MINUTE, 0);
            cal.set(Calendar.SECOND, 0);
            cal.set(Calendar.MILLISECOND, 0);
            cal.add(Calendar.DAY_OF_YEAR, -(n - 1));

            for (int d = 0; d < n; d++) {
                long from = cal.getTimeInMillis();
                Calendar next = (Calendar) cal.clone();
                next.add(Calendar.DAY_OF_YEAR, 1);
                long to = Math.min(next.getTimeInMillis(), now);

                Map<String, Long> per = new HashMap<String, Long>();
                if (usm != null && to > from) {
                    try {
                        List<UsageStats> list = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, from, to);
                        if (list != null) {
                            for (int i = 0; i < list.size(); i++) {
                                UsageStats st = list.get(i);
                                if (st == null || st.getPackageName() == null) continue;
                                long t = st.getTotalTimeInForeground();
                                if (t <= 0) continue;
                                String pk = st.getPackageName();
                                Long old = per.get(pk);
                                // Bucket واحد لكل حزمة في اليوم: نأخذ الأكبر لا المجموع حتى لا يتكرر العدّ
                                if (old == null || t > old.longValue()) per.put(pk, t);
                            }
                        }
                    } catch (Exception ignored) {}
                }

                final Map<String, Long> perSort = per;
                List<String> keys = new ArrayList<String>(per.keySet());
                Collections.sort(keys, new Comparator<String>() {
                    @Override public int compare(String a, String b) {
                        long va = perSort.get(a) == null ? 0 : perSort.get(a).longValue();
                        long vb = perSort.get(b) == null ? 0 : perSort.get(b).longValue();
                        return va == vb ? a.compareTo(b) : (vb > va ? 1 : -1);
                    }
                });

                long total = 0L;
                for (int i = 0; i < keys.size(); i++) {
                    Long v = per.get(keys.get(i));
                    if (v != null) total += v.longValue();
                }
                JSONArray appsArr = new JSONArray();
                for (int i = 0; i < keys.size() && i < 30; i++) {
                    String pk = keys.get(i);
                    long ms = per.get(pk) == null ? 0 : per.get(pk).longValue();
                    JSONObject o = new JSONObject();
                    o.put("pkg", pk);
                    o.put("name", appLabel(pm, pk, labels));
                    o.put("ms", ms);
                    appsArr.put(o);
                    Long prev = aggMs.get(pk);
                    aggMs.put(pk, (prev == null ? 0L : prev.longValue()) + ms);
                }

                JSONObject dayObj = new JSONObject();
                dayObj.put("date", fmt.format(new Date(from)));
                dayObj.put("from", from);
                dayObj.put("to", to);
                dayObj.put("totalMs", total);
                dayObj.put("apps", appsArr);
                daysArr.put(dayObj);

                cal.add(Calendar.DAY_OF_YEAR, 1);
            }

            List<String> allKeys = new ArrayList<String>(aggMs.keySet());
            final Map<String, Long> aggSort = aggMs;
            Collections.sort(allKeys, new Comparator<String>() {
                @Override public int compare(String a, String b) {
                    long va = aggSort.get(a) == null ? 0 : aggSort.get(a).longValue();
                    long vb = aggSort.get(b) == null ? 0 : aggSort.get(b).longValue();
                    return va == vb ? a.compareTo(b) : (vb > va ? 1 : -1);
                }
            });
            JSONArray allApps = new JSONArray();
            long grand = 0L;
            for (int i = 0; i < allKeys.size() && i < 40; i++) {
                String pk = allKeys.get(i);
                long ms = aggMs.get(pk) == null ? 0 : aggMs.get(pk).longValue();
                grand += ms;
                JSONObject o = new JSONObject();
                o.put("pkg", pk);
                o.put("name", appLabel(pm, pk, labels));
                o.put("ms", ms);
                allApps.put(o);
            }
            root.put("days", daysArr);
            root.put("apps", allApps);
            root.put("totalMs", grand);
            return root.toString();
        } catch (Exception e) {
            try {
                JSONObject root = new JSONObject();
                root.put("granted", checkUsageAccess());
                root.put("days", new JSONArray());
                root.put("apps", new JSONArray());
                root.put("error", String.valueOf(e.getMessage()));
                return root.toString();
            } catch (Exception e2) {
                return "{\"granted\":false,\"days\":[],\"apps\":[]}";
            }
        }
    }

    /* ================= البصمة ================= */
    private void showBiometricPrompt(final String cb, String title, String subtitle, String cancel) {
        try {
            if (isFinishing() || isDestroyed()) {
                emitBiometric(cb, false, "unavailable", -1);
                return;
            }
            String t = (title != null && title.length() > 0) ? title : "حتومي";
            String sub = (subtitle != null && subtitle.length() > 0) ? subtitle : "تأكيد البصمة";
            String neg = (cancel != null && cancel.length() > 0) ? cancel : "إلغاء";

            BiometricPrompt.AuthenticationCallback cbObj = new BiometricPrompt.AuthenticationCallback() {
                @Override
                public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
                    emitBiometric(cb, true, "ok", 0);
                }

                @Override
                public void onAuthenticationError(int errorCode, @NonNull CharSequence errString) {
                    emitBiometric(cb, false, bioReason(errorCode), errorCode);
                }

                @Override
                public void onAuthenticationFailed() {
                    // المحاولة فشلت لكن النافذة تظل مفتوحة — النظام يتولّى إعادة المحاولة
                }
            };

            BiometricPrompt bp = new BiometricPrompt(
                    MainActivity.this,
                    ContextCompat.getMainExecutor(MainActivity.this),
                    cbObj
            );

            BiometricPrompt.PromptInfo info = new BiometricPrompt.PromptInfo.Builder()
                    .setTitle(t)
                    .setSubtitle(sub)
                    .setNegativeButtonText(neg)
                    .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG
                            | BiometricManager.Authenticators.BIOMETRIC_WEAK)
                    .setConfirmationRequired(false)
                    .build();
            bp.authenticate(info);
        } catch (Exception e) {
            emitBiometric(cb, false, "error", -1);
        }
    }

    private String bioReason(int code) {
        if (code == BiometricPrompt.ERROR_NEGATIVE_BUTTON
                || code == BiometricPrompt.ERROR_USER_CANCELED
                || code == BiometricPrompt.ERROR_CANCELED) return "canceled";
        if (code == 3) return "timeout"; // ERROR_TIMEOUT
        if (code == BiometricPrompt.ERROR_LOCKOUT) return "lockout";
        if (code == BiometricPrompt.ERROR_LOCKOUT_PERMANENT) return "lockout_permanent";
        if (code == BiometricPrompt.ERROR_NO_BIOMETRICS) return "none_enrolled";
        if (code == BiometricPrompt.ERROR_HW_NOT_PRESENT
                || code == BiometricPrompt.ERROR_HW_UNAVAILABLE
                || code == 2) return "unavailable"; // ERROR_UNAVAILABLE (ثابت مخفي في biometric 1.1.0)
        return "error";
    }

    /* ================= التعرّف الصوتي ================= */
    private void destroySpeech() {
        try {
            if (sr != null) {
                try { sr.cancel(); } catch (Exception ignored) {}
                try { sr.destroy(); } catch (Exception ignored) {}
            }
        } catch (Exception ignored) {}
        sr = null;
        srCb = null;
    }

    private void startNativeSpeech(final String cb, String lang) {
        destroySpeech();
        final String useLang = (lang == null || lang.length() == 0) ? "ar-SA" : lang;

        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
                != PackageManager.PERMISSION_GRANTED) {
            pendingSpeechCb = cb;
            pendingSpeechLang = useLang;
            try {
                ActivityCompat.requestPermissions(MainActivity.this,
                        new String[]{Manifest.permission.RECORD_AUDIO}, REQ_AUDIO);
            } catch (Exception e) {
                pendingSpeechCb = null;
                emitSpeech(cb, "error", null, "not-allowed", null);
                emitSpeech(cb, "end", null, null, null);
            }
            return;
        }

        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            emitSpeech(cb, "error", null, "service-not-allowed", null);
            emitSpeech(cb, "end", null, null, null);
            return;
        }

        try {
            sr = SpeechRecognizer.createSpeechRecognizer(this);
            srCb = cb;
            sr.setRecognitionListener(new RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle params) {
                    emitSpeech(cb, "start", null, null, null);
                }
                @Override public void onBeginningOfSpeech() {}
                @Override public void onRmsChanged(float rmsdB) {}
                @Override public void onBufferReceived(byte[] buffer) {}
                @Override public void onEndOfSpeech() {}
                @Override public void onEvent(int eventType, Bundle params) {}

                @Override public void onPartialResults(Bundle partialResults) {
                    try {
                        ArrayList<String> list = partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                        if (list != null && list.size() > 0 && list.get(0) != null && list.get(0).length() > 0) {
                            emitSpeech(cb, "partial", list.get(0), null, list);
                        }
                    } catch (Exception ignored) {}
                }

                @Override public void onResults(Bundle results) {
                    try {
                        ArrayList<String> list = results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                        String best = (list != null && list.size() > 0 && list.get(0) != null) ? list.get(0) : "";
                        emitSpeech(cb, "result", best, null, list);
                    } catch (Exception ignored) {
                        emitSpeech(cb, "result", "", null, null);
                    }
                    emitSpeech(cb, "end", null, null, null);
                    if (cb.equals(srCb)) destroySpeech();
                }

                @Override public void onError(int error) {
                    emitSpeech(cb, "error", null, speechErrName(error), null);
                    emitSpeech(cb, "end", null, null, null);
                    if (cb.equals(srCb)) destroySpeech();
                }
            });

            Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, useLang);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, useLang);
            intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
            intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
            intent.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());
            intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 1400L);
            intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 1400L);
            intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, 700L);
            sr.startListening(intent);
        } catch (Exception e) {
            destroySpeech();
            emitSpeech(cb, "error", null, "audio-capture", null);
            emitSpeech(cb, "end", null, null, null);
        }
    }

    private String speechErrName(int code) {
        switch (code) {
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS: return "not-allowed";
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
            case SpeechRecognizer.ERROR_NETWORK:
            case SpeechRecognizer.ERROR_SERVER: return "network";
            case SpeechRecognizer.ERROR_NO_MATCH:
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT: return "no-speech";
            case SpeechRecognizer.ERROR_AUDIO: return "audio-capture";
            case SpeechRecognizer.ERROR_CLIENT: return "aborted";
            case SpeechRecognizer.ERROR_RECOGNIZER_BUSY: return "busy";
            case 11: return "network"; // ERROR_SERVER_DISCONNECTED
            case 12: return "language-not-supported"; // ERROR_LANGUAGE_NOT_SUPPORTED
            case 13: return "language-not-supported"; // ERROR_LANGUAGE_UNAVAILABLE
            default: return "unknown";
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_AUDIO) {
            final String cb = pendingSpeechCb;
            final String lang = pendingSpeechLang;
            pendingSpeechCb = null;
            if (cb != null) {
                boolean granted = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
                if (granted) {
                    runOnUiThread(new Runnable() {
                        @Override public void run() { startNativeSpeech(cb, lang); }
                    });
                } else {
                    emitSpeech(cb, "error", null, "not-allowed", null);
                    emitSpeech(cb, "end", null, null, null);
                }
            }
        }
    }

    /* ================= حفظ الملفات (كما في ٠.٩.٢٤) ================= */
    private static String jsQuote(String v) {
        if (v == null) return "\"\"";
        return "\"" + v.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "\\r") + "\"";
    }

    private void saveBlobUrl(String url, String mime) {
        WebView web = (bridge != null) ? bridge.getWebView() : null;
        if (web == null) return;
        String js = "(async()=>{try{const r=await fetch(" + jsQuote(url) + ");const b=await r.blob();const fr=new FileReader();"
                + "fr.onload=()=>{try{window.HatNativeSaver&&HatNativeSaver.saveDataUrl(fr.result," + jsQuote(mime) + ");}catch(e){}};"
                + "fr.readAsDataURL(b);}catch(e){}})()";
        web.evaluateJavascript(js, null);
    }

    private void saveDataUrl(String dataUrl, String mime) {
        try {
            if (dataUrl == null) return;
            int idx = dataUrl.indexOf(',');
            if (idx < 0) { toast("تعذّر تنزيل الملف"); return; }
            String head = dataUrl.substring(0, idx);
            String body = dataUrl.substring(idx + 1);
            if (mime == null || mime.length() == 0) {
                int c = head.indexOf(':');
                int sc = head.indexOf(';');
                if (c >= 0 && sc > c) mime = head.substring(c + 1, sc);
            }
            byte[] bytes = head.contains("base64") ? Base64.decode(body, Base64.DEFAULT) : body.getBytes("UTF-8");
            saveBytes(guessName(mime), mime, bytes);
        } catch (Exception e) {
            toast("ما قدرنا نحفظ الملف");
        }
    }

    private String guessName(String mime) {
        String ext = "bin";
        if (mime != null) {
            if (mime.contains("json")) ext = "json";
            else if (mime.contains("csv")) ext = "csv";
            else if (mime.contains("text")) ext = "txt";
            else if (mime.contains("zip")) ext = "zip";
            else if (mime.contains("pdf")) ext = "pdf";
            else if (mime.contains("png")) ext = "png";
            else if (mime.contains("jpeg") || mime.contains("jpg")) ext = "jpg";
        }
        return "hatoomi-" + System.currentTimeMillis() + "." + ext;
    }

    private void saveBytes(String filename, String mime, byte[] bytes) {
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues cv = new ContentValues();
                cv.put(MediaStore.Downloads.DISPLAY_NAME, filename);
                cv.put(MediaStore.Downloads.MIME_TYPE, (mime == null || mime.length() == 0) ? "application/octet-stream" : mime);
                cv.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                if (uri == null) throw new Exception("no uri");
                OutputStream os = getContentResolver().openOutputStream(uri);
                if (os == null) throw new Exception("no stream");
                os.write(bytes);
                os.flush();
                os.close();
            } else {
                File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                if (!dir.exists()) dir.mkdirs();
                File f = new File(dir, filename);
                FileOutputStream fos = new FileOutputStream(f);
                fos.write(bytes);
                fos.flush();
                fos.close();
            }
            toast("اتحفظ في التنزيلات: " + filename);
        } catch (Exception e) {
            toast("ما قدرنا نحفظ الملف");
        }
    }

    public class NativeSaver {
        @JavascriptInterface
        public void saveDataUrl(final String dataUrl, final String mime) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    MainActivity.this.saveDataUrl(dataUrl, mime);
                }
            });
        }
    }

    /* حذف شجرة ملفات (كاش الـWebView فقط) */
    private static void deleteTree(java.io.File f) {
        try {
            if (f == null || !f.exists()) return;
            java.io.File[] kids = f.listFiles();
            if (kids != null) for (java.io.File k : kids) deleteTree(k);
            //noinspection ResultOfMethodCallIgnored
            f.delete();
        } catch (Throwable ignored) {}
    }
}
