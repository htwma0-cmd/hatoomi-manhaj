// أدوات مشتركة للفحص الثابت: قراءة الهدف، رمزية JS، مولّد HTML نصي.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const HARNESS_DIR = path.resolve(HERE, '../..'); // hatoomi/v0.9-0
export const REPO_ROOT = path.resolve(HARNESS_DIR, '../..');
export const HATOOMI_DIR = path.resolve(REPO_ROOT, 'hatoomi');

export function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

// يحوّل "v0.8-20" أو "v0.9-0" إلى مصفوفة أرقام للمقارنة
export function parseVersion(name) {
  const m = String(name).match(/^v?(\d+)\.(\d+)(?:-(\d+))?/);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), m[3] === undefined ? 0 : Number(m[3])];
}

export function cmpVersion(a, b) {
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return 0;
}

// يحدد هدف الفحص: --target <dir|index.html> أو HATOOMI_TARGET، وإلا أحدث مجلد فيه index.html
export function resolveTarget(explicit) {
  const tryDir = (dir) => {
    const abs = path.resolve(dir);
    const idx = abs.endsWith('.html') ? abs : path.join(abs, 'index.html');
    if (!fs.existsSync(idx)) return null;
    const dirAbs = path.dirname(idx);
    const versionName = path.basename(dirAbs);
    return {
      dir: dirAbs,
      indexFile: idx,
      version: versionName,
      versionTuple: parseVersion(versionName) || [0, 0, 0],
    };
  };
  if (explicit) {
    const t = tryDir(explicit);
    if (!t) throw new Error(`target not found: ${explicit}`);
    return t;
  }
  const env = process.env.HATOOMI_TARGET;
  if (env) {
    const t = tryDir(env);
    if (!t) throw new Error(`HATOOMI_TARGET not found: ${env}`);
    return t;
  }
  const cands = [];
  const seenDir = new Set();
  const addDir = (dir, forcedTuple) => {
    const abs = path.resolve(dir);
    if (seenDir.has(abs)) return;
    seenDir.add(abs);
    const t = tryDir(abs);
    if (!t) return;
    const bn = path.basename(abs);
    const vt = forcedTuple || parseVersion(bn) || parseVersion(path.basename(path.dirname(abs))) || [0, 0, 0];
    t.versionTuple = vt;
    cands.push(t);
  };
  // 1) working directory itself if it holds index.html (harness copied into a version folder)
  addDir(process.cwd());
  // 2) the harness's own parent folder (hatoomi/v0.9-11/tools/harness -> hatoomi/v0.9-11)
  addDir(HARNESS_DIR);
  // 3) every versioned folder under hatoomi/ (repo layout and cwd/hatoomi)
  const roots = new Set([HATOOMI_DIR, path.resolve(process.cwd(), 'hatoomi'), path.resolve(HARNESS_DIR, '..')]);
  for (const root of roots) {
    if (!fs.existsSync(root)) continue;
    for (const d of fs.readdirSync(root)) {
      const dir = path.join(root, d);
      try { if (!fs.statSync(dir).isDirectory()) continue; } catch (e) { continue; }
      if (parseVersion(d)) addDir(dir, parseVersion(d));
    }
  }
  if (!cands.length) throw new Error('no hatoomi target with index.html found (cwd: ' + process.cwd() + ')');
  cands.sort((a, b) => cmpVersion(b.versionTuple, a.versionTuple));
  return cands[0];
}

export function findWorker(dir) {
  const files = fs.readdirSync(dir).filter(f => /^worker.*\.m?js$/.test(f));
  files.sort();
  // الأحدث عادةً أعلى رقم
  const pick = files.sort((a, b) => {
    const na = Number((a.match(/v(\d+)/) || [])[1] || 0);
    const nb = Number((b.match(/v(\d+)/) || [])[1] || 0);
    return nb - na;
  })[0];
  return pick ? path.join(dir, pick) : null;
}

// ─────────────────────────── JS lexer ───────────────────────────
// يرجع: clean (نفس طول المصدر مع فراغ مكان النصوص/التعليقات/الريجيكس والباك-تيك)،
// strings (قيم النصوص)، templates (أجزاء القوالب كما هي).
const REGEX_PREV = new Set('(,=:[!&|?{};+-*%<>~^'.split(''));
const REGEX_WORDS = new Set(['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'do', 'else', 'instanceof', 'yield', 'await']);

export function lexJs(src) {
  const n = src.length;
  const out = new Array(n);
  for (let k = 0; k < n; k++) out[k] = src[k];
  const strings = [];
  const isId = (c) => /[A-Za-z0-9_$]/.test(c);

  function blank(from, to) {
    for (let k = from; k < to; k++) {
      out[k] = src[k] === '\n' ? '\n' : ' ';
    }
  }

  let lastSig = ''; // char أو كلمة
  let lastWasWord = false;
  let i = 0;
  while (i < n) {
    const c = src[i];
    const c2 = src[i + 1];
    if (c === '/' && c2 === '/') {
      let j = i + 2;
      while (j < n && src[j] !== '\n') j++;
      blank(i, j); i = j; continue;
    }
    if (c === '/' && c2 === '*') {
      let j = i + 2;
      while (j < n && !(src[j] === '*' && src[j + 1] === '/')) j++;
      blank(i, Math.min(n, j + 2)); i = Math.min(n, j + 2); continue;
    }
    if (c === '"' || c === "'") {
      const q = c;
      let j = i + 1; let val = ''; let closed = false;
      while (j < n) {
        if (src[j] === '\\') { val += src[j + 1] === undefined ? '' : (src[j + 1] === 'n' ? '\n' : src[j + 1]); j += 2; continue; }
        if (src[j] === q) { closed = true; break; }
        if (src[j] === '\n') break;
        val += src[j]; j++;
      }
      const end = closed ? j + 1 : j;
      strings.push(val);
      blank(i, end); i = end;
      lastSig = '"'; lastWasWord = false;
      continue;
    }
    if (c === '`') {
      let j = i + 1; let depth = 0; let val = '';
      while (j < n) {
        if (src[j] === '\\') { val += src[j] + (src[j + 1] || ''); j += 2; continue; }
        if (depth === 0 && src[j] === '`') break;
        if (src[j] === '$' && src[j + 1] === '{') { depth++; val += '${'; j += 2; continue; }
        if (depth > 0 && src[j] === '{') { depth++; val += '{'; j++; continue; }
        if (depth > 0 && src[j] === '}') { depth--; val += '}'; j++; continue; }
        if (depth > 0 && (src[j] === '"' || src[j] === "'")) {
          const q = src[j]; val += src[j]; j++;
          while (j < n && src[j] !== q) { if (src[j] === '\\') { val += src[j] + (src[j + 1] || ''); j += 2; continue; } val += src[j]; j++; }
          if (j < n) { val += src[j]; j++; }
          continue;
        }
        val += src[j]; j++;
      }
      const end = j < n ? j + 1 : j;
      strings.push(val);
      blank(i, end); i = end;
      lastSig = '`'; lastWasWord = false;
      continue;
    }
    if (c === '/') {
      const prevWord = lastWasWord ? lastSig : null;
      const allowRegex = lastSig === '' || (!lastWasWord && REGEX_PREV.has(lastSig)) || (prevWord && REGEX_WORDS.has(prevWord));
      if (allowRegex) {
        let j = i + 1; let inClass = false; let ok = false;
        while (j < n) {
          const ch = src[j];
          if (ch === '\n') break;
          if (ch === '\\') { j += 2; continue; }
          if (ch === '[') inClass = true;
          else if (ch === ']') inClass = false;
          else if (ch === '/' && !inClass) { ok = true; break; }
          j++;
        }
        if (ok) {
          let k = j + 1;
          while (k < n && /[a-z]/i.test(src[k])) k++;
          blank(i, k); i = k;
          lastSig = 'r'; lastWasWord = false;
          continue;
        }
      }
      // قسمة عادية
      out[i] = c; i++;
      lastSig = '/'; lastWasWord = false;
      continue;
    }
    if (isId(c)) {
      let j = i;
      while (j < n && isId(src[j])) j++;
      const word = src.slice(i, j);
      lastSig = word; lastWasWord = true;
      i = j; continue;
    }
    if (!/\s/.test(c)) { lastSig = c; lastWasWord = false; }
    i++;
  }
  return { clean: out.join(''), strings };
}

// أنماط أسماء الفئات الديناميكية مثل 'mkx-' + x أو `de-${x}`
export function dynamicClassPrefixes(src) {
  const pre = new Set();
  for (const m of src.matchAll(/(['"])([A-Za-z][\w-]*[-_])\1\s*\+/g)) pre.add(m[2]);
  for (const m of src.matchAll(/`([A-Za-z][\w-]*[-_])\$\{/g)) pre.add(m[1]);
  for (const m of src.matchAll(/classList\.(?:add|remove|toggle)\(([^)]*)\)/g)) {
    for (const s of m[1].matchAll(/['"]([A-Za-z][\w-]*-)['"]\s*\+/g)) pre.add(s[1]);
  }
  return pre;
}

// ─────────────────────────── HTML helpers ───────────────────────────
export function extractBlocks(html, tag) {
  // يرجع [{attrs, body, start, end}]
  const res = [];
  const re = new RegExp(`<${tag}\\b([^>]*)>([\\s\\S]*?)<\\/${tag}>`, 'gi');
  let m;
  while ((m = re.exec(html))) {
    res.push({ attrs: m[1] || '', body: m[2] || '', start: m.index, end: re.lastIndex });
  }
  return res;
}


// r19: سكربت التطبيق الرئيسي هو أكبر كتلة <script> مضمّنة (وليس بالضرورة الأخيرة — قد تُضاف سكربتات كيبورد/شيم بعدها)
export function appScriptIndex(blocks) {
  let idx = -1, best = -1;
  for (let i = 0; i < blocks.length; i++) {
    const len = blocks[i] ? blocks[i].length : 0;
    if (len > best) { best = len; idx = i; }
  }
  return idx;
}

export function extractStyleCss(html, dir) {
  const blocks = extractBlocks(html, 'style');
  let css = blocks.map(b => b.body).join('\n');
  // روابط CSS محلية إن وجدت
  for (const m of html.matchAll(/<link\b[^>]*rel=["']?stylesheet["']?[^>]*href=["']([^"']+)["']/gi)) {
    const href = m[1];
    if (/^https?:|\/\//.test(href)) continue;
    const local = path.join(dir, href.replace(/^\//, '').split('?')[0]);
    if (fs.existsSync(local)) css += '\n' + fs.readFileSync(local, 'utf8');
  }
  return css;
}

export function htmlToText(html) {
  let s = String(html)
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|section|article|li|h[1-6]|button|tr|header|footer|nav|label)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&times;/g, '×').replace(/&larr;/g, '←').replace(/&rarr;/g, '→').replace(/&bull;/g, '·');
  s = s.split('\n').map(l => l.replace(/[ \t]+/g, ' ').trim()).filter(Boolean).join('\n');
  return s;
}

export function listFilesRec(dir, rel = '') {
  const out = [];
  for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    const r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) out.push(...listFilesRec(dir, r));
    else out.push(r);
  }
  return out;
}

export function log(...a) { console.log(...a); }
