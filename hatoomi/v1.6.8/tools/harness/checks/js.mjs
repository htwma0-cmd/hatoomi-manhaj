// فحوص JS الثابتة: صياغة، معالجات inline، أسماء مكرّرة، دوال غير مستخدمة.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { lexJs } from '../util.mjs';

function scopeKeysAt(clean, offsets) {
  // يرجع Map offset → مسار النطاق (معرّف لكل بلوك)
  const sorted = [...offsets].sort((a, b) => a - b);
  const res = new Map();
  const stack = ['0'];
  let counter = 0, si = 0;
  for (let i = 0; i < clean.length && si < sorted.length; i++) {
    while (si < sorted.length && sorted[si] <= i) {
      res.set(sorted[si], stack.join('/'));
      si++;
    }
    const c = clean[i];
    if (c === '{') { counter++; stack.push(String(counter)); }
    else if (c === '}') { if (stack.length > 1) stack.pop(); }
  }
  return res;
}

function extractHandlers(html) {
  const out = [];
  const re = /\son([a-z]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let m;
  while ((m = re.exec(html))) out.push(m[2] !== undefined ? m[2] : m[3]);
  return out;
}

function wordCount(hay, word) {
  const re = new RegExp('(^|[^A-Za-z0-9_$])' + word.replace(/\$/g, '\\$') + '($|[^A-Za-z0-9_$])', 'g');
  let c = 0, m;
  while ((m = re.exec(hay))) c++;
  return c;
}

export function syntaxCheck(ctx) {
  const failures = [];
  let checked = 0;
  for (let i = 0; i < ctx.blocks.length; i++) {
    checked++;
    try { new vm.Script(ctx.blocks[i], { filename: `script_${i}.js` }); }
    catch (e) { failures.push({ key: `script_${i}`, detail: e.message }); }
  }
  // ملفات خارجية: worker/sw
  const extra = [];
  if (ctx.workerFile) extra.push(ctx.workerFile);
  const sw = path.join(ctx.target.dir, 'sw.js');
  if (fs.existsSync(sw)) extra.push(sw);
  for (const f of extra) {
    checked++;
    const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
    if (r.status !== 0) failures.push({ key: path.basename(f), detail: (r.stderr || '').split('\n').slice(0, 3).join(' ').trim() });
  }
  if (ctx.evalError) failures.push({ key: 'eval', detail: ctx.evalError.split('\n')[0] });
  return {
    id: 'js-syntax',
    title: 'صياغة JavaScript (سكربتات index + العامل + sw)',
    numbers: { checked, failed: failures.length },
    failures,
  };
}

export function inlineHandlersCheck(ctx) {
  const H = ctx.api && ctx.api.H;
  const docs = [{ name: 'static', html: ctx.bodyMarkup }];
  for (const s of ctx.screens || []) docs.push({ name: s.name, html: s.html });
  const seen = new Set();
  const missing = new Map();
  let totalAttrs = 0, totalHrefs = 0, definedRefs = 0;
  for (const d of docs) {
    for (const h of extractHandlers(d.html)) {
      totalAttrs++;
      for (const m of h.matchAll(/\bH\.([A-Za-z_$][\w$]*)/g)) {
        totalHrefs++;
        const name = m[1];
        if (!seen.has(name)) {
          seen.add(name);
          if (!(H && typeof H[name] !== 'undefined')) missing.set(name, d.name);
          else definedRefs++;
        }
      }
    }
  }
  const failures = [...missing.entries()].map(([name, screen]) => ({ key: name, detail: `H.${name} غير معرّف (أول ظهور في ${screen})` }));
  return {
    id: 'inline-handlers',
    title: 'كل معالجات inline تشير إلى دوال موجودة في H',
    numbers: { handlers: totalAttrs, hRefs: totalHrefs, unique: seen.size, defined: definedRefs, failed: failures.length },
    failures,
  };
}

export function duplicateNamesCheck(ctx) {
  const { clean } = lexJs(ctx.script);
  const failures = [];
  let checked = 0;

  // 1) دوال function NAME( في نفس النطاق
  const fnMatches = [...clean.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g)];
  const fnScopes = scopeKeysAt(clean, fnMatches.map(m => m.index));
  const fnGroups = new Map();
  for (const m of fnMatches) {
    checked++;
    const k = fnScopes.get(m.index) + '::' + m[1];
    if (!fnGroups.has(k)) fnGroups.set(k, []);
    fnGroups.get(k).push(m.index);
  }
  for (const [k, arr] of fnGroups) {
    if (arr.length > 1) {
      const name = k.split('::')[1];
      failures.push({ key: 'fn:' + name, detail: `function ${name}() معرّفة ${arr.length} مرات في نفس النطاق (آخر واحدة تفوز)` });
    }
  }

  // 2) إعادة إسناد H.name أكثر من مرة
  const hAsg = [...clean.matchAll(/\bH\.([A-Za-z_$][\w$]*)\s*=(?!=)/g)];
  const hCount = new Map();
  for (const m of hAsg) { checked++; hCount.set(m[1], (hCount.get(m[1]) || 0) + 1); }
  for (const [name, c] of hCount) if (c > 1) failures.push({ key: 'H:' + name, detail: `H.${name} يُسند ${c} مرات` });

  // 3) var مكررة في نفس النطاق (let/const المكررة يمسكها فحص الصياغة)
  const varMatches = [...clean.matchAll(/\bvar\s+([A-Za-z_$][\w$]*)/g)];
  const varScopes = scopeKeysAt(clean, varMatches.map(m => m.index));
  const varGroups = new Map();
  for (const m of varMatches) {
    checked++;
    const k = varScopes.get(m.index) + '::' + m[1];
    varGroups.set(k, (varGroups.get(k) || 0) + 1);
  }
  for (const [k, c] of varGroups) {
    if (c > 1) {
      const name = k.split('::')[1];
      failures.push({ key: 'var:' + name, detail: `var ${name} معلنة ${c} مرات في نفس النطاق` });
    }
  }
  return {
    id: 'duplicate-names',
    title: 'لا أسماء مكرّرة (function / var / إسنادات H)',
    numbers: { checked, functions: fnMatches.length, hAssignments: hAsg.length, failed: failures.length },
    failures,
  };
}

export function unusedFunctionsCheck(ctx) {
  const H = (ctx.api && ctx.api.H) || {};
  const { clean } = lexJs(ctx.script);
  const { strings } = lexJs(ctx.script);
  const extraText = ctx.bodyMarkup + '\n' + (ctx.screens || []).map(s => s.html).join('\n') + '\n' + strings.join('\n');
  const failures = [];
  let checked = 0;
  const fnNames = new Map();
  for (const m of clean.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g)) {
    fnNames.set(m[1], (fnNames.get(m[1]) || 0) + 1);
  }
  const declared = [...fnNames.keys()];
  for (const name of declared) {
    checked++;
    const total = wordCount(clean, name) + wordCount(extraText, name);
    // عدد مرات التعريف نفسه لا يُحتسب استخداماً
    if (total <= fnNames.get(name)) {
      failures.push({ key: 'fn:' + name, detail: `function ${name}() معرّفة ولا تُستدعى في أي مكان` });
    }
  }
  // أعضاء H غير المستخدمة
  const hNames = Object.keys(H);
  const hRefs = new Map();
  for (const m of clean.matchAll(/\bH\.([A-Za-z_$][\w$]*)/g)) hRefs.set(m[1], (hRefs.get(m[1]) || 0) + 1);
  for (const m of extraText.matchAll(/\bH\.([A-Za-z_$][\w$]*)/g)) hRefs.set(m[1], (hRefs.get(m[1]) || 0) + 1);
  for (const name of hNames) {
    if (name.startsWith('_')) continue;
    checked++;
    const asg = (clean.match(new RegExp('\\bH\\.' + name.replace(/\$/g, '\\$') + '\\s*=(?!=)', 'g')) || []).length;
    const refs = (hRefs.get(name) || 0) - asg;
    if (refs <= 0) failures.push({ key: 'H:' + name, detail: `H.${name} مُسند ولا يُشار إليه من أي معالج أو كود` });
  }
  return {
    id: 'unused-functions',
    title: 'لا دوال/معالجات غير مستخدمة',
    numbers: { checked, declaredFunctions: declared.length, hMembers: hNames.length, failed: failures.length },
    failures,
  };
}
