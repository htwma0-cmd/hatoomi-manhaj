#!/usr/bin/env python3
"""1.6.2 — قفل زووم WebView في تطبيق أندرويد حتومي (MainActivity.java + capacitor.config.json).
idempotent: يعيد التشغيل بلا تكرار."""
import json

p = 'capacitor/native/MainActivity.java'
s = open(p, encoding='utf-8').read()
if 'setSupportZoom(false)' in s:
    print('java already patched')
else:
    old = '''        s.setAllowContentAccess(false);
        web.setBackgroundColor(0xFF07130F);
'''
    new = '''        s.setAllowContentAccess(false);
        /* 1.6.2 — بدون زووم في WebView: إغلاق supportZoom/builtInZoom + احترام meta viewport + textZoom 100 */
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(false);
        s.setTextZoom(100);
        web.setBackgroundColor(0xFF07130F);
'''
    assert s.count(old) == 1, 'java anchor not found'
    open(p, 'w', encoding='utf-8').write(s.replace(old, new, 1))
    print('java patched')

p = 'capacitor/capacitor.config.json'
cfg = json.load(open(p, encoding='utf-8'))
cfg.setdefault('android', {})['zoomEnabled'] = False
open(p, 'w', encoding='utf-8').write(json.dumps(cfg, ensure_ascii=False, indent=2) + '\n')
print('config patched')
