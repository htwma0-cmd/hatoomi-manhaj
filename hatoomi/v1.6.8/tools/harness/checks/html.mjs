// فحوص HTML/الشاشات المرسومة: ids مكررة، روابط/صور مكسورة (src/href undefined)، شاشات فارغة.
import { htmlToText } from '../util.mjs';

function idsIn(html) {
  const ids = [];
  for (const m of html.matchAll(/\bid\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    const v = (m[1] !== undefined ? m[1] : m[2] || '').trim();
    if (v) ids.push(v);
  }
  return ids;
}

export function duplicateIdsCheck(ctx) {
  const failures = [];
  let checked = 0;
  const docs = [{ name: 'static', html: ctx.bodyMarkup }, ...(ctx.screens || []).map(s => ({ name: s.name, html: s.html }))];
  for (const d of docs) {
    const ids = idsIn(d.html);
    checked += ids.length;
    const count = new Map();
    for (const id of ids) count.set(id, (count.get(id) || 0) + 1);
    for (const [id, c] of count) {
      if (c > 1) failures.push({ key: `${d.name}#${id}`, detail: `id="${id}" مكرر ${c} مرات في ${d.name}` });
    }
  }
  return {
    id: 'duplicate-ids',
    title: 'لا ids مكررة في أي شاشة',
    numbers: { checked, docs: docs.length, failed: failures.length },
    failures,
  };
}

const BAD_VALUES = /^(undefined|null|NaN|\[object|javascript:undefined|none)$/i;

export function linksAndImagesCheck(ctx) {
  const failures = [];
  let checked = 0;
  const docs = [{ name: 'static', html: ctx.bodyMarkup }, ...(ctx.screens || []).map(s => ({ name: s.name, html: s.html }))];
  for (const d of docs) {
    const html = d.html || '';
    const ids = new Set(idsIn(html));
    // سمات src/href/poster/action
    for (const m of html.matchAll(/\b(src|href|poster|action|srcset)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
      const attr = m[1].toLowerCase();
      const val = (m[2] !== undefined ? m[2] : m[3] || '').trim();
      checked++;
      if (val === '' || BAD_VALUES.test(val) || /undefined/i.test(val) || /\/undefined\b/.test(val)) {
        failures.push({ key: `${d.name}:${attr}:${val}`, detail: `<${attr}="${val.slice(0, 40)}"> في ${d.name}` });
        continue;
      }
      if (attr === 'href' && val.startsWith('#')) {
        if (val.length > 1 && !ids.has(val.slice(1))) {
          failures.push({ key: `${d.name}:anchor:${val}`, detail: `رابط داخلي ${val} بلا عنصر id="${val.slice(1)}" في ${d.name}` });
        }
        continue;
      }
      if (attr === 'href' && !/^(https?:|mailto:|tel:|\/|\.\/|\.\.\/)/.test(val)) {
        failures.push({ key: `${d.name}:href:${val}`, detail: `رابط بصيغة غير معروفة: ${val.slice(0, 60)}` });
      }
    }
    // img بلا src — نتسامح مع الصور الكسولة التي يُعيّن src لها بعد التركيب (data-p / id=pageimg / data-src)
    for (const m of html.matchAll(/<img\b([^>]*)>/gi)) {
      const attrs = m[1] || '';
      if (!/\bsrc\s*=/i.test(attrs)) {
        if (/\bdata-p\s*=|\bid=["']?pageimg\b|\bdata-src\s*=/.test(attrs)) continue;
        checked++;
        failures.push({ key: `${d.name}:img-nosrc`, detail: `<img> بلا src في ${d.name}: ${m[0].slice(0, 80)}` });
      }
    }
    // روابط img/url() داخل الأنماط
    for (const m of html.matchAll(/url\(\s*(['"]?)([^)]*?)\1\s*\)/gi)) {
      const val = m[2].trim();
      if (val === '' || BAD_VALUES.test(val) || /undefined/i.test(val)) {
        checked++;
        failures.push({ key: `${d.name}:url`, detail: `url(${val}) في ${d.name}` });
      }
    }
  }
  const uniq = new Map();
  for (const f of failures) if (!uniq.has(f.key + '|' + f.detail)) uniq.set(f.key + '|' + f.detail, f);
  const list = [...uniq.values()];
  return {
    id: 'links-images',
    title: 'لا روابط/صور/عناوين داخلية مكسورة (src undefined أو href فارغ)',
    numbers: { checked, failed: list.length },
    failures: list.slice(0, 60),
    _truncate: 60,
  };
}

export function screensCheck(ctx, screens, opts = {}) {
  const failures = [];
  const by = {};
  const snapshots = [];
  for (const s of screens || []) {
    if (s.err) {
      failures.push({ key: s.name, detail: s.err.slice(0, 200) });
      continue;
    }
    const len = (s.html || '').length;
    const text = htmlToText(s.html || '');
    const words = text.split(/\s+/).filter(Boolean).length;
    by.words = (by.words || 0) + words;
    if (len < 60 || words === 0) failures.push({ key: s.name, detail: `شاشة فارغة تقريباً (${len} حرف HTML, ${words} كلمة)` });
    snapshots.push({ name: s.name, bodyClass: s.bodyClass, chars: len, words, lines: text.split('\n').length, text });
  }
  return {
    id: 'screens',
    title: 'محاكاة DOM لكل الشاشات (رسم بلا أخطاء + snapshot نصي)',
    numbers: { screens: (screens || []).length, rendered: snapshots.length, totalWords: by.words || 0, failed: failures.length },
    failures,
    snapshots,
  };
}
