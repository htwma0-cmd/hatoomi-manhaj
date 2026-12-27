// فحوص CSS: كلاسات ميتة، تعارضات، تباين من الرموز، أصغر خط، أهداف اللمس.
import {
  parseCss, splitSelectors, normSel, classesInSelector, parseColor, composite, contrastRatio,
  resolveVars, themeMaps,
} from '../css.mjs';
import { dynamicClassPrefixes, lexJs } from '../util.mjs';

function classesFromHtml(html) {
  const set = new Set();
  for (const m of html.matchAll(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    for (const c of (m[1] || m[2] || '').split(/\s+/)) if (c) set.add(c);
  }
  // كلاسات تُضاف عبر classList/add/className داخل نصوص JS (مغطاة أيضاً بالنصوص الخام)
  for (const m of html.matchAll(/classList\.(?:add|remove|toggle)\(\s*['"]([^'"]+)['"]/g)) {
    for (const c of m[1].split(/\s+/)) if (c) set.add(c);
  }
  return set;
}

function interactiveClassesFromHtml(html) {
  const set = new Set();
  // وسوم تفاعلية: button / a / [role=button] / input / select / summary
  const re = /<(button|a|summary)\b([^>]*)>/gi;
  let m;
  while ((m = re.exec(html))) {
    const attrs = m[2] || '';
    const cm = attrs.match(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (cm) for (const c of (cm[1] || cm[2] || '').split(/\s+/)) if (c) set.add(c);
  }
  for (const m2 of html.matchAll(/<[a-z]+\b[^>]*role\s*=\s*["']button["'][^>]*>/gi)) {
    const cm = m2[0].match(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (cm) for (const c of (cm[1] || cm[2] || '').split(/\s+/)) if (c) set.add(c);
  }
  return set;
}

function usedClasses(ctx) {
  const used = new Set();
  const addHtml = (html) => { for (const c of classesFromHtml(html)) used.add(c); };
  addHtml(ctx.bodyMarkup);
  for (const s of ctx.screens || []) addHtml(s.html);
  const { strings } = lexJs(ctx.script);
  for (const s of strings) {
    for (const tok of String(s).split(/[\s"'`<>={}(),;:!?]+/)) {
      if (tok && /^[A-Za-z_-][\w-]*$/.test(tok)) used.add(tok);
    }
  }
  // بادئات ديناميكية مثل 'mkx-' + x
  const prefixes = dynamicClassPrefixes(ctx.script);
  return { used, prefixes };
}

export function deadClassesCheck(ctx, parsed) {
  const cssClasses = new Set();
  for (const r of parsed.rules) for (const c of classesInSelector(r.sel)) cssClasses.add(c);
  const { used, prefixes } = usedClasses(ctx);
  const dead = [];
  for (const c of [...cssClasses].sort()) {
    if (used.has(c)) continue;
    let dyn = false;
    for (const p of prefixes) if (c.startsWith(p)) { dyn = true; break; }
    if (!dyn) dead.push(c);
  }
  return {
    id: 'dead-css-classes',
    title: 'لا كلاسات CSS ميتة (غير مستخدمة في HTML/JS/الشاشات)',
    numbers: { cssClasses: cssClasses.size, usedTokens: used.size, dynamicPrefixes: prefixes.size, checked: cssClasses.size, failed: dead.length },
    failures: dead.map(c => ({ key: c, detail: `.${c} في CSS ولا تظهر في أي شاشة أو نص JS` })),
  };
}

// تدرّج مقصود لوحدات العرض (100vh ← 100dvh) ليس تعارضاً
function isFallbackPair(a, b) {
  const norm = (v) => String(v).replace(/(\d+(?:\.\d+)?)(dvh|svh|lvh|vh|dvw|svw|lvw|vw|dvi|vi)/g, '$1u').replace(/\s+/g, '');
  return norm(a) === norm(b);
}

export function cssConflictsCheck(parsed) {
  const failures = [];
  const seen = new Map(); // media|sel|prop → {val, important, order}
  let checked = 0;
  for (const r of parsed.rules) {
    const sels = splitSelectors(r.sel);
    for (const rawSel of sels) {
      const sel = normSel(rawSel);
      // تعارض داخل نفس القاعدة
      const local = new Map();
      for (const d of r.decls) {
        checked++;
        const key = (r.media || '') + '|' + sel + '|' + d.prop;
        if (local.has(d.prop)) {
          if (local.get(d.prop) !== d.val && !isFallbackPair(local.get(d.prop), d.val)) {
            failures.push({ key: key + '|' + d.val, detail: `${sel} { ${d.prop} } مكررة داخل نفس القاعدة (${local.get(d.prop)} ← ${d.val})` });
          }
        } else local.set(d.prop, d.val);
        if (seen.has(key)) {
          const prev = seen.get(key);
          if (!prev.important && prev.val !== d.val && !isFallbackPair(prev.val, d.val)) {
            failures.push({ key: key + '|' + d.val, detail: `${sel} { ${d.prop} }: ${prev.val} ← ${d.val} (قاعدة لاحقة تتجاوز السابقة)` });
          }
        }
        if (!seen.has(key) || d.important) seen.set(key, { val: d.val, important: d.important, order: r.order });
      }
    }
  }
  // منع التكرار المزدوج لنفس القاعدة إذا انقسمت لعدة selectors
  const uniq = new Map();
  for (const f of failures) if (!uniq.has(f.key + '|' + f.detail)) uniq.set(f.key + '|' + f.detail, f);
  const list = [...uniq.values()];
  return {
    id: 'css-conflicts',
    title: 'لا تعارضات CSS (نفس المحدد والخاصية يُعاد تعريفها)',
    numbers: { checked, failed: list.length },
    failures: list,
    notes: list.length > 30 ? ['تُعرض أول 30 تعارضاً فقط'] : [],
    _truncate: 30,
  };
}

const CONTRAST_PAIRS = [
  ['text', 'bg', 4.5], ['text', 'bg2', 4.5], ['text', 'panel', 4.5], ['text', 'panel-solid', 4.5], ['text', 'panel2', 4.5],
  ['muted', 'bg', 4.5], ['muted', 'bg2', 4.5], ['muted', 'panel', 4.5], ['muted', 'panel-solid', 4.5], ['muted', 'panel2', 4.5],
  ['accent', 'bg', 3], ['accent', 'panel', 3], ['accent2', 'bg', 3], ['accent2', 'panel', 3],
  ['gold', 'bg', 3], ['gold', 'panel', 3],
  ['danger', 'bg', 3], ['danger', 'panel', 3],
  ['paper-ink', 'page-bg', 4.5],
];

export function contrastCheck(parsed) {
  const maps = themeMaps(parsed);
  const failures = [];
  let checked = 0;
  const table = [];
  for (const themeName of ['light', 'dark']) {
    const map = maps[themeName];
    const baseBg = parseColor(resolveVars(map['--bg'] || map['--page-bg'], map)) || { r: 255, g: 255, b: 255, a: 1 };
    for (const [fgName, bgName, threshold] of CONTRAST_PAIRS) {
      const fgRaw = map['--' + fgName], bgRaw = map['--' + bgName];
      if (!fgRaw || !bgRaw) continue;
      const fg0 = parseColor(resolveVars(fgRaw, map));
      const bg0 = parseColor(resolveVars(bgRaw, map));
      if (!fg0 || !bg0) continue;
      checked++;
      const bg = bg0.a < 1 ? composite(bg0, baseBg) : bg0;
      const fg = fg0.a < 1 ? composite(fg0, bg) : fg0;
      const ratio = contrastRatio(fg, bg);
      table.push({ theme: themeName, fg: fgName, bg: bgName, ratio: +ratio.toFixed(2), threshold });
      if (ratio + 1e-9 < threshold) {
        failures.push({ key: `${themeName}:${fgName}/${bgName}`, detail: `تباين ${ratio.toFixed(2)}:1 أقل من ${threshold}:1 في الثيم ${themeName === 'light' ? 'الفاتح' : 'الداكن'}` });
      }
    }
  }
  return {
    id: 'contrast',
    title: 'تباين الألوان من الرموز (WCAG AA) في الثيمين',
    numbers: { checked, pairs: table.length, failed: failures.length },
    failures,
    table,
  };
}

export function fontSizesCheck(ctx, parsed) {
  const failures = [];
  let checked = 0;
  const maps = themeMaps(parsed);
  const tokMap = maps.light;
  for (const r of parsed.rules) {
    for (const d of r.decls) {
      if (d.prop !== 'font-size' && !(d.prop === 'font' && /\d/.test(d.val))) continue;
      checked++;
      let val = resolveVars(d.val, tokMap);
      const nums = [...String(val).matchAll(/(-?\d*\.?\d+)\s*px/g)].map(m => parseFloat(m[1]));
      if (!nums.length) continue;
      const min = Math.min(...nums);
      if (min > 0 && min < 12) {
        failures.push({ key: normSel(splitSelectors(r.sel)[0]) + '|' + d.prop + '|' + min, detail: `${normSel(r.sel).slice(0, 80)} → font-size: ${d.val} (${min}px < 12px)` });
      }
    }
  }
  // رموز الخطوط نفسها
  for (const [k, v] of Object.entries(maps.root)) {
    if (!/^--(fs|font-size)/.test(k)) continue;
    checked++;
    const m = String(v).match(/(-?\d*\.?\d+)\s*px/);
    if (m && parseFloat(m[1]) > 0 && parseFloat(m[1]) < 12) {
      failures.push({ key: 'token:' + k, detail: `${k}: ${v} أصغر من 12px` });
    }
  }
  return {
    id: 'min-font',
    title: 'أصغر خط مستخدم ≥ 12px',
    numbers: { checked, failed: failures.length },
    failures,
  };
}

export function touchTargetsCheck(ctx, parsed) {
  const interactiveCls = new Set();
  for (const html of [ctx.bodyMarkup, ...(ctx.screens || []).map(s => s.html)]) {
    for (const c of interactiveClassesFromHtml(html)) interactiveCls.add(c);
  }
  // قواعد تفاعلية: عنصر button/a/summary/select/input، أو cursor:pointer، أو فئة ظهرت على زر/رابط
  const perSel = new Map(); // media|sel → {height, width, minHeight, minWidth, interactive}
  const ensure = (k) => { if (!perSel.has(k)) perSel.set(k, {}); return perSel.get(k); };
  let checkedRules = 0;
  const lastCompound = (sel) => {
    let depth = 0, start = 0;
    for (let i = 0; i < sel.length; i++) {
      const c = sel[i];
      if (c === '(' || c === '[') depth++;
      else if (c === ')' || c === ']') depth--;
      else if (depth === 0 && /[\s>+~]/.test(c)) start = i + 1;
    }
    return sel.slice(start).trim();
  };
  const NON_TARGET = /(svg|img|\bpath\b|\bi\b|small|em|strong|\bb\b|span|::before|::after|::placeholder)/;
  for (const r of parsed.rules) {
    const isInteractiveRule = r.decls.some(d => d.prop === 'cursor' && /pointer/.test(d.val));
    for (const rawSel of splitSelectors(r.sel)) {
      const sel = normSel(rawSel);
      const last = lastCompound(sel);
      if (NON_TARGET.test(last)) continue;
      if (/^input\[type=["']?(checkbox|radio|range|color|file|hidden)/.test(last)) continue;
      if (/\binput\[type=["']?(checkbox|radio|range|color|file|hidden)/.test(last)) continue;
      if (/::(before|after|placeholder)/.test(last)) continue;
      const cls = [...classesInSelector(last)];
      const touchesEl = /^(button|a|summary|select|input)(\b|[:.[#]|$)/.test(last);
      const touchesCls = cls.some(c => interactiveCls.has(c));
      if (!(touchesCls || touchesEl || (isInteractiveRule && /^(\.[A-Za-z]|button|a\b)/.test(last)))) continue;
      checkedRules++;
      const rec = ensure((r.media || '') + '|' + sel);
      rec.interactive = true;
      for (const d of r.decls) {
        const px = (v) => { const m = String(v).trim().match(/^(-?\d*\.?\d+)px$/); return m ? parseFloat(m[1]) : null; };
        if (d.prop === 'height') rec.height = px(d.val);
        else if (d.prop === 'width') rec.width = px(d.val);
        else if (d.prop === 'min-height') rec.minHeight = px(d.val);
        else if (d.prop === 'min-width') rec.minWidth = px(d.val);
      }
    }
  }
  const failures = [];
  for (const [k, rec] of perSel) {
    if (!rec.interactive) continue;
    const sel = k.split('|')[1];
    if (rec.minHeight !== null && rec.minHeight !== undefined && rec.minHeight < 44) {
      failures.push({ key: k + '|min-h', detail: `${sel.slice(0, 90)} → min-height: ${rec.minHeight}px (< 44px)` });
    } else if (rec.height !== null && rec.height !== undefined && rec.height < 44 && !(rec.minHeight >= 44)) {
      failures.push({ key: k + '|h', detail: `${sel.slice(0, 90)} → height: ${rec.height}px (< 44px)` });
    }
    if (rec.minWidth !== null && rec.minWidth !== undefined && rec.minWidth < 44) {
      failures.push({ key: k + '|min-w', detail: `${sel.slice(0, 90)} → min-width: ${rec.minWidth}px (< 44px)` });
    } else if (rec.width !== null && rec.width !== undefined && rec.width < 44 && !(rec.minWidth >= 44)) {
      failures.push({ key: k + '|w', detail: `${sel.slice(0, 90)} → width: ${rec.width}px (< 44px)` });
    }
  }
  return {
    id: 'touch-targets',
    title: 'أهداف اللمس ≥ 44px (من قواعد CSS)',
    numbers: { interactiveRules: checkedRules, selectors: perSel.size, checked: perSel.size, failed: failures.length },
    failures,
  };
}
