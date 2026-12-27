#!/usr/bin/env node
// تحقق سريع قبل النشر: هل توجد بوابة ناجحة مطابقة تماماً لملف index.html الحالي (نفس sha256 ونفس الإصدار)؟
// الاستخدام: node tools/check-gate.mjs [--target <dir>]   → كود 0 يعني يُسمح بالنشر.
import fs from 'node:fs';
import path from 'node:path';
import { HARNESS_DIR, resolveTarget, sha256 } from './harness/util.mjs';

export function checkGate(argv = process.argv.slice(2)) {
  const ti = argv.indexOf('--target');
  const target = resolveTarget(ti >= 0 ? argv[ti + 1] : undefined);
  const gateFile = path.join(HARNESS_DIR, 'harness', 'gate.json');
  if (!fs.existsSync(gateFile)) {
    console.error('⛔ لا توجد بوابة مسجّلة — شغّل `npm run gate` أولاً.');
    return 1;
  }
  let gate;
  try { gate = JSON.parse(fs.readFileSync(gateFile, 'utf8')); }
  catch (e) { console.error('⛔ ملف البوابة غير صالح — أعد تشغيل `npm run gate`.'); return 1; }
  const curSha = sha256(fs.readFileSync(target.indexFile));
  if (!gate.pass) {
    console.error(`⛔ آخر بوابة فاشلة (${gate.summary ? gate.summary.failed : '?'} فحص) — أصلح ثم أعد \`npm run gate\`.`);
    return 1;
  }
  if (gate.target && gate.target.version !== target.version) {
    console.error(`⛔ البوابة المسجّلة لإصدار ${gate.target.version} والهدف الحالي ${target.version} — أعد \`npm run gate\`.`);
    return 1;
  }
  if (gate.sha256 !== curSha) {
    console.error(`⛔ index.html تغيّر بعد آخر فحص (${curSha.slice(0, 12)}… ≠ ${gate.sha256.slice(0, 12)}…) — أعد \`npm run gate\`.`);
    return 1;
  }
  console.log(`✅ البوابة مطابقة: ${target.version} · sha256 ${curSha.slice(0, 16)}… — النشر مسموح.`);
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exit(checkGate());
}
