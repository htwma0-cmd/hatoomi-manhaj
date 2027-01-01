#!/usr/bin/env python3
"""Point the generated Android project at com.hatoomi.app2 and sign the release build."""
import os, re, sys, glob

APP_ID = "com.hatoomi.app2"
root = sys.argv[1] if len(sys.argv) > 1 else "android"
app = os.path.join(root, "app")

cands = glob.glob(os.path.join(app, "build.gradle.kts")) or glob.glob(os.path.join(app, "build.gradle"))
if not cands:
    sys.exit("no app build.gradle found")
bf = cands[0]
src = open(bf, encoding="utf-8").read()
kts = bf.endswith(".kts")

if kts:
    src = re.sub(r'namespace\s*=\s*"[^"]*"', f'namespace = "{APP_ID}"', src)
    src = re.sub(r'applicationId\s*=\s*"[^"]*"', f'applicationId = "{APP_ID}"', src)
else:
    src = re.sub(r'namespace\s+["\'][^"\']*["\']', f'namespace "{APP_ID}"', src)
    src = re.sub(r'applicationId\s+["\'][^"\']*["\']', f'applicationId "{APP_ID}"', src)

signing = '''
// ---- Hatoomi release signing (added by tools/patch_android.py) ----
android {
    signingConfigs {
        create("hatoomiRelease") {
            storeFile = file(System.getenv("HATOOMI_KEYSTORE") ?: "hatoomi-release.keystore")
            storePassword = System.getenv("HATOOMI_STORE_PASS")
            keyAlias = System.getenv("HATOOMI_KEY_ALIAS")
            keyPassword = System.getenv("HATOOMI_KEY_PASS")
        }
    }
    buildTypes {
        getByName("release") {
            signingConfig = signingConfigs.getByName("hatoomiRelease")
        }
    }
}
''' if kts else '''
// ---- Hatoomi release signing (added by tools/patch_android.py) ----
android {
    signingConfigs {
        hatoomiRelease {
            storeFile file(System.getenv("HATOOMI_KEYSTORE") ?: "hatoomi-release.keystore")
            storePassword System.getenv("HATOOMI_STORE_PASS")
            keyAlias System.getenv("HATOOMI_KEY_ALIAS")
            keyPassword System.getenv("HATOOMI_KEY_PASS")
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.hatoomiRelease
        }
    }
}
'''
src = src + signing
open(bf, "w", encoding="utf-8").write(src)

# INTERNET permission in the main manifest
man = os.path.join(app, "src", "main", "AndroidManifest.xml")
m = open(man, encoding="utf-8").read()
if "android.permission.INTERNET" not in m:
    m = m.replace("<application", '<uses-permission android:name="android.permission.INTERNET"/>\n    <application', 1)
    open(man, "w", encoding="utf-8").write(m)

print("applicationId:", APP_ID, "file:", bf)
print("gradle kts:", kts)
