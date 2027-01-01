/* HATOOMI — shared/lab-options-defaults.js
 * القيم الافتراضية المشتقة من عقد الخيارات (shared/lab-tool-options.js).
 * تُستخدم لترحيل إصدارات العقد ولحساب الفرق عن الافتراضي (القيم الافتراضية لا تُحفظ في prefs).
 * API: HatoomiLabOptionsDefaults.get(lab, tool) · .diff(lab, tool, values) · .changed(lab, tool, values)
 */
(function (global) {
  'use strict';
  var DEFAULTS = {
  "design/select": {
    "smartGuides": true,
    "grid": false,
    "rulers": true,
    "alignToPage": false
  },
  "design/direct": {
    "smartGuides": true,
    "grid": false
  },
  "design/rect": {
    "fill": "#d9b665",
    "stroke": "#15241e",
    "strokeWidth": 0
  },
  "design/ellipse": {
    "fill": "#d9b665",
    "stroke": "#15241e",
    "strokeWidth": 0
  },
  "design/poly": {
    "fill": "#d9b665",
    "stroke": "#15241e",
    "strokeWidth": 0,
    "sides": 5,
    "cornerRadius": 0
  },
  "design/star": {
    "fill": "#d9b665",
    "stroke": "#15241e",
    "strokeWidth": 0,
    "sides": 5,
    "innerDepth": 50,
    "cornerRadius": 0
  },
  "design/shape": {
    "fill": "#d9b665",
    "stroke": "#15241e",
    "strokeWidth": 0,
    "shape": "heart",
    "cornerRadius": 0
  },
  "design/line": {
    "stroke": "#15241e",
    "strokeWidth": 0
  },
  "design/arrow": {
    "stroke": "#15241e",
    "strokeWidth": 0,
    "arrowHead": "tri"
  },
  "design/pen": {
    "fill": "#d9b665",
    "stroke": "#15241e",
    "strokeWidth": 0
  },
  "design/pencil": {
    "brushSize": 14,
    "smoothing": 3
  },
  "design/brush": {
    "fill": "#d9b665",
    "brushSize": 14,
    "smoothing": 3,
    "taper": true
  },
  "design/eraser": {
    "eraserSize": 24
  },
  "design/scissors": {},
  "design/knife": {},
  "design/text": {
    "fill": "#d9b665"
  },
  "design/areaText": {
    "fill": "#d9b665"
  },
  "design/image": {},
  "design/eraserDup": {
    "eraserSize": 24
  },
  "design/crop": {},
  "design/duplicate": {},
  "design/dropper": {
    "dropperTarget": "fill"
  },
  "design/gradient": {
    "gradientType": "linear",
    "fill": "#d9b665",
    "stroke": "#15241e"
  },
  "design/ruler": {},
  "design/hand": {},
  "design/zoom": {},
  "images/add": {},
  "images/move": {
    "opacity": 100,
    "blend": "normal"
  },
  "images/marquee": {
    "selectMode": "new",
    "edgeSoftness": 0
  },
  "images/ellipseSel": {
    "selectMode": "new",
    "edgeSoftness": 0
  },
  "images/lassoSel": {
    "selectMode": "new",
    "edgeSoftness": 0
  },
  "images/polySel": {
    "selectMode": "new",
    "edgeSoftness": 0
  },
  "images/wand": {
    "selectMode": "new",
    "tolerance": 12,
    "contiguous": true
  },
  "images/quickSel": {},
  "images/maskBrush": {
    "brushSize": 80,
    "brushHard": 50,
    "brushOpacity": 100
  },
  "images/brush": {
    "brushColor": "#d9482f",
    "brushSize": 80,
    "brushHard": 50,
    "brushOpacity": 100
  },
  "images/erase": {
    "brushSize": 80,
    "brushHard": 50,
    "brushOpacity": 100
  },
  "images/bucket": {
    "fillColor": "#d9482f",
    "tolerance": 12,
    "contiguous": true
  },
  "images/gradient": {
    "gradType": "line",
    "fillColor": "#d9482f"
  },
  "images/stamp": {
    "brushSize": 80,
    "brushHard": 50,
    "brushOpacity": 100
  },
  "images/heal": {
    "brushSize": 80
  },
  "images/dodge": {
    "brushSize": 80,
    "brushHard": 50,
    "healAmount": 35,
    "healRange": "mid"
  },
  "images/burn": {
    "brushSize": 80,
    "brushHard": 50,
    "healAmount": 35,
    "healRange": "mid"
  },
  "images/sponge": {
    "brushSize": 80,
    "brushHard": 50,
    "healAmount": 35
  },
  "images/blur": {
    "brushSize": 80,
    "brushHard": 50,
    "brushOpacity": 100
  },
  "images/sharpen": {
    "brushSize": 80,
    "brushHard": 50,
    "brushOpacity": 100
  },
  "images/smudge": {
    "brushSize": 80,
    "brushHard": 50,
    "brushOpacity": 100
  },
  "images/liquify": {
    "brushSize": 80,
    "liquifyMode": "push"
  },
  "images/crop": {
    "cropRatio": "free",
    "cropTilt": 0
  },
  "images/perspective": {
    "perspMode": "pull"
  },
  "images/dropper": {},
  "images/text": {
    "textSize": 48,
    "textWeight": "400",
    "textAlign": "right",
    "fillColor": "#d9482f"
  },
  "images/shape": {
    "shapeType": "rect",
    "fillColor": "#d9482f",
    "strokeColor": "#1b1c1f",
    "strokeWidth": 0,
    "cornerRadius": 0,
    "sides": 5
  },
  "images/hand": {},
  "images/zoom": {},
  "layout/select": {
    "alignTo": "",
    "gridCols": 6,
    "pageMargin": 57
  },
  "layout/frame": {
    "fill": "#ffffff",
    "stroke": "#15241e",
    "strokeWidth": 0,
    "dash": "none",
    "cornerRadius": 0,
    "opacity": 100,
    "shadowOn": false,
    "shadowBlur": 16,
    "shadowY": 4,
    "shadowAlpha": 25,
    "shadowColor": "#0a1f18",
    "widthMode": "fixed",
    "heightMode": "fixed",
    "layoutDir": "none",
    "gap": 8,
    "pad": 16,
    "align": "start",
    "justify": "start",
    "rev": true,
    "clip": true
  },
  "layout/rect": {
    "fill": "#0f6b53",
    "stroke": "#15241e",
    "strokeWidth": 0,
    "dash": "none",
    "cornerRadius": 0,
    "opacity": 100,
    "shadowOn": false,
    "shadowBlur": 16,
    "shadowY": 4,
    "shadowAlpha": 25,
    "shadowColor": "#0a1f18"
  },
  "layout/ellipse": {
    "fill": "#d9b665",
    "stroke": "#15241e",
    "strokeWidth": 0,
    "dash": "none",
    "opacity": 100,
    "shadowOn": false,
    "shadowBlur": 16,
    "shadowY": 4,
    "shadowAlpha": 25,
    "shadowColor": "#0a1f18"
  },
  "layout/line": {
    "stroke": "#15241e",
    "strokeWidth": 2,
    "dash": "none",
    "opacity": 100,
    "arrowStart": false,
    "arrowEnd": false
  },
  "layout/text": {
    "fill": "#15241e",
    "opacity": 100,
    "textFont": "ui",
    "fontSize": 16,
    "fontWeight": "400",
    "letterSpacing": 0,
    "lineHeight": 1.75,
    "textAlign": "right"
  },
  "layout/image": {
    "imageFit": "cover",
    "imagePosX": 50,
    "imagePosY": 50,
    "cornerRadius": 0,
    "opacity": 100,
    "shadowOn": false,
    "shadowBlur": 16,
    "shadowY": 4,
    "shadowAlpha": 25,
    "shadowColor": "#0a1f18"
  },
  "motion/add": {
    "shape": "rect",
    "width": 0,
    "height": 0,
    "fill": "#31c79a",
    "strokeOn": false,
    "stroke": "#31c79a",
    "strokeWidth": 12,
    "cornerRadius": 0,
    "duration": 0,
    "delay": 0,
    "easing": "inout",
    "repeat": "none"
  },
  "motion/text": {
    "textSize": 120,
    "textWeight": "700",
    "textFont": "ui",
    "textFill": "#ffffff",
    "textAlign": "center",
    "lineHeight": 1.35,
    "letterSpacing": 0,
    "duration": 0,
    "delay": 0
  },
  "motion/pen": {
    "stroke": "#31c79a",
    "strokeWidth": 12,
    "penSmooth": 0,
    "penStart": 0,
    "penEnd": 100,
    "duration": 0,
    "delay": 0,
    "easing": "inout"
  },
  "motion/image": {
    "imageFit": "contain",
    "width": 0,
    "height": 0,
    "imageOpacity": 100,
    "duration": 0,
    "delay": 0
  },
  "motion/duplicate": {
    "dupCount": 1,
    "dupSpacing": 16,
    "dupOffset": 0,
    "dupDir": "r"
  },
  "motion/delete": {
    "deleteChildren": false,
    "deleteLocked": false,
    "deleteConfirm": false
  },
  "vector/select": {
    "snap": false,
    "snapObjects": true,
    "smart": true,
    "grid": true,
    "rulers": true,
    "gridSize": 10
  },
  "vector/node": {
    "snap": false
  },
  "vector/pen": {
    "fillOn": false,
    "fillColor": "#a8481c",
    "fillOpacity": 100,
    "strokeColor": "#14181c",
    "strokeWidth": 2,
    "strokeOpacity": 100,
    "strokeCap": "butt",
    "strokeJoin": "miter",
    "strokeDash": "none"
  },
  "vector/pencil": {
    "pencilSize": 2,
    "pencilSmooth": 2,
    "strokeColor": "#14181c",
    "strokeOpacity": 100
  },
  "vector/rect": {
    "fillColor": "#a8481c",
    "fillOpacity": 100,
    "strokeColor": "#14181c",
    "strokeWidth": 2,
    "strokeOpacity": 100,
    "strokeCap": "butt",
    "strokeJoin": "miter",
    "strokeDash": "none",
    "cornerRadius": 0
  },
  "vector/roundrect": {
    "fillColor": "#a8481c",
    "fillOpacity": 100,
    "strokeColor": "#14181c",
    "strokeWidth": 2,
    "strokeOpacity": 100,
    "strokeCap": "butt",
    "strokeJoin": "miter",
    "strokeDash": "none",
    "cornerRadius": 18
  },
  "vector/ellipse": {
    "fillColor": "#a8481c",
    "fillOpacity": 100,
    "strokeColor": "#14181c",
    "strokeWidth": 2,
    "strokeOpacity": 100,
    "strokeDash": "none"
  },
  "vector/polygon": {
    "fillColor": "#a8481c",
    "fillOpacity": 100,
    "strokeColor": "#14181c",
    "strokeWidth": 2,
    "strokeOpacity": 100,
    "strokeJoin": "miter",
    "sides": 6,
    "rotation": 0
  },
  "vector/star": {
    "fillColor": "#a8481c",
    "fillOpacity": 100,
    "strokeColor": "#14181c",
    "strokeWidth": 2,
    "strokeOpacity": 100,
    "strokeJoin": "miter",
    "points": 5,
    "innerRadius": 45,
    "rotation": 0
  },
  "vector/triangle": {
    "fillColor": "#a8481c",
    "fillOpacity": 100,
    "strokeColor": "#14181c",
    "strokeWidth": 2,
    "strokeOpacity": 100,
    "strokeJoin": "miter",
    "sides": 3,
    "rotation": 0
  },
  "vector/line": {
    "strokeColor": "#14181c",
    "strokeWidth": 2,
    "strokeOpacity": 100,
    "strokeCap": "butt",
    "strokeJoin": "miter",
    "strokeDash": "none"
  },
  "vector/polyline": {
    "strokeColor": "#14181c",
    "strokeWidth": 2,
    "strokeOpacity": 100,
    "strokeCap": "butt",
    "strokeJoin": "miter",
    "strokeDash": "none"
  },
  "vector/arc": {
    "strokeColor": "#14181c",
    "strokeWidth": 2,
    "strokeOpacity": 100,
    "strokeCap": "butt",
    "startAngle": -90,
    "endAngle": 90
  },
  "vector/spiral": {
    "strokeColor": "#14181c",
    "strokeWidth": 2,
    "strokeOpacity": 100,
    "strokeCap": "butt",
    "turns": 3
  },
  "vector/text": {
    "fillColor": "#14181c",
    "opacity": 100,
    "textFont": "IBM Plex Sans Arabic",
    "textSize": 32,
    "textWeight": "400",
    "textSpacing": 0,
    "lineHeight": 1.3,
    "textAlign": "right"
  },
  "vector/image": {
    "opacity": 100
  },
  "vector/measure": {
    "snap": false
  },
  "vector/eyedropper": {
    "dropperTarget": "fill"
  },
  "vector/hand": {
    "grid": true,
    "rulers": true,
    "snap": false
  },
  "video/add": {
    "duration": 4,
    "fit": "contain",
    "speed": 1,
    "volume": 100,
    "transIn": "none",
    "transOut": "none",
    "transDur": 0.5
  },
  "video/text": {
    "textSize": 64,
    "textColor": "#ffffff",
    "textFont": "ui",
    "textWeight": "700",
    "textAlign": "center",
    "textBg": false,
    "textBgColor": "#000000",
    "textBgOpacity": 70,
    "textShadow": true,
    "duration": 3,
    "textIn": "none",
    "textOut": "none"
  },
  "video/subtitle": {
    "subSize": 46,
    "subFont": "ui",
    "subColor": "#ffffff",
    "subWeight": "600",
    "subAlign": "center",
    "subBg": "#000000",
    "subBgOpacity": 60,
    "subShadow": false,
    "subPosition": "bottom",
    "duration": 2
  },
  "video/color": {
    "colorFill": "#0f6b53",
    "colorOpacity": 100,
    "duration": 3,
    "colorShape": "full",
    "colorRadius": 0,
    "colorGradient": false,
    "colorFill2": "#1565c0"
  },
  "video/cut": {
    "snap": true,
    "cutAll": false
  },
  "video/freeze": {
    "freezeDur": 2
  },
  "video/delete": {
    "deleteMode": "lift"
  },
  "3d/add": {
    "shape": "cube",
    "material": "custom",
    "color": "#c9cdc9",
    "rough": 45,
    "metal": 0,
    "glow": 0,
    "lightPower": 0
  },
  "3d/move": {
    "axis": "all",
    "moveStep": 0.25,
    "axisLock": false,
    "moveRatio": 1
  },
  "3d/rotate": {
    "axis": "all",
    "rotStep": 15,
    "axisLock": false,
    "rotRatio": 1
  },
  "3d/scale": {
    "axis": "all",
    "scaleStep": 0.1,
    "axisLock": false,
    "scaleRatio": 1
  },
  "3d/duplicate": {
    "dupCount": 1,
    "dupSpacing": 0,
    "dupRotate": 0,
    "dupScale": 1
  },
  "3d/delete": {
    "deleteChildren": false,
    "deleteLocked": false,
    "deleteConfirm": false
  }
};
  function get(lab, tool) {
    var d = DEFAULTS[lab + '/' + tool];
    return d ? Object.assign({}, d) : null;
  }
  function diff(lab, tool, values) {
    var d = DEFAULTS[lab + '/' + tool]; if (!d) return {};
    var out = {};
    for (var k in values) if (Object.prototype.hasOwnProperty.call(d, k) && values[k] !== d[k]) out[k] = values[k];
    return out;
  }
  function changed(lab, tool, values) { return Object.keys(diff(lab, tool, values)).length; }
  var api = { all: DEFAULTS, get: get, diff: diff, changed: changed };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.HatoomiLabOptionsDefaults = api;
})(typeof window !== 'undefined' ? window : globalThis);
