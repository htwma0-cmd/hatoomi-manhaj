#!/bin/sh
# تحقّق سريع من حزمة موجة ١ — شغّله في مجلد النسخة اللي فيها index.html و sw.js
set -e
ok=0; bad=0
chk(){ if grep -q "$2" "$1"; then echo "OK   $1 :: $3"; ok=$((ok+1)); else echo "FAIL $1 :: $3"; bad=$((bad+1)); fi; }
chk index.html "function uiEsc(s){ return String(s == null" "uiEsc محلية في وحدة الأوفلاين"
chk index.html "var pinOn=function()" "حارس شاشة القفل للشريط"
chk index.html "if(typeof window.__hatSwUpdSync === 'function') window.__hatSwUpdSync()" "إعادة تقييم الشريط بعد الرسم"
chk index.html "version: '1.6.9.115'" "رقم البناء 1.6.9.115"
chk sw.js "if-none-match" "طلب المستند بشرط ETag"
chk sw.js "res.status === 304" "معالجة 304"
chk index.html "function dlApply()" "الرابط المباشر يحكم المسار"
echo "---- $ok OK · $bad FAIL"
[ "$bad" = "0" ]
