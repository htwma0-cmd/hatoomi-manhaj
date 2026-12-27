#!/usr/bin/env node
// بوابة النشر: تشغّل الحزمة كاملة، تكتب harness/gate.json، وتخرج بكود 1 عند أي فشل (فتُمنع إعادة النشر).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runHarness, printReport } from './harness/index.mjs';
import { HARNESS_DIR, resolveTarget, sha256 } from './harness/util.mjs';

export function runGate(argv = process.argv.slice(2)) {
  const ti = argv.indexOf('--target');
  const targetArg = ti >= 0 ? argv[ti + 1] : undefined;
  const quiet = argv.includes('--quiet');
  const strictFlag = argv.includes('--strict');
  const { report } = runHarness({ target: targetArg, strict: strictFlag });
  if (!quiet) printReport(report, { quietLines: argv.includes('--quiet-lines') });
  const pass = report.summary.failed === 0;
  const gateFile = path.join(HARNESS_DIR, 'harness', 'gate.json');
  fs.mkdirSync(path.dirname(gateFile), { recursive: true });
  const gate = {
    pass,
    at: report.at,
    target: report.target,
    sha256: report.target.sha256,
    summary: report.summary,
    blocker: pass ? null : report.checks.filter(c => c.status === 'fail').map(c => ({ id: c.id, failures: c.failures.length, sample: c.failures.slice(0, 3).map(f => f.detail) })),
  };
  fs.writeFileSync(gateFile, JSON.stringify(gate, null, 2));
  if (!pass) {
    console.error(`\n⛔ بوابة النشر مغلقة: ${report.summary.failed} فحص فاشل (${report.summary.openFailures} إخفاق مفتوح). لا تنشر قبل الإصلاح.`);
    return 1;
  }
  console.log(`\n✅ بوابة النشر مفتوحة: ${report.target.version} · sha256 ${report.target.sha256.slice(0, 16)}… · ${report.at}`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(runGate());
}
