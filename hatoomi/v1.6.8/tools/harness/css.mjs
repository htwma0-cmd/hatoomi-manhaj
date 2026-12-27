// محلل CSS مبسّط بلا تبعيات: قواعد + شروط media + خصائص + ألوان + حساب تباين WCAG.

export function stripCssComments(css) {
  let out = '';
  let i = 0, n = css.length;
  while (i < n) {
    const c = css[i];
    if (c === '"' || c === "'") {
      const q = c; out += c; i++;
      while (i < n) {
        out += css[i];
        if (css[i] === '\\') { out += css[i + 1] || ''; i += 2; continue; }
        if (css[i] === q) { i++; break; }
        i++;
      }
      continue;
    }
    if (c === '/' && css[i + 1] === '*') {
      i += 2;
      while (i < n && !(css[i] === '*' && css[i + 1] === '/')) i++;
      i += 2;
      out += ' ';
      continue;
    }
    out += c; i++;
  }
  return out;
}

function scanBlock(css, start) {
  // start عند أول { — يرجع [المحتوى، موضع بعد }]
  let depth = 0, i = start, n = css.length;
  let begin = start + 1;
  while (i < n) {
    const c = css[i];
    if (c === '"' || c === "'") { const q = c; i++; while (i < n) { if (css[i] === '\\') { i += 2; continue; } if (css[i] === q) { i++; break; } i++; } continue; }
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) return [css.slice(begin, i), i + 1]; }
    i++;
  }
  return [css.slice(begin), n];
}

function splitTop(text, sep) {
  const out = [];
  let cur = '', depth = 0, i = 0, n = text.length;
  while (i < n) {
    const c = text[i];
    if (c === '"' || c === "'") {
      const q = c; cur += c; i++;
      while (i < n) {
        cur += text[i];
        if (text[i] === '\\') { cur += text[i + 1] || ''; i += 2; continue; }
        if (text[i] === q) { i++; break; }
        i++;
      }
      continue;
    }
    if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    if (c === sep && depth === 0) { out.push(cur); cur = ''; i++; continue; }
    cur += c; i++;
  }
  if (cur.trim() || out.length) out.push(cur);
  return out;
}

export function parseDecls(body) {
  const decls = [];
  for (const part of splitTop(body, ';')) {
    const k = part.indexOf(':');
    if (k < 0) continue;
    let prop = part.slice(0, k).trim();
    let val = part.slice(k + 1).trim();
    if (!prop || !val) continue;
    prop = prop.startsWith('--') ? prop : prop.toLowerCase();
    let important = false;
    if (/!\s*important\s*$/i.test(val)) { important = true; val = val.replace(/!\s*important\s*$/i, '').trim(); }
    decls.push({ prop, val, important });
  }
  return decls;
}

export function parseCss(cssText) {
  const css = stripCssComments(cssText);
  const rules = []; // {order, media, sel, decls}
  const atRules = []; // {order, name, prelude, raw}
  let order = 0;

  function walk(text, media) {
    let i = 0, n = text.length, buf = '';
    while (i < n) {
      const c = text[i];
      if (c === '"' || c === "'") {
        const q = c; buf += c; i++;
        while (i < n) { buf += text[i]; if (text[i] === '\\') { buf += text[i + 1] || ''; i += 2; continue; } if (text[i] === q) { i++; break; } i++; }
        continue;
      }
      if (c === '{') {
        const [block, end] = scanBlock(text, i);
        const prelude = buf.trim();
        buf = '';
        i = end;
        if (prelude.startsWith('@')) {
          const m = prelude.match(/^@([A-Za-z-]+)/);
          const name = m ? m[1].toLowerCase() : '';
          if (name === 'media' || name === 'supports' || name === 'layer' || name === 'container') {
            const ctx = (media ? media + ' && ' : '') + prelude.replace(/\s+/g, ' ');
            walk(block, ctx);
          } else {
            order++;
            atRules.push({ order, name, prelude, raw: block });
          }
        } else if (prelude) {
          order++;
          rules.push({ order, media, sel: prelude, decls: parseDecls(block) });
        }
        continue;
      }
      if (c === ';') {
        const prelude = buf.trim();
        buf = '';
        i++;
        if (prelude.startsWith('@')) {
          const m = prelude.match(/^@([A-Za-z-]+)/);
          order++;
          atRules.push({ order, name: m ? m[1].toLowerCase() : '', prelude, raw: '' });
        }
        continue;
      }
      buf += c; i++;
    }
  }
  walk(css, '');
  return { rules, atRules, css };
}

export function splitSelectors(sel) {
  return splitTop(sel, ',').map(s => s.trim()).filter(Boolean);
}

export function normSel(s) {
  return s.replace(/\s+/g, ' ').replace(/\s*([>+~])\s*/g, '$1').trim();
}

export function classesInSelector(sel) {
  const out = new Set();
  // نتجاهل ما داخل :not(...)؟ لا: الفئات داخل :not قد تُستخدم فعلاً
  for (const m of sel.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)) out.add(m[1]);
  return out;
}

// ── ألوان ──
export function parseColor(str) {
  if (str == null) return null;
  let s = String(str).trim().toLowerCase();
  if (!s) return null;
  const named = { white: '#ffffff', black: '#000000', transparent: 'rgba(0,0,0,0)', red: '#ff0000', green: '#008000', blue: '#0000ff', gray: '#808080', grey: '#808080' };
  if (named[s]) s = named[s];
  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = h.split('').map(x => x + x).join('');
    if (h.length === 6) h += 'ff';
    if (h.length !== 8) return null;
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: parseInt(h.slice(6, 8), 16) / 255 };
  }
  m = s.match(/^rgba?\(([^)]+)\)$/);
  if (m) {
    const parts = m[1].split(/[\s,\/]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const num = (p, max) => p.endsWith('%') ? Math.round(parseFloat(p) / 100 * max) : parseFloat(p);
    const r = num(parts[0], 255), g = num(parts[1], 255), b = num(parts[2], 255);
    const a = parts[3] === undefined ? 1 : (parts[3].endsWith('%') ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]));
    if ([r, g, b, a].some(v => Number.isNaN(v))) return null;
    return { r, g, b, a };
  }
  m = s.match(/^hsla?\(([^)]+)\)$/);
  if (m) {
    const parts = m[1].split(/[\s,\/]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const h = ((parseFloat(parts[0]) % 360) + 360) % 360;
    const sat = parseFloat(parts[1]) / 100, l = parseFloat(parts[2]) / 100;
    const a = parts[3] === undefined ? 1 : parseFloat(parts[3]);
    const c = (1 - Math.abs(2 * l - 1)) * sat;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m0 = l - c / 2;
    let rr = 0, gg = 0, bb = 0;
    if (h < 60) [rr, gg, bb] = [c, x, 0];
    else if (h < 120) [rr, gg, bb] = [x, c, 0];
    else if (h < 180) [rr, gg, bb] = [0, c, x];
    else if (h < 240) [rr, gg, bb] = [0, x, c];
    else if (h < 300) [rr, gg, bb] = [x, 0, c];
    else [rr, gg, bb] = [c, 0, x];
    return { r: Math.round((rr + m0) * 255), g: Math.round((gg + m0) * 255), b: Math.round((bb + m0) * 255), a };
  }
  return null;
}

export function composite(fg, bg) {
  const a = fg.a + bg.a * (1 - fg.a);
  if (a === 0) return { r: 0, g: 0, b: 0, a: 0 };
  return {
    r: (fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / a,
    g: (fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / a,
    b: (fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / a,
    a,
  };
}

export function luminance(c) {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
}

export function contrastRatio(fg, bg) {
  const L1 = luminance(fg), L2 = luminance(bg);
  const hi = Math.max(L1, L2), lo = Math.min(L1, L2);
  return (hi + 0.05) / (lo + 0.05);
}

// حل var(--x) داخل القيمة (حتى 6 مستويات)
export function resolveVars(value, map, depth = 0) {
  if (depth > 6 || value == null) return value;
  return String(value).replace(/var\(\s*(--[A-Za-z0-9_-]+)\s*(?:,\s*([^()]*(?:\([^()]*\)[^()]*)*))?\)/g, (m, name, fallback) => {
    if (map && Object.prototype.hasOwnProperty.call(map, name)) return resolveVars(map[name], map, depth + 1);
    if (fallback !== undefined) return resolveVars(fallback.trim(), map, depth + 1);
    return m;
  });
}

// يستخرج خرائط الرموز للثيمين فاتح/داكن من القواعد
export function themeMaps(parsed) {
  const root = {}, lightOv = {}, darkOv = {};
  const put = (map, decls) => { for (const d of decls) if (d.prop.startsWith('--')) map[d.prop] = d.val; };
  for (const r of parsed.rules) {
    if (r.media) continue;
    for (const s of splitSelectors(r.sel)) {
      const ns = normSel(s);
      if (ns === ':root' || ns === 'html' || ns === ':root, html') put(root, r.decls);
      else if (/(^|[\s>])html\.light(:not\([^)]*\))?$/.test(ns) || ns === ':root.light' || ns === ':root[data-theme="light"]') put(lightOv, r.decls);
      else if (/html:not\(\.light\)/.test(ns) || /html\.dark\b/.test(ns) || /\[data-theme=["']?dark/.test(ns)) put(darkOv, r.decls);
      else if (/^html\b/.test(ns) && /\b--/.test(s)) put(root, r.decls);
    }
  }
  const light = Object.assign({}, root, lightOv);
  const dark = Object.assign({}, root, darkOv);
  return { root, light, dark };
}
