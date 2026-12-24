#!/usr/bin/env python3
"""Inject hatnative_bridge.js into a Hatoomi index.html (idempotent).

Usage: inject_bridge.py <index.html> <hatnative_bridge.js>
The bridge script exposes window.HatNativeBridge and only activates when
window.HatNative exists (inside the Capacitor Android app).
"""
import sys

if len(sys.argv) < 3:
    print("usage: inject_bridge.py <index.html> <hatnative_bridge.js>")
    sys.exit(2)

html_path = sys.argv[1]
bridge_path = sys.argv[2]

html = open(html_path, encoding="utf-8").read()
bridge = open(bridge_path, encoding="utf-8").read()

if 'id="hatnative-bridge"' in html:
    print("already injected")
    sys.exit(0)
if "</script" in bridge.lower():
    raise SystemExit("bridge contains </script>")

marker = '<div id="app"></div>'
if html.count(marker) != 1:
    raise SystemExit("marker <div id=\"app\"></div> not found exactly once")

tag = '\n<script id="hatnative-bridge">\n' + bridge + '\n</script>'
html = html.replace(marker, marker + tag, 1)
open(html_path, "w", encoding="utf-8").write(html)
print("injected", len(bridge), "chars")
