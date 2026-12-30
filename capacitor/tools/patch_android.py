#!/usr/bin/env python3
"""Patch the generated Capacitor Android project for Hatoomi.

Usage: patch_android.py <android_dir> <icon_png> <version_name> <version_code>
"""
import glob
import os
import re
import sys

from PIL import Image, ImageDraw

ANDROID = sys.argv[1]
ICON = sys.argv[2]
VERSION_NAME = sys.argv[3] if len(sys.argv) > 3 else "0.9.24"
VERSION_CODE = sys.argv[4] if len(sys.argv) > 4 else "924"

APP = os.path.join(ANDROID, "app")
SRC = os.path.join(APP, "src", "main")
RES = os.path.join(SRC, "res")

# ---------- 1) Launcher icons (legacy + round + adaptive foreground) ----------
src = Image.open(ICON).convert("RGBA")
DENSITIES = {"mdpi": 1, "hdpi": 1.5, "xhdpi": 2, "xxhdpi": 3, "xxxhdpi": 4}
for d, scale in DENSITIES.items():
    folder = os.path.join(RES, "mipmap-" + d)
    os.makedirs(folder, exist_ok=True)
    s = int(48 * scale)
    src.resize((s, s), Image.LANCZOS).save(os.path.join(folder, "ic_launcher.png"))

    r = src.resize((s, s), Image.LANCZOS)
    mask = Image.new("L", (s, s), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, s - 1, s - 1), fill=255)
    rr = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    rr.paste(r, (0, 0), mask)
    rr.save(os.path.join(folder, "ic_launcher_round.png"))

    c = int(108 * scale)
    ic = int(round(c * 0.77))  # v11 maskable geometry: design fits the 66dp safe zone
    # Opaque #3559D8 canvas: seamless with the adaptive background color (v11 maskable)
    fg = Image.new("RGBA", (c, c), (53, 89, 216, 255))
    small = src.resize((ic, ic), Image.LANCZOS)
    fg.paste(small, ((c - ic) // 2, (c - ic) // 2), small)
    fg.save(os.path.join(folder, "ic_launcher_foreground.png"))

anydpi = os.path.join(RES, "mipmap-anydpi-v26")
os.makedirs(anydpi, exist_ok=True)
ADAPTIVE = """<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
"""
for nm in ("ic_launcher.xml", "ic_launcher_round.xml"):
    with open(os.path.join(anydpi, nm), "w", encoding="utf-8") as f:
        f.write(ADAPTIVE)

# ---------- 2) Colors / background / strings ----------
values = os.path.join(RES, "values")
os.makedirs(values, exist_ok=True)
with open(os.path.join(values, "ic_launcher_background.xml"), "w", encoding="utf-8") as f:
    f.write('<?xml version="1.0" encoding="utf-8"?>\n'
            '<resources><color name="ic_launcher_background">#3559D8</color></resources>\n')
with open(os.path.join(values, "colors.xml"), "w", encoding="utf-8") as f:
    f.write('<?xml version="1.0" encoding="utf-8"?>\n'
            '<resources>\n'
            '    <color name="colorPrimary">#3559D8</color>\n'
            '    <color name="colorPrimaryDark">#2A47B0</color>\n'
            '    <color name="colorAccent">#C7E85A</color>\n'
            '    <color name="splash_bg">#3559D8</color>\n'
            '</resources>\n')
with open(os.path.join(values, "strings.xml"), "w", encoding="utf-8") as f:
    f.write('<?xml version="1.0" encoding="utf-8"?>\n'
            '<resources>\n'
            '    <string name="app_name">حتومي</string>\n'
            '    <string name="title_activity_main">حتومي</string>\n'
            '    <string name="package_name">app.htwma0.hatoomi</string>\n'
            '    <string name="custom_url_scheme">app.htwma0.hatoomi</string>\n'
            '</resources>\n')

# ---------- 3) Splash: app-color background + centered icon ----------
for p in glob.glob(os.path.join(RES, "drawable*", "*splash*")):
    os.remove(p)
drawable = os.path.join(RES, "drawable")
os.makedirs(drawable, exist_ok=True)
with open(os.path.join(drawable, "splash.xml"), "w", encoding="utf-8") as f:
    f.write('<?xml version="1.0" encoding="utf-8"?>\n'
            '<layer-list xmlns:android="http://schemas.android.com/apk/res/android">\n'
            '    <item android:drawable="@color/splash_bg"/>\n'
            '    <item>\n'
            '        <bitmap android:gravity="center" android:src="@mipmap/ic_launcher"/>\n'
            '    </item>\n'
            '</layer-list>\n')

# ---------- 4) Styles (dark bars, dark splash) ----------
STYLES = """<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme" parent="Theme.AppCompat.Light.NoActionBar">
        <item name="colorPrimary">@color/colorPrimary</item>
        <item name="colorPrimaryDark">@color/colorPrimaryDark</item>
        <item name="colorAccent">@color/colorAccent</item>
        <item name="android:statusBarColor">@color/colorPrimary</item>
        <item name="android:navigationBarColor">@color/splash_bg</item>
        <item name="android:windowBackground">@color/splash_bg</item>
        <item name="android:windowLightStatusBar">false</item>
    </style>

    <style name="AppTheme.NoActionBar" parent="AppTheme">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
        <item name="android:background">@null</item>
        <item name="android:statusBarColor">@color/colorPrimary</item>
        <item name="android:navigationBarColor">@color/splash_bg</item>
    </style>

    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:background">@drawable/splash</item>
        <item name="windowSplashScreenBackground">@color/splash_bg</item>
        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>
    </style>
</resources>
"""
with open(os.path.join(values, "styles.xml"), "w", encoding="utf-8") as f:
    f.write(STYLES)

# ---------- 5) AndroidManifest: permissions + fullscreen-ish attrs ----------
manifest_path = os.path.join(SRC, "AndroidManifest.xml")
with open(manifest_path, "r", encoding="utf-8") as f:
    man = f.read()

extra_perms = (
    '\n    <uses-permission android:name="android.permission.RECORD_AUDIO" />'
    '\n    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />'
    '\n    <uses-permission android:name="android.permission.VIBRATE" />'
    '\n    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="28" />'
)
if "RECORD_AUDIO" not in man:
    man = man.replace("</manifest>", extra_perms + "\n</manifest>", 1)

# الكشف عن خدمة التعرّف الصوتي في أندرويد 11+ (SpeechRecognizer الأصلي)
if "android.permission.VIBRATE" not in man:
    man = man.replace("</manifest>", '\n    <uses-permission android:name="android.permission.VIBRATE" />\n</manifest>', 1)

# Usage Access: إذن إحصاءات استخدام التطبيقات (يُمنح يدوياً من إعدادات النظام)
if "PACKAGE_USAGE_STATS" not in man:
    man = man.replace("</manifest>", '\n    <uses-permission android:name="android.permission.PACKAGE_USAGE_STATS" />\n</manifest>', 1)

# الإنترنت مضمون في مانيفست Capacitor، ونؤكده هنا احتياطياً
if "android.permission.INTERNET" not in man:
    man = man.replace("</manifest>", '\n    <uses-permission android:name="android.permission.INTERNET" />\n</manifest>', 1)

if "android.speech.RecognitionService" not in man:
    QUERIES = ('\n    <queries>\n'
               '        <intent>\n'
               '            <action android:name="android.speech.RecognitionService" />\n'
               '        </intent>\n'
               '    </queries>')
    man = man.replace("<application", QUERIES + "\n\n    <application", 1)

if "usesCleartextTraffic" not in man:
    man = man.replace(
        "<application",
        '<application\n        android:usesCleartextTraffic="false"\n        android:hardwareAccelerated="true"',
        1,
    )

if "windowSoftInputMode" not in man:
    man = man.replace(
        'android:exported="true">',
        'android:exported="true"\n            android:windowSoftInputMode="adjustResize"\n            android:screenOrientation="portrait">',
        1,
    )

with open(manifest_path, "w", encoding="utf-8") as f:
    f.write(man)

# ---------- 6) app/build.gradle: version + signing ----------
gradle_path = os.path.join(APP, "build.gradle")
with open(gradle_path, "r", encoding="utf-8") as f:
    g = f.read()

g = re.sub(r"versionCode\s+\d+", "versionCode " + VERSION_CODE, g, count=1)
g = re.sub(r'versionName\s+"[^"]*"', 'versionName "' + VERSION_NAME + '"', g, count=1)

SIGNING = """

// --- Hatoomi release signing patch ---
android {
    lint {
        checkReleaseBuilds false
        abortOnError false
    }
    signingConfigs {
        release {
            storeFile file("hatoomi-release.keystore")
            storePassword System.getenv("HATOOMI_STORE_PASS")
            keyAlias System.getenv("HATOOMI_KEY_ALIAS") ?: "hatoomi"
            keyPassword System.getenv("HATOOMI_KEY_PASS")
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
        }
    }
}
"""
if "Hatoomi release signing patch" not in g:
    g += SIGNING

# ---------- 7) androidx.biometric for native fingerprint prompt ----------
if "androidx.biometric:biometric" not in g:
    dep = '    implementation "androidx.biometric:biometric:1.1.0"\n'
    if re.search(r"^dependencies\s*\{\s*$", g, flags=re.M):
        g = re.sub(r"(^dependencies\s*\{\s*\n)", r"\1" + dep, g, count=1, flags=re.M)
    else:
        g += "\ndependencies {\n" + dep + "}\n"
with open(gradle_path, "w", encoding="utf-8") as f:
    f.write(g)

print("patched:", ANDROID, VERSION_NAME, VERSION_CODE)
