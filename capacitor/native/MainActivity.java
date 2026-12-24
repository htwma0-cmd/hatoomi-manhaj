package app.htwma0.hatoomi;

import android.app.DownloadManager;
import android.content.ContentValues;
import android.content.Context;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.URLUtil;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.Toast;

import com.getcapacitor.BridgeActivity;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WebView web = (bridge != null) ? bridge.getWebView() : null;
        if (web == null) return;

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setBackgroundColor(0xFF07130F);

        try {
            CookieManager cm = CookieManager.getInstance();
            cm.setAcceptCookie(true);
            cm.setAcceptThirdPartyCookies(web, true);
        } catch (Exception ignored) {}

        web.addJavascriptInterface(new NativeSaver(), "HatNativeSaver");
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
}
