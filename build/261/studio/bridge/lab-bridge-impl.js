// Browser glue for the HDS dual-write experiment on the two labs.
// Loaded only when the feature flag is on. It never changes the legacy save path:
// it mirrors isolated test projects (id starts with hds-test- or listed in flag.testProjects)
// into the separate hatoomi-studio IndexedDB database and shows a small status badge/dialog.
import { openIDB } from '../store/adapters.js';
import { StudioStore } from '../store/store.js';
import { DualWriteEngine, createStorageLog } from './dualwrite.js';
import { DB_NAME, DB_VERSION } from '../store/schema.js';

const FLAG_KEY = 'hatoomi.studio.hds.flag';
const LOG_KEY = 'hatoomi.studio.hds.log';
const BADGE_ID = 'hdsBadge';
const PANEL_ID = 'hdsPanel';

function readFlag() {
  try { return JSON.parse(localStorage.getItem(FLAG_KEY) || 'null') || {}; } catch (e) { return {}; }
}
function writeFlag(f) {
  try { localStorage.setItem(FLAG_KEY, JSON.stringify(f)); } catch (e) { /* quota */ }
}

export async function start(kind, initialFlag) {
  if (window.HDSLabBridge) return window.HDSLabBridge;
  let storePromise = null;
  let engine = null;
  let lastEntry = null;
  let currentId = null;
  const log = createStorageLog(localStorage, LOG_KEY, 200);

  function getEngine() {
    if (!engine) {
      engine = (async () => {
        const adapter = await openIDB(indexedDB, DB_NAME, DB_VERSION);
        const store = new StudioStore(adapter);
        return new DualWriteEngine({ store, kind, log });
      })();
    }
    return engine;
  }

  function eligible(flag, id) {
    if (!flag || flag[kind] !== true) return false;
    if (typeof id !== 'string' || !id) return false;
    if (Array.isArray(flag.testProjects) && flag.testProjects.includes(id)) return true;
    return id.startsWith('hds-test-');
  }

  function currentProjectId() {
    try {
      if (kind === 'design' && window.HatDesignLab) return window.HatDesignLab.project.id;
      if (kind === 'image' && window.HatImageLab) return window.HatImageLab.project.id;
    } catch (e) { /* not ready */ }
    return currentId;
  }

  function summaryOf(e) {
    if (!e) return 'لا كتابة بعد';
    if (e.skipped) return 'مشروع غير اختباري — لا نسخ';
    if (e.ok === false) {
      if (e.roundTrip && !e.roundTrip.equal) return 'اختلاف بعد الذهاب والعودة: ' + e.roundTrip.diffCount;
      if (e.assets && !e.assets.equal) return 'اختلاف أصول';
      if (e.relations && !e.relations.equal) return 'اختلاف علاقات';
      return 'فشل: ' + (e.stage || (e.errors && e.errors[0] && e.errors[0].code) || 'خطأ');
    }
    return 'مطابق ✓';
  }

  function ensureBadge() {
    let b = document.getElementById(BADGE_ID);
    if (!b) {
      b = document.createElement('button');
      b.id = BADGE_ID;
      b.type = 'button';
      b.style.cssText = 'position:fixed;bottom:10px;inset-inline-start:10px;z-index:99999;font:12px/1.4 inherit;padding:4px 10px;border-radius:999px;border:1px solid #0f6b53;background:#ffffff;color:#0f6b53;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.18);direction:rtl';
      b.addEventListener('click', openPanel);
      document.body.appendChild(b);
    }
    b.hidden = false;
    return b;
  }

  function updateBadge(projectId, entry) {
    currentId = projectId || currentId;
    const flag = readFlag();
    const b = document.getElementById(BADGE_ID);
    if (!eligible(flag, currentId)) { if (b) b.hidden = true; return; }
    const badge = ensureBadge();
    badge.textContent = 'HDS: ' + summaryOf(entry);
    badge.style.borderColor = entry && entry.ok ? '#0f6b53' : '#a33';
    badge.style.color = entry && entry.ok ? '#0f6b53' : '#a33';
  }

  function openPanel() {
    let p = document.getElementById(PANEL_ID);
    if (p) p.remove();
    p = document.createElement('div');
    p.id = PANEL_ID;
    p.setAttribute('dir', 'rtl');
    p.style.cssText = 'position:fixed;inset:auto 10px 10px 10px;max-height:70vh;overflow:auto;z-index:100000;background:#fff;color:#111;border:1px solid #0f6b53;border-radius:12px;padding:12px;font:13px/1.6 inherit;box-shadow:0 8px 30px rgba(0,0,0,.25)';
    const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const entries = log.list().filter(e => e.kind === kind).slice(-15).reverse();
    const rows = entries.map(e => {
      const t = new Date(e.at || 0).toLocaleTimeString('ar-EG-u-nu-latn', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      return `<div style="padding:4px 0;border-bottom:1px solid #eee"><b>${esc(t)}</b> · ${esc(e.action || '')} · ${esc(e.projectId || '')} · ${esc(summaryOf(e))}${e.hdsId ? ' · <code>' + esc(e.hdsId) + '</code>' : ''}</div>`;
    }).join('') || '<div>لا سجلات بعد.</div>';
    let diffs = '';
    const le = lastEntry;
    if (le && le.roundTrip && le.roundTrip.diffs && le.roundTrip.diffs.length) {
      diffs = '<h4 style="margin:8px 0 4px">فروق الذهاب والعودة (بلا إخفاء)</h4>' + le.roundTrip.diffs.map(d =>
        `<div style="font-family:monospace;direction:ltr;text-align:left;font-size:11px;padding:2px 0">${esc(d.kind)} ${esc(d.path)}: ${esc(JSON.stringify(d.before))} → ${esc(JSON.stringify(d.after))}</div>`).join('');
    }
    if (le && le.changedFromPrevious && le.changedFromPrevious.sample && le.changedFromPrevious.sample.length) {
      diffs += '<h4 style="margin:8px 0 4px">ما تغيّر عن النسخة السابقة (HDS) — ' + le.changedFromPrevious.count + '</h4>' + le.changedFromPrevious.sample.map(d =>
        `<div style="font-family:monospace;direction:ltr;text-align:left;font-size:11px;padding:2px 0">${esc(d.kind)} ${esc(d.path)}</div>`).join('');
    }
    p.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <b>HDS كتابة مزدوجة تجريبية (${esc(kind)})</b>
        <span><button type="button" id="hdsRollback" style="padding:3px 8px">تراجع عن آخر كتابة HDS</button>
        <button type="button" id="hdsOff" style="padding:3px 8px">إيقاف</button>
        <button type="button" id="hdsClose" style="padding:3px 8px">إغلاق</button></span>
      </div>
      <div style="margin:6px 0">المشروع الحالي: <code>${esc(currentId || '')}</code> — الحالة: <b>${esc(summaryOf(lastEntry))}</b></div>
      ${diffs}
      <h4 style="margin:8px 0 4px">آخر الكتابات</h4>${rows}
      <div style="margin-top:6px;font-size:11px;color:#555">النسخ للاختبار فقط. الحفظ القديم لم يتغير، ولا تصحيح تلقائي لأي اختلاف.</div>`;
    document.body.appendChild(p);
    p.querySelector('#hdsClose').onclick = () => p.remove();
    p.querySelector('#hdsOff').onclick = () => { const f = readFlag(); f[kind] = false; writeFlag(f); p.remove(); updateBadge(currentId, lastEntry); };
    p.querySelector('#hdsRollback').onclick = async () => {
      if (!currentId) return;
      try {
        const eng = await getEngine();
        eng.flag = readFlag();
        lastEntry = await eng.rollback(currentId);
        p.remove();
        updateBadge(currentId, lastEntry);
      } catch (e) { p.querySelector('#hdsRollback').textContent = 'تعذّر التراجع'; }
    };
  }

  async function runSave(projectId, text) {
    try {
      const eng = await getEngine();
      eng.flag = readFlag();
      const entry = await eng.writeFromLegacy(text, { source: 'save' });
      lastEntry = entry;
      updateBadge(projectId, entry);
    } catch (e) {
      lastEntry = { ok: false, stage: 'bridge', errors: [{ code: 'BRIDGE_ERROR', message: String(e && e.message || e) }] };
      updateBadge(projectId, lastEntry);
    }
  }

  async function runLoad(projectId, text) {
    try {
      const eng = await getEngine();
      eng.flag = readFlag();
      const entry = await eng.onLegacyLoad(text);
      if (!entry || entry.skipped) { lastEntry = entry; updateBadge(projectId, null); return; }
      lastEntry = entry;
      updateBadge(projectId, entry);
    } catch (e) { /* inert */ }
  }

  const bridge = {
    kind,
    onLegacySave(k, text) {
      if (k !== kind) return;
      let p;
      try { p = JSON.parse(text); } catch (e) { return; }
      const id = p && p.id;
      if (!eligible(readFlag(), id)) { updateBadge(id, null); return; }
      currentId = id;
      runSave(id, text);
    },
    onLegacyLoad(k, text) {
      if (k !== kind) return;
      let p;
      try { p = JSON.parse(text); } catch (e) { return; }
      const id = p && p.id;
      currentId = id;
      if (!eligible(readFlag(), id)) { updateBadge(id, null); return; }
      runLoad(id, text);
    },
    // Explicit operator action (console / manual walkthrough): arm the *current* project
    // as an isolated test project and turn dual-write on for this lab.
    armCurrent() {
      const id = currentProjectId();
      if (!id) return null;
      const f = readFlag();
      f.testProjects = Array.isArray(f.testProjects) ? f.testProjects : [];
      if (!f.testProjects.includes(id)) f.testProjects.push(id);
      f[kind] = true;
      writeFlag(f);
      currentId = id;
      updateBadge(id, lastEntry);
      return id;
    },
    disable() { const f = readFlag(); f[kind] = false; writeFlag(f); updateBadge(currentId, lastEntry); return true; },
    status() { return { kind, flag: readFlag(), currentId, lastEntry }; },
    log: () => log.list(),
    openPanel
  };
  window.HDSLabBridge = bridge;
  // initial badge state for an already-loaded project
  const id0 = currentProjectId();
  if (id0) updateBadge(id0, null);
  return bridge;
}
