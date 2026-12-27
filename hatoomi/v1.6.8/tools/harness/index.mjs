#!/usr/bin/env node
// حزمة الفحص الثابت الدائمة لتطبيق حتومي — Node بلا تبعيات خارجية وبلا متصفح.
// الاستخدام: node tools/harness/index.mjs [--target <dir|index.html>] [--strict] [--quiet] [--only=check1,check2]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  resolveTarget, findWorker, extractBlocks, extractStyleCss, sha256, HARNESS_DIR, log,
  appScriptIndex,
} from './util.mjs';
import { parseCss } from './css.mjs';
import { loadApp, runScreens } from './dom.mjs';
import { syntaxCheck, inlineHandlersCheck, duplicateNamesCheck, unusedFunctionsCheck } from './checks/js.mjs';
import { deadClassesCheck, cssConflictsCheck, contrastCheck, fontSizesCheck, touchTargetsCheck } from './checks/css.mjs';
import { duplicateIdsCheck, linksAndImagesCheck, screensCheck } from './checks/html.mjs';
import {
  manhajCheck, appDataCheck, ytLinksCheck, workerVersionCheck, pwaAssetsCheck, storageKeysCheck, idsReferencedCheck,
} from './checks/data.mjs';

const args = process.argv.slice(2);
const getArg = (name) => {
  const i = args.indexOf('--' + name);
  if (i < 0) return undefined;
  const v = args[i + 1];
  return v && !v.startsWith('--') ? v : true;
};
const hasArg = (name) => args.includes('--' + name);
const quiet = hasArg('quiet');
const strict = hasArg('strict');
const noSnapWrite = hasArg('no-snapshots-write');
const only = (getArg('only') && String(getArg('only')) !== 'true') ? String(getArg('only')).split(',') : null;
const outReport = getArg('report') || path.join(HARNESS_DIR, 'harness', 'report.json');
const outSnapDir = getArg('snapshots-dir') || path.join(HARNESS_DIR, 'harness', 'snapshots');
const baselinePath = path.join(HARNESS_DIR, 'tools', 'harness', 'baseline.json');

export function runHarness(opts = {}) {
  const target = resolveTarget(opts.target || getArg('target'));
  const html = fs.readFileSync(target.indexFile, 'utf8');
  const cssText = extractStyleCss(html, target.dir);
  const parsedCss = parseCss(cssText);
  const scriptBlocks = extractBlocks(html, 'script').filter(b => !/\bsrc\s*=/.test(b.attrs) && !/type\s*=\s*["'](?!text\/javascript|module)/i.test(b.attrs));
  const blocks = scriptBlocks.map(b => b.body);
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  const bodyMarkup = (bodyMatch ? bodyMatch[1] : html)
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '');

  const loaded = loadApp(target);
  if (loaded.evalError) {
    // ما زلنا نكمل الفحوص الساكنة على النص
  }
  const api = loaded.api;
  const screens = api ? runScreens(api) : [];
  const workerFile = findWorker(target.dir);

  const ctx = {
    target, html, cssText, parsedCss, blocks, script: blocks[appScriptIndex(blocks)] || '',
    bodyMarkup, api, screens, workerFile, evalError: loaded.evalError,
  };
  try { loaded.env && loaded.env.dispose(); } catch (e) {}

  const results = [];
  const push = (r) => results.push(r);
  push(syntaxCheck(ctx));
  push(inlineHandlersCheck(ctx));
  push(duplicateNamesCheck(ctx));
  push(unusedFunctionsCheck(ctx));
  push(deadClassesCheck(ctx, parsedCss));
  push(cssConflictsCheck(parsedCss));
  push(contrastCheck(parsedCss));
  push(fontSizesCheck(ctx, parsedCss));
  push(touchTargetsCheck(ctx, parsedCss));
  const scrRes = screensCheck(ctx, screens);
  if (screens.length < 48) scrRes.failures.push({ key: 'count', detail: `عدد الشاشات المحاكاة ${screens.length} < 48` });
  push(scrRes);
  push(duplicateIdsCheck(ctx));
  push(linksAndImagesCheck(ctx));
  push(manhajCheck(ctx));
  push(appDataCheck(ctx));
  push(ytLinksCheck(ctx));
  push(workerVersionCheck(ctx));
  push(pwaAssetsCheck(ctx));
  push(storageKeysCheck(ctx));
  push(idsReferencedCheck(ctx));

  // البيسلاين: أخطاء معروفة مسجّلة بمفتاحها فقط لا تخفّض النتيجة في الوضع الصارم
  const effectiveStrict = opts.strict !== undefined ? opts.strict : strict;
  let baseline = {};
  if (!effectiveStrict) {
    try { baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8')); } catch (e) { baseline = {}; }
  }
  const byTarget = baseline.byTarget || {};
  const baseMap = byTarget[target.version] || baseline.default || {};
  if (only) {
    for (let i = results.length - 1; i >= 0; i--) if (!only.includes(results[i].id)) results.splice(i, 1);
  }
  const finalChecks = [];
  for (const r of results) {
    const knownKeys = new Set(Array.isArray(baseMap[r.id]) ? baseMap[r.id] : []);
    const known = [], open = [];
    for (const f of r.failures || []) {
      if (knownKeys.has(f.key)) known.push(f); else open.push(f);
    }
    const status = open.length === 0 ? 'pass' : 'fail';
    finalChecks.push({
      id: r.id, title: r.title, status,
      numbers: Object.assign({}, r.numbers || {}, { openFailures: open.length, knownFailures: known.length }),
      failures: open, known: known, notes: r.notes || [],
      table: r.table, _truncate: r._truncate,
    });
  }

  const totalItems = finalChecks.reduce((a, c) => a + (c.numbers.checked || 0), 0);
  const nPass = finalChecks.filter(c => c.status === 'pass').length;
  const nFail = finalChecks.filter(c => c.status === 'fail').length;
  const nKnown = finalChecks.reduce((a, c) => a + c.known.length, 0);
  const nOpen = finalChecks.reduce((a, c) => a + c.failures.length, 0);

  const report = {
    target: { dir: path.relative(path.resolve(HARNESS_DIR, '../..'), target.dir), index: path.basename(target.indexFile), version: target.version, bytes: Buffer.byteLength(html), sha256: sha256(fs.readFileSync(target.indexFile)) },
    at: new Date().toISOString(),
    strict: effectiveStrict,
    summary: { checks: finalChecks.length, passed: nPass, failed: nFail, openFailures: nOpen, knownFailures: nKnown, itemsChecked: totalItems, screens: screens.length, cssRules: parsedCss.rules.length, screenshotsWordTotal: scrRes.numbers.totalWords },
    checks: finalChecks,
  };

  if (!opts.noWrite) {
    fs.mkdirSync(path.dirname(outReport), { recursive: true });
    const slim = { ...report, checks: finalChecks.map(c => ({ ...c, table: undefined })) };
    fs.writeFileSync(outReport, JSON.stringify(slim, null, 2));
  }
  if (!noSnapWrite && !opts.noWrite) {
    fs.mkdirSync(outSnapDir, { recursive: true });
    // احذف snapshots قديمة
    for (const f of fs.readdirSync(outSnapDir)) if (f.endsWith('.txt')) fs.unlinkSync(path.join(outSnapDir, f));
    const idx = [];
    for (const s of scrRes.snapshots || []) {
      const safe = s.name.replace(/[^a-z0-9_.-]/gi, '_');
      fs.writeFileSync(path.join(outSnapDir, safe + '.txt'), `# screen: ${s.name}\n# bodyClass: ${s.bodyClass || ''}\n# chars: ${s.chars} words: ${s.words} lines: ${s.lines}\n\n${s.text}\n`);
      idx.push({ name: s.name, file: safe + '.txt', bodyClass: s.bodyClass, chars: s.chars, words: s.words, lines: s.lines });
    }
    fs.writeFileSync(path.join(outSnapDir, 'index.json'), JSON.stringify(idx, null, 2));
  }
  return { report, results: finalChecks, scrRes };
}

export function printReport(report, opts = {}) {
  const r = report;
  log(`\n══ فحص حتومي الثابت — ${r.target.version} (${r.target.dir}) ══`);
  log(`index.html: ${r.target.bytes} بايت · sha256 ${r.target.sha256.slice(0, 12)}… · ${r.at}`);
  for (const c of r.checks) {
    const mark = c.status === 'pass' ? '✅' : '❌';
    const num = Object.entries(c.numbers).filter(([k]) => k !== 'openFailures' && k !== 'knownFailures').map(([k, v]) => `${k}=${v}`).join(' ');
    const knownTxt = c.known.length ? `  (معروف بالبيسلاين: ${c.known.length})` : '';
    log(`${mark} ${c.title}`);
    log(`    ${num} — فشل: ${c.failures.length}${knownTxt}`);
    if (!opts.quietLines) {
      const lim = c._truncate || 8;
      c.failures.slice(0, lim).forEach(f => log(`      • ${f.detail}`));
      if (c.failures.length > lim) log(`      … و${c.failures.length - lim} أخرى (في التقرير JSON)`);
      if (c.known.length) {
        c.known.slice(0, 3).forEach(f => log(`      (معروف) ${f.detail}`));
        if (c.known.length > 3) log(`      … و${c.known.length - 3} معروفة أخرى`);
      }
    }
  }
  const s = r.summary;
  log('\n── الخلاصة ──');
  log(`الفحوص: ${s.checks} · ناجحة: ${s.passed} · فاشلة: ${s.failed}`);
  log(`بنود مفحوصة: ${s.itemsChecked} · إخفاقات مفتوحة: ${s.openFailures} · معروفة بالبيسلاين: ${s.knownFailures}`);
  log(`شاشات محاكاة: ${s.screens} · قواعد CSS: ${s.cssRules}`);
  log(s.failed === 0 ? 'النتيجة: ✅ نجح — البوابة مفتوحة للنشر' : `النتيجة: ❌ فشل في ${s.failed} فحص — البوابة مغلقة (لا يُنشر)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { report } = runHarness({});
  printReport(report, { quietLines: hasArg('quiet') || hasArg('quiet-lines') });
  process.exit(report.summary.failed === 0 ? 0 : 1);
}
