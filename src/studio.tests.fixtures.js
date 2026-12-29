// Synthetic fixtures — real shape of the two live labs' saved projects, no user data.
// Browser + Node compatible (no imports).
export const PNG1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mPgzw7+DwADJwHNjsWc6wAAAABJRU5ErkJggg==';
export const PNG2 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mO4uS31PwAHVAL0e8ZMfwAAAABJRU5ErkJggg==';
export const AR = 'بِسْمِ اللَّهِ الرحمن الرحيم — حتومي ✓ ✨ ١٢٣';

const clone = v => JSON.parse(JSON.stringify(v));

const mkStyle = () => ({
  fill: '#0f6b53', stroke: 'none', strokeWidth: 0, opacity: 1, grad: null,
  dash: 'none', cap: '', join: '', shadow: null
});
const tf = (x, y, w, h, rot = 0) => ({ x, y, w, h, rot: ((rot % 360) + 360) % 360 });

// ---------- design (hatdesign v2, design-lab.html normProject output shape) ----------

function designBase(over = {}) {
  const p1 = {
    id: 'pg_main', name: 'لوحة ١', width: 390, height: 844, bg: '#ffffff',
    guides: { v: [], h: [], locked: false },
    layers: [
      {
        id: 'l_mask', kind: 'shape', name: 'قناع', locked: false, hidden: false, clip: null,
        transform: tf(20, 30, 120, 80, 0), style: { ...mkStyle(), fill: '#d9b665' }, shape: 'rect'
      },
      {
        id: 'l_clipped', kind: 'shape', name: 'مقصّ', locked: false, hidden: false, clip: 'l_mask',
        transform: tf(24, 34, 60, 40, 15), style: { ...mkStyle(), fill: '#0f6b53' }, shape: 'ellipse'
      },
      {
        id: 'l_text', kind: 'text', name: 'عنوان عربي', locked: false, hidden: false, clip: null,
        transform: tf(16, 140, 358, 96, 0), style: { ...mkStyle(), fill: '#123456' },
        text: { content: AR, size: 48, weight: 700, font: 'amiri', align: 'right' }
      },
      {
        id: 'l_path', kind: 'path', name: 'مسار', locked: false, hidden: true, clip: null,
        transform: tf(40, 260, 200, 120, 0), style: { ...mkStyle(), stroke: '#123456', strokeWidth: 3 },
        path: {
          bw: 200, bh: 120,
          subs: [{
            closed: true,
            pts: [
              { x: 0, y: 0, hi: null, ho: [10, 0] },
              { x: 200, y: 120, hi: [190, 120], ho: null },
              { x: 0, y: 120, hi: null, ho: null }
            ]
          }]
        }
      },
      {
        id: 'l_img', kind: 'image', name: 'صورة', locked: true, hidden: false, clip: null,
        transform: tf(10, 400, 200, 160, 0), style: { ...mkStyle() },
        assetId: 'a_logo',
        crop: { x: 0, y: 0, w: 1, h: 1 },
        filters: { brightness: 100, contrast: 100, saturation: 100 },
        key: { on: false, color: '#ffffff', tol: 12, soft: 6, edge: true }
      }
    ]
  };
  const p2 = {
    id: 'pg_two', name: 'لوحة ٢', width: 1080, height: 1080, bg: '#07130f',
    guides: { v: [540], h: [], locked: false },
    layers: [{
      id: 'l_line', kind: 'shape', name: 'خط', locked: false, hidden: false, clip: null,
      transform: tf(0, 0, 1080, 0, 0), style: { ...mkStyle(), stroke: '#2ec495', strokeWidth: 2 },
      shape: 'line', flip: true
    }]
  };
  const assets = [
    { id: 'a_logo', type: 'image', name: 'شعار حتومي.png', dataUrl: PNG1, w: 1, h: 1 },
    { id: 'a_bg', type: 'image', name: 'خلفية.png', dataUrl: PNG2, w: 1, h: 1 }
  ];
  const snapPage = clone(p1);
  snapPage.layers = snapPage.layers.slice(0, 2);
  const history = [
    { id: 's_old', name: 'لقطة قديمة', at: '2026-12-26T10:00:00.000Z', active: 'pg_main', pages: [snapPage] }
  ];
  const base = {
    format: 'hatdesign', version: 2, id: 'd_main_01', name: 'تصميم حتومي',
    type: 'vector', createdAt: '2026-12-26T09:00:00.000Z', updatedAt: '2026-12-27T09:30:00.000Z',
    active: 'pg_main', pages: [p1, p2], assets, history
  };
  return Object.assign(base, over);
}

export const designV2 = () => designBase();

// Same project with unknown fields on three levels (root / page / layer) — converter must preserve them.
export const designUnknowns = () => {
  const p = designBase();
  p.unit = 'px';
  p.customTop = { deep: ['عربي', 1, 2] };
  p.pages[0].pageNote = 'ملاحظة صفحة';
  p.pages[0].guides.v = [10, 20];
  p.pages[0].layers[0].layerExtra = { keep: true, nested: ['أ', 'ب'] };
  p.pages[0].layers[2].style.extraStyle = { a: 1 };
  return p;
};

export const designV1 = () => ({
  format: 'hatdesign', version: 1, id: 'd_v1', name: 'قديم',
  pages: [{ id: 'p1', name: 'صفحة', width: 800, height: 600, bg: '#ffffff', guides: { v: [], h: [], locked: false }, layers: [] }]
});

// ---------- image (hatimage v1, design-lab-images.html normProject + serialize shape) ----------

const mkFx = () => ({
  exp: 0, br: 0, con: 0, hi: 0, shd: 0, temp: 0, tint: 0, hue: 0, sat: 0, vib: 0,
  sh: 0, shr: 1.2, blur: 0, grain: 0, gsz: 1.5, vig: 0, vigs: 0.5, vigf: 0.6, post: 0, thr: 0,
  pix: 0, ktol: 0.18, ksoft: 0.12, kspill: 0.7, ef: 0, ee: 0,
  bw: false, inv: false, duo: false, key: false,
  d1: '#102a43', d2: '#ffe9b8', kcol: '#00b140',
  lev: { m: [0, 1, 1, 0, 1], r: [0, 1, 1, 0, 1], g: [0, 1, 1, 0, 1], b: [0, 1, 1, 0, 1] },
  cur: { m: [[0, 0], [1, 1]], r: [[0, 0], [1, 1]], g: [[0, 0], [1, 1]], b: [[0, 0], [1, 1]] }
});

const IMG_ORDER = ['id', 'kind', 'name', 'hidden', 'locked', 'op', 'blend', 'clip', 'x', 'y', 'sx', 'sy', 'rot', 'w', 'h', 'mask', 'moff', 'mf', 'fx', 'asset', 'ds', 'dsx', 'dsy', 'dsb', 'dsc', 'dso', 'c1', 'c2', 'grad', 'ga'];
const orderItem = obj => {
  const out = {};
  for (const k of IMG_ORDER) if (k in obj) out[k] = obj[k];
  for (const k of Object.keys(obj)) if (!(k in out)) out[k] = obj[k];
  return out;
};
const imgItem = (over) => orderItem(Object.assign({
  id: 'li_x', kind: 'image', name: 'طبقة', hidden: false, locked: false, op: 1, blend: 'normal', clip: false,
  x: 960, y: 640, sx: 1, sy: 1, rot: 0, w: 1920, h: 1280, mask: null, moff: false, mf: 0, fx: mkFx(),
  ds: false, dsx: 12, dsy: 18, dsb: 20, dsc: '#000000', dso: 0.45
}, over));

export const imageV1 = () => {
  const itemImg = imgItem({ id: 'l_img', kind: 'image', name: 'صورة أساسية', asset: 'a_photo', mask: 'a_mask', mf: 3 });
  const itemPaint = imgItem({ id: 'l_paint', kind: 'paint', name: 'رسم ✓', asset: 'a_brush', op: 0.8, blend: 'multiply', clip: true });
  const itemFill = orderItem(Object.assign(imgItem({ id: 'l_fill', kind: 'fill', name: 'تدرّج' }), {
    c1: '#0f6b53', c2: '#d9b665', grad: 'line', ga: 90
  }));
  const itemAdj = imgItem({ id: 'l_adj', kind: 'adjust', name: 'ضبط' });
  delete itemAdj.ds; delete itemAdj.dsx; delete itemAdj.dsy; delete itemAdj.dsb; delete itemAdj.dsc; delete itemAdj.dso;
  const snapItems = [clone(itemImg)];
  const snapItemsClean = snapItems.map(i => { const q = clone(i); return q; });
  const assets = [
    { id: 'a_photo', name: 'صورة.jpg', dataUrl: PNG1 },
    { id: 'a_mask', name: 'قناع.png', dataUrl: PNG2 },
    { id: 'a_brush', name: 'رسم داخلي', dataUrl: PNG1 }
  ];
  return {
    format: 'hatimage', version: 1, id: 'img_main_01', name: 'صورة حتومي',
    createdAt: '2026-12-26T10:00:00.000Z', updatedAt: '2026-12-27T10:00:00.000Z',
    w: 1920, h: 1280, bg: '#ffffff',
    items: [itemImg, itemPaint, itemFill, itemAdj],
    assets,
    history: [{ id: 's_img1', name: 'لقطة', at: '2026-12-27T09:00:00.000Z', data: { w: 1920, h: 1280, bg: '#ffffff', items: snapItemsClean } }],
    fonts: [{ key: 'u-1234abcd', name: 'خط تجريبي' }]
  };
};

export const imageUnknowns = () => {
  const p = imageV1();
  p.schemaExtra = { x: 1 };
  p.items[0].unknownFx = { level: 3 };
  p.items[1].meta = ['أ', 'ب'];
  return p;
};

// ---------- large fixtures ----------

export function largeDesign(pages = 4, layersPerPage = 1000, withAssets = false) {
  const mk = (pi, li) => ({
    id: `lp${pi}_${li}`, kind: 'shape', name: `طبقة ${pi}-${li}`, locked: false, hidden: false, clip: null,
    transform: tf(li % 300, pi * 10, 50, 40, li % 360), style: { ...mkStyle(), fill: li % 2 ? '#0f6b53' : '#d9b665' }, shape: 'rect'
  });
  const pgs = [];
  for (let pi = 0; pi < pages; pi++) {
    const layers = [];
    for (let li = 0; li < layersPerPage; li++) layers.push(mk(pi, li));
    if (withAssets && pi === 0) {
      layers.push({
        id: 'lp_img_0', kind: 'image', name: 'صورة', locked: false, hidden: false, clip: null,
        transform: tf(10, 10, 100, 100, 0), style: { ...mkStyle() }, assetId: 'a_big',
        crop: { x: 0, y: 0, w: 1, h: 1 }, filters: { brightness: 100, contrast: 100, saturation: 100 },
        key: { on: false, color: '#ffffff', tol: 12, soft: 6, edge: true }
      });
    }
    pgs.push({ id: `pg_${pi}`, name: `لوحة ${pi}`, width: 1080, height: 1080, bg: '#ffffff', guides: { v: [], h: [], locked: false }, layers });
  }
  return {
    format: 'hatdesign', version: 2, id: 'd_big_01', name: 'مشروع كبير',
    type: 'vector', createdAt: '2026-12-26T09:00:00.000Z', updatedAt: '2026-12-27T09:30:00.000Z',
    active: 'pg_0', pages: pgs,
    assets: withAssets ? [{ id: 'a_big', type: 'image', name: 'كبيرة.png', dataUrl: PNG1, w: 1, h: 1 }] : [],
    history: []
  };
}

export function largeImage(nItems = 4000, nAssets = 20) {
  const assets = [];
  for (let i = 0; i < nAssets; i++) assets.push({ id: `a_${i}`, name: `صورة ${i}`, dataUrl: i % 2 ? PNG1 : PNG2 });
  const items = [];
  for (let i = 0; i < nItems; i++) {
    const isAdj = i % 10 === 9;
    const it = imgItem({
      id: `li_${i}`, kind: isAdj ? 'adjust' : (i % 3 === 0 ? 'paint' : 'image'),
      name: `طبقة ${i}`, x: i % 1920, y: i % 1280, rot: i % 360, mask: null,
      ...(isAdj ? {} : { asset: `a_${i % nAssets}` })
    });
    if (isAdj) { delete it.ds; delete it.dsx; delete it.dsy; delete it.dsb; delete it.dsc; delete it.dso; }
    items.push(it);
  }
  return {
    format: 'hatimage', version: 1, id: 'img_big_01', name: 'صورة كبيرة',
    createdAt: '2026-12-26T10:00:00.000Z', updatedAt: '2026-12-27T10:00:00.000Z',
    w: 1920, h: 1280, bg: '#ffffff', items, assets, history: []
  };
}

export const cloneFixture = clone;
